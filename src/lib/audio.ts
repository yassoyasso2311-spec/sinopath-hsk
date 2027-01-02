'use client';

import type { ToneNumber } from '@/types/learning';

export type TtsVoice = 'female' | 'male';

const VOICE_STORAGE_KEY = 'daosino_tts_voice';
const CACHE_NAME = 'daosino-tts-v1';

let cachedAudioCtx: AudioContext | null = null;
let activeAudioEl: HTMLAudioElement | null = null;
const ttsBlobCache = new Map<string, { url: string; engine: string }>();

export function getPreferredVoice(): TtsVoice {
  if (typeof window === 'undefined') return 'female';
  try {
    const saved = window.localStorage.getItem(VOICE_STORAGE_KEY);
    return saved === 'male' ? 'male' : 'female';
  } catch {
    return 'female';
  }
}

export function setPreferredVoice(voice: TtsVoice): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(VOICE_STORAGE_KEY, voice);
  } catch {
    // ignore storage errors
  }
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!cachedAudioCtx) {
    cachedAudioCtx = new AudioCtx();
  }
  if (cachedAudioCtx.state === 'suspended') {
    cachedAudioCtx.resume().catch(() => {});
  }
  return cachedAudioCtx;
}

export function stopChineseAudio(): void {
  if (typeof window === 'undefined') return;
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudioEl = null;
  }
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

/**
 * Plays a synthesized Mandarin pitch contour via Web Audio API so learners
 * always hear crisp acoustic tone feedback even without local TTS voices.
 */
export function playToneContour(tone: ToneNumber, delaySeconds = 0): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delaySeconds;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.connect(gain);
  gain.connect(ctx.destination);

  const duration = tone === 5 ? 0.16 : 0.42;
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.18, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  switch (tone) {
    case 1:
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.linearRampToValueAtTime(340, now + duration);
      break;
    case 2:
      osc.frequency.setValueAtTime(215, now);
      osc.frequency.exponentialRampToValueAtTime(355, now + duration);
      break;
    case 3:
      osc.frequency.setValueAtTime(215, now);
      osc.frequency.exponentialRampToValueAtTime(145, now + duration * 0.52);
      osc.frequency.exponentialRampToValueAtTime(255, now + duration);
      break;
    case 4:
      osc.frequency.setValueAtTime(375, now);
      osc.frequency.exponentialRampToValueAtTime(150, now + duration * 0.88);
      break;
    case 5:
    default:
      osc.frequency.setValueAtTime(235, now);
      osc.frequency.linearRampToValueAtTime(215, now + duration);
      break;
  }

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playToneSequence(tones: ToneNumber[]): void {
  tones.forEach((tone, index) => {
    playToneContour(tone, index * 0.46);
  });
}

function speakWithBrowserFallback(
  text: string,
  slow: boolean,
  fallbackTones?: ToneNumber[],
  onEnd?: () => void
): void {
  if (!('speechSynthesis' in window)) {
    if (fallbackTones) {
      playToneSequence(fallbackTones);
    }
    onEnd?.();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = slow ? 0.62 : 0.92;
    utterance.pitch = 1;

    const voices = window.speechSynthesis.getVoices();
    const zhVoice =
      voices.find((v) => v.lang.toLowerCase().includes('zh-cn')) ??
      voices.find((v) => v.lang.toLowerCase().startsWith('zh'));
    if (zhVoice) {
      utterance.voice = zhVoice;
    }

    utterance.onend = () => onEnd?.();
    utterance.onerror = () => {
      if (fallbackTones) {
        playToneSequence(fallbackTones);
      }
      onEnd?.();
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    if (fallbackTones) {
      playToneSequence(fallbackTones);
    }
    onEnd?.();
  }
}

async function fetchAndCacheTts(endpoint: string): Promise<{ url: string; engine: string }> {
  // Check persistent browser CacheStorage first for instant offline replay
  if ('caches' in window) {
    try {
      const cache = await window.caches.open(CACHE_NAME);
      const cached = await cache.match(endpoint);
      if (cached) {
        const blob = await cached.blob();
        if (blob.size >= 200) {
          return {
            url: URL.createObjectURL(blob),
            engine: cached.headers.get('X-TTS-Engine') ?? 'edge-neural',
          };
        }
      }
    } catch {
      // CacheStorage unavailable or blocked
    }
  }

  const res = await fetch(endpoint);
  if (!res.ok) throw new Error('TTS request failed');
  const engine = res.headers.get('X-TTS-Engine') ?? 'google-fallback';

  if ('caches' in window) {
    try {
      const cache = await window.caches.open(CACHE_NAME);
      await cache.put(endpoint, res.clone());
    } catch {
      // ignore quota/private-mode errors
    }
  }

  const blob = await res.blob();
  if (blob.size < 200) throw new Error('TTS blob too small');
  return { url: URL.createObjectURL(blob), engine };
}

/**
 * Plays studio-grade Neural Mandarin audio via /api/tts with persistent offline
 * CacheStorage, female/male voice selection, and graceful browser fallback.
 */
export function speakChinese(
  text: string,
  options?: { slow?: boolean; voice?: TtsVoice; onEnd?: () => void; fallbackTones?: ToneNumber[] }
): void {
  if (typeof window === 'undefined') return;
  const cleanText = text.trim();
  if (!cleanText) return;

  const slow = options?.slow ?? false;
  const voice = options?.voice ?? getPreferredVoice();
  stopChineseAudio();

  const endpoint = `/api/tts?text=${encodeURIComponent(cleanText)}&slow=${slow ? '1' : '0'}&voice=${voice}`;

  const playBlobUrl = async (entry: { url: string; engine: string }) => {
    const audio = new Audio(entry.url);
    // Edge Neural SSML already applies natural -32% slow prosody without pitch artifacts
    audio.playbackRate = slow && entry.engine !== 'edge-neural' ? 0.8 : 1.0;
    activeAudioEl = audio;
    audio.onended = () => {
      if (activeAudioEl === audio) activeAudioEl = null;
      options?.onEnd?.();
    };
    audio.onerror = () => {
      if (activeAudioEl === audio) activeAudioEl = null;
      speakWithBrowserFallback(cleanText, slow, options?.fallbackTones, options?.onEnd);
    };
    await audio.play();
  };

  const memCached = ttsBlobCache.get(endpoint);
  if (memCached) {
    playBlobUrl(memCached).catch(() => {
      speakWithBrowserFallback(cleanText, slow, options?.fallbackTones, options?.onEnd);
    });
    return;
  }

  fetchAndCacheTts(endpoint)
    .then(async (entry) => {
      ttsBlobCache.set(endpoint, entry);
      await playBlobUrl(entry);
    })
    .catch(() => {
      speakWithBrowserFallback(cleanText, slow, options?.fallbackTones, options?.onEnd);
    });
}

export function playSuccessChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + i * 0.08);
    gain.gain.setValueAtTime(0.001, now + i * 0.08);
    gain.gain.exponentialRampToValueAtTime(0.11, now + i * 0.08 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + i * 0.08);
    osc.stop(now + i * 0.08 + 0.3);
  });
}

export function playErrorBump(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(190, now);
  osc.frequency.linearRampToValueAtTime(135, now + 0.18);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.07, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.22);
}

/**
 * Gentle two-tone reminder alert played when returning after leaving a focus session.
 */
export function playDistractionAlert(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const freqs = [440, 349.23];
  freqs.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.14);
    gain.gain.setValueAtTime(0.001, now + i * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.14, now + i * 0.14 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + i * 0.14);
    osc.stop(now + i * 0.14 + 0.3);
  });
}
