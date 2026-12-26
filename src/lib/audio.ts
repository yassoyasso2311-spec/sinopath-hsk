'use client';

import type { ToneNumber } from '@/types/learning';

let cachedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!cachedAudioCtx) {
    cachedAudioCtx = new AudioCtx();
  }
  if (cachedAudioCtx.state === 'suspended') {
    cachedAudioCtx.resume().catch(() => {});
  }
  return cachedAudioCtx;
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

export function speakChinese(
  text: string,
  options?: { slow?: boolean; onEnd?: () => void; fallbackTones?: ToneNumber[] }
): void {
  if (typeof window === 'undefined') return;
  const slow = options?.slow ?? false;

  if (!('speechSynthesis' in window)) {
    if (options?.fallbackTones) {
      playToneSequence(options.fallbackTones);
    }
    options?.onEnd?.();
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

    utterance.onend = () => options?.onEnd?.();
    utterance.onerror = () => {
      if (options?.fallbackTones) {
        playToneSequence(options.fallbackTones);
      }
      options?.onEnd?.();
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    if (options?.fallbackTones) {
      playToneSequence(options.fallbackTones);
    }
    options?.onEnd?.();
  }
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
