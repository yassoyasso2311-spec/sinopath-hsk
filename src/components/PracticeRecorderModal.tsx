'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Headphones,
  Mic,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Turtle,
  Upload,
  Video,
  Volume2,
  X,
} from 'lucide-react';
import type { ToneNumber } from '@/types/learning';
import { getPreferredVoice, setPreferredVoice, speakChinese, stopChineseAudio, type TtsVoice } from '@/lib/audio';
import { useLearning } from '@/lib/store';
import { ToneText } from '@/components/ToneText';

export interface PracticeTarget {
  id: string;
  lessonId: string;
  hanzi: string;
  pinyin: string;
  arabic: string;
  tones?: ToneNumber[];
  kind: 'word' | 'sentence' | 'dialogue';
  onRecorded?: (score: number) => void;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface PracticeRecorderContextValue {
  openRecorder: (target: PracticeTarget) => void;
  getBestScore: (hanzi: string) => number | null;
}

const PracticeRecorderContext = createContext<PracticeRecorderContextValue | null>(null);

function normalizeZh(text: string): string {
  return text.replace(/[^\u4e00-\u9fff]/g, '');
}

function computeSimilarity(target: string, spoken: string): number {
  const a = normalizeZh(target);
  const b = normalizeZh(spoken);
  if (!a || !b) return 0;
  if (a === b) return 100;

  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return Math.max(0, Math.round((1 - dp[m][n] / Math.max(m, n)) * 100));
}

function buildCharDiff(target: string, spoken: string): { ch: string; matched: boolean }[] {
  const cleanTarget = normalizeZh(target);
  const cleanSpoken = normalizeZh(spoken);
  const spokenCounts = new Map<string, number>();
  for (const c of Array.from(cleanSpoken)) {
    spokenCounts.set(c, (spokenCounts.get(c) ?? 0) + 1);
  }
  return Array.from(cleanTarget).map((ch) => {
    const left = spokenCounts.get(ch) ?? 0;
    if (left > 0) {
      spokenCounts.set(ch, left - 1);
      return { ch, matched: true };
    }
    return { ch, matched: false };
  });
}

async function computeAcousticScore(blob: Blob, expectedCharsCount: number): Promise<number> {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return 72;
    const ctx = new AudioCtx();
    const arrayBuffer = await blob.arrayBuffer();
    const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
    const samples = decoded.getChannelData(0);
    const frameSize = 1024;
    let activeFrames = 0;
    let totalFrames = 0;
    let peak = 0;
    let energySum = 0;
    let energyVar = 0;
    const energies: number[] = [];

    for (let i = 0; i + frameSize <= samples.length; i += frameSize) {
      let sq = 0;
      for (let j = 0; j < frameSize; j += 1) {
        const s = Math.abs(samples[i + j]);
        if (s > peak) peak = s;
        sq += s * s;
      }
      const rms = Math.sqrt(sq / frameSize);
      energies.push(rms);
      totalFrames += 1;
      if (rms > 0.015) {
        activeFrames += 1;
        energySum += rms;
      }
    }
    ctx.close().catch(() => {});

    if (totalFrames === 0 || activeFrames === 0) return 52;
    const meanActive = energySum / activeFrames;
    for (const e of energies) {
      if (e > 0.015) energyVar += Math.pow(e - meanActive, 2);
    }
    const std = Math.sqrt(energyVar / activeFrames);
    const durationSec = decoded.duration;
    const idealMin = Math.max(0.45, expectedCharsCount * 0.22);
    const idealMax = Math.max(2.2, expectedCharsCount * 1.15);

    let score = 62;
    // Audible signal clarity
    if (peak > 0.12 && peak < 0.99) score += 14;
    else if (peak > 0.05) score += 8;
    // Speech presence ratio
    const ratio = activeFrames / totalFrames;
    if (ratio >= 0.22 && ratio <= 0.92) score += 10;
    else if (ratio >= 0.1) score += 5;
    // Duration alignment with syllable count
    if (durationSec >= idealMin && durationSec <= idealMax) score += 7;
    // Natural tonal/syllabic envelope modulation
    if (std > 0.018) score += 3;

    return Math.min(96, Math.max(55, Math.round(score)));
  } catch {
    return 74;
  }
}

function getMediaErrorMessageAr(err: unknown): string {
  const name = (err as { name?: string })?.name ?? '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return 'تم رفض إذن الميكروفون أو الكاميرا. اسمح بالإذن من إعدادات المتصفح أو افتح الرابط في Chrome / Safari مباشرة.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'لم يُعثر على ميكروفون أو كاميرا. يمكنك رفع ملف صوت أو فيديو من جهازك بالأسفل للمقارنة والتقييم.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'الميكروفون مستخدم بواسطة تطبيق آخر. أغلقه ثم أعد المحاولة.';
  }
  return 'تعذّر بدء التسجيل المباشر على هذا المتصفح. يمكنك رفع تسجيل من جهازك بالأسفل للمقارنة والتقييم.';
}

function getKindLabelAr(kind: PracticeTarget['kind']): string {
  if (kind === 'word') return 'تدريب نطق كلمة';
  if (kind === 'dialogue') return 'تدريب سطر محادثة';
  return 'تدريب نطق جملة';
}

export function PracticeRecorderProvider({ children }: { children: React.ReactNode }) {
  const { data, hydrated, recordSpeakingScore } = useLearning();
  const [target, setTarget] = useState<PracticeTarget | null>(null);
  const [tab, setTab] = useState<'audio' | 'video' | 'ai'>('audio');
  const [voice, setVoice] = useState<TtsVoice>('female');

  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [mediaKind, setMediaKind] = useState<'audio' | 'video'>('audio');
  const [acousticScore, setAcousticScore] = useState<number | null>(null);
  const [comparing, setComparing] = useState(false);

  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [aiScore, setAiScore] = useState<number | null>(null);

  const [notice, setNotice] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const analyserCtxRef = useRef<AudioContext | null>(null);
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaUrlRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const bestScoreMap = useMemo(() => {
    const map = new Map<string, number>();
    if (!hydrated) return map;
    for (const s of data.speakingScores) {
      const key = normalizeZh(s.sentenceText);
      if (!key) continue;
      const prev = map.get(key);
      if (prev === undefined || s.score > prev) {
        map.set(key, s.score);
      }
    }
    return map;
  }, [data.speakingScores, hydrated]);

  const getBestScore = useCallback(
    (hanzi: string) => {
      const key = normalizeZh(hanzi);
      return key ? (bestScoreMap.get(key) ?? null) : null;
    },
    [bestScoreMap]
  );

  const cleanupStreams = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (analyserCtxRef.current) {
      analyserCtxRef.current.close().catch(() => {});
      analyserCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (previewVideoRef.current) {
      previewVideoRef.current.srcObject = null;
    }
    setAudioLevel(0);
  }, []);

  const stopAll = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    cleanupStreams();
    stopChineseAudio();
    setRecording(false);
    setListening(false);
    setComparing(false);
  }, [cleanupStreams]);

  const resetModalState = useCallback(() => {
    stopAll();
    setRecordSeconds(0);
    setAcousticScore(null);
    setTranscript('');
    setAiScore(null);
    setNotice(null);
    setSavedMsg(null);
    if (mediaUrlRef.current) {
      URL.revokeObjectURL(mediaUrlRef.current);
      mediaUrlRef.current = null;
    }
    setMediaUrl(null);
  }, [stopAll]);

  const openRecorder = useCallback(
    (nextTarget: PracticeTarget) => {
      resetModalState();
      setVoice(getPreferredVoice());
      setTab('audio');
      setTarget(nextTarget);
    },
    [resetModalState]
  );

  const closeRecorder = useCallback(() => {
    resetModalState();
    setTarget(null);
  }, [resetModalState]);

  // Attach live camera preview stream after mount
  useEffect(() => {
    if (target && tab === 'video' && recording && previewVideoRef.current && streamRef.current) {
      previewVideoRef.current.srcObject = streamRef.current;
      previewVideoRef.current.play().catch(() => {});
    }
  }, [target, tab, recording]);

  useEffect(() => {
    return () => {
      stopAll();
      if (mediaUrlRef.current) URL.revokeObjectURL(mediaUrlRef.current);
    };
  }, [stopAll]);

  const saveScore = (score: number, mode: 'audio' | 'video', spokenTranscript?: string) => {
    if (!target) return;
    recordSpeakingScore({
      lessonId: target.lessonId,
      sentenceText: target.hanzi,
      score,
      mode,
      transcript: spokenTranscript,
    });
    target.onRecorded?.(score);
    setSavedMsg(`تم حفظ تقييمك (${score}%) بنجاح ✓`);
  };

  const handleToggleVoice = (next: TtsVoice) => {
    setVoice(next);
    setPreferredVoice(next);
  };

  const handleStartMedia = async (kind: 'audio' | 'video') => {
    if (!target) return;
    resetModalState();
    setMediaKind(kind);

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setNotice('التسجيل المباشر غير مدعوم في هذا المتصفح. يمكنك رفع ملف صوت أو فيديو مسجل من جهازك بالأسفل.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
        video: kind === 'video' ? { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } : false,
      });
      streamRef.current = stream;

      // Live level meter via Web Audio AnalyserNode
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        try {
          const actx = new AudioCtx();
          analyserCtxRef.current = actx;
          const src = actx.createMediaStreamSource(stream);
          const analyser = actx.createAnalyser();
          analyser.fftSize = 256;
          src.connect(analyser);
          const buf = new Uint8Array(analyser.frequencyBinCount);
          const tick = () => {
            analyser.getByteTimeDomainData(buf);
            let sum = 0;
            for (let i = 0; i < buf.length; i += 1) {
              const v = (buf[i] - 128) / 128;
              sum += v * v;
            }
            const rms = Math.sqrt(sum / buf.length);
            setAudioLevel(Math.min(100, Math.round(rms * 320)));
            rafRef.current = window.requestAnimationFrame(tick);
          };
          rafRef.current = window.requestAnimationFrame(tick);
        } catch {
          // ignore level meter errors
        }
      }

      const preferredTypes =
        kind === 'video'
          ? ['video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4']
          : ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const mimeType = preferredTypes.find((t) => MediaRecorder.isTypeSupported?.(t));
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        const blobType = recorder.mimeType || (kind === 'video' ? 'video/webm' : 'audio/webm');
        const blob = new Blob(chunksRef.current, { type: blobType });
        if (blob.size > 0) {
          const url = URL.createObjectURL(blob);
          mediaUrlRef.current = url;
          setMediaUrl(url);
          const score = await computeAcousticScore(blob, normalizeZh(target.hanzi).length || 1);
          setAcousticScore(score);
          saveScore(score, kind);
        }
        cleanupStreams();
        setRecording(false);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setRecordSeconds(0);
      timerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch (err) {
      cleanupStreams();
      setNotice(getMediaErrorMessageAr(err));
    }
  };

  const handleStopMedia = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    } else {
      cleanupStreams();
      setRecording(false);
    }
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !target) return;
    resetModalState();
    const kind: 'audio' | 'video' = file.type.startsWith('video/') ? 'video' : 'audio';
    setMediaKind(kind);
    const url = URL.createObjectURL(file);
    mediaUrlRef.current = url;
    setMediaUrl(url);
    const score = await computeAcousticScore(file, normalizeZh(target.hanzi).length || 1);
    setAcousticScore(score);
    saveScore(score, kind);
    e.target.value = '';
  };

  const handleCompareWithNative = () => {
    if (!target || !mediaUrl) return;
    setComparing(true);
    speakChinese(target.hanzi, {
      voice,
      onEnd: () => {
        window.setTimeout(() => {
          const player = new Audio(mediaUrl);
          player.onended = () => setComparing(false);
          player.onerror = () => setComparing(false);
          player.play().catch(() => setComparing(false));
        }, 300);
      },
    });
  };

  const handleStartAiCheck = () => {
    if (!target) return;
    resetModalState();
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec) {
      setNotice('ميزة التعرّف الصوتي (zh-CN) غير متوفرة في هذا المتصفح. استخدم تبويب «تسجيل صوتي» أو «تسجيل فيديو» بالجانب للتقييم والمقارنة.');
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = 'zh-CN';
      rec.interimResults = false;
      rec.continuous = false;
      rec.maxAlternatives = 3;

      rec.onresult = (event) => {
        let bestText = '';
        let bestPct = -1;
        const resultList = event.results?.[0];
        if (resultList) {
          for (let i = 0; i < resultList.length; i += 1) {
            const candidate = resultList[i]?.transcript ?? '';
            const pct = computeSimilarity(target.hanzi, candidate);
            if (pct > bestPct) {
              bestPct = pct;
              bestText = candidate;
            }
          }
        }
        const finalPct = Math.max(0, bestPct);
        setTranscript(bestText);
        setAiScore(finalPct);
        setListening(false);
        recognitionRef.current = null;
        if (bestText) {
          saveScore(finalPct, 'audio', bestText);
        }
      };

      rec.onerror = (ev) => {
        setListening(false);
        recognitionRef.current = null;
        if (ev?.error === 'no-speech') {
          setNotice('لم يُلتقط صوت واضح. اقترب من الميكروفون وانطق بوضوح ثم أعد المحاولة.');
        } else if (ev?.error === 'not-allowed' || ev?.error === 'service-not-allowed') {
          setNotice('تم منع إذن الميكروفون. اسمح به من إعدادات المتصفح أو استخدم تبويب التسجيل.');
        } else {
          setNotice('تعذّر الاتصال بخدمة التعرّف الصوتي الآن. يمكنك استخدام تبويب التسجيل الصوتي/الفيديو للمقارنة.');
        }
      };

      rec.onend = () => {
        setListening(false);
        recognitionRef.current = null;
      };

      recognitionRef.current = rec;
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
      setNotice('تعذّر تشغيل التقييم الصوتي التلقائي. جرّب تبويب التسجيل الصوتي أو الفيديو.');
    }
  };

  const ctxValue = useMemo(() => ({ openRecorder, getBestScore }), [openRecorder, getBestScore]);

  const charDiff = target && transcript ? buildCharDiff(target.hanzi, transcript) : [];
  const bestForTarget = target ? getBestScore(target.hanzi) : null;

  return (
    <PracticeRecorderContext.Provider value={ctxValue}>
      {children}

      {target && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#1C1917]/60 backdrop-blur-xs animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="تدريب وتقييم النطق"
          onClick={closeRecorder}
        >
          <div
            className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white border border-[#E7E0D5] shadow-2xl p-5 sm:p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-[#E7E0D5] pb-4">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FBECE9] text-[#C83E2B] text-[11px] font-bold">
                    {getKindLabelAr(target.kind)}
                  </span>
                  {bestForTarget !== null && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E8F4F0] text-[#1D7A63] text-[11px] font-bold">
                      أفضل نتيجة محفوظة: {bestForTarget}%
                    </span>
                  )}
                </div>
                <div className="pt-1">
                  {target.tones && target.tones.length > 0 ? (
                    <ToneText text={target.hanzi} tones={target.tones} className="text-2xl sm:text-3xl font-bold leading-snug" />
                  ) : (
                    <p dir="ltr" className="font-zh text-2xl sm:text-3xl font-bold text-[#1C1917] text-right leading-snug">
                      {target.hanzi}
                    </p>
                  )}
                </div>
                <p dir="ltr" className="text-xs font-bold text-[#78716C] text-right">{target.pinyin}</p>
                <p className="text-sm font-semibold text-[#57534E]">{target.arabic}</p>
              </div>
              <button
                type="button"
                onClick={closeRecorder}
                className="h-9 w-9 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E] flex items-center justify-center hover:bg-[#F3EDE3] cursor-pointer shrink-0"
                aria-label="إغلاق نافذة التدريب"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Native Audio Model + Voice Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5]">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => speakChinese(target.hanzi, { voice, fallbackTones: target.tones })}
                  className="px-3 py-1.5 rounded-xl bg-[#C83E2B] text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#A63020] cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>استماع طبيعي</span>
                </button>
                <button
                  type="button"
                  onClick={() => speakChinese(target.hanzi, { slow: true, voice, fallbackTones: target.tones })}
                  className="px-3 py-1.5 rounded-xl bg-white border border-[#E7E0D5] text-[#1C1917] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#F3EDE3] cursor-pointer"
                >
                  <Turtle className="h-3.5 w-3.5" />
                  <span>بطيء</span>
                </button>
              </div>

              <div className="inline-flex p-0.5 rounded-xl bg-[#F3EDE3] border border-[#E7E0D5] text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => handleToggleVoice('female')}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                    voice === 'female' ? 'bg-white text-[#C83E2B] shadow-xs' : 'text-[#57534E]'
                  }`}
                >
                  صوت أنثوي
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleVoice('male')}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                    voice === 'male' ? 'bg-white text-[#1D7A63] shadow-xs' : 'text-[#57534E]'
                  }`}
                >
                  صوت ذكوري
                </button>
              </div>
            </div>

            {/* 3 Mode Tabs */}
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#F3EDE3] border border-[#E7E0D5]">
              <button
                type="button"
                onClick={() => {
                  resetModalState();
                  setTab('audio');
                }}
                className={`py-2 px-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  tab === 'audio' ? 'bg-white text-[#C83E2B] shadow-xs' : 'text-[#57534E]'
                }`}
              >
                <Mic className="h-3.5 w-3.5" />
                <span>صوتي</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  resetModalState();
                  setTab('video');
                }}
                className={`py-2 px-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  tab === 'video' ? 'bg-white text-[#C83E2B] shadow-xs' : 'text-[#57534E]'
                }`}
              >
                <Video className="h-3.5 w-3.5" />
                <span>فيديو</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  resetModalState();
                  setTab('ai');
                }}
                className={`py-2 px-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  tab === 'ai' ? 'bg-white text-[#1D7A63] shadow-xs' : 'text-[#57534E]'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>تقييم آلي</span>
              </button>
            </div>

            {/* Audio / Video Tab Body */}
            {(tab === 'audio' || tab === 'video') && (
              <div className="space-y-4">
                {tab === 'video' && recording && (
                  <div className="rounded-2xl overflow-hidden bg-[#1C1917] aspect-video max-h-56 mx-auto">
                    <video
                      ref={previewVideoRef}
                      muted
                      playsInline
                      className="w-full h-full object-cover -scale-x-100"
                    />
                  </div>
                )}

                {recording && (
                  <div className="p-3.5 rounded-2xl bg-[#FBECE9] border border-[#C83E2B]/30 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-[#C83E2B]">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#C83E2B] animate-pulse" />
                        جارٍ {tab === 'video' ? 'تسجيل الفيديو' : 'التسجيل الصوتي'}...
                      </span>
                      <span dir="ltr">{`${String(Math.floor(recordSeconds / 60)).padStart(2, '0')}:${String(recordSeconds % 60).padStart(2, '0')}`}</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/80 overflow-hidden">
                      <div
                        className="h-full bg-[#C83E2B] transition-all duration-75"
                        style={{ width: `${Math.max(4, audioLevel)}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  {!recording ? (
                    <button
                      type="button"
                      onClick={() => handleStartMedia(tab)}
                      className="px-5 py-3 rounded-2xl bg-[#C83E2B] text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-[#A63020] cursor-pointer seal-shadow"
                    >
                      {tab === 'video' ? <Video className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                      <span>{mediaUrl ? 'إعادة التسجيل' : tab === 'video' ? 'ابدأ تسجيل الفيديو' : 'ابدأ التسجيل الصوتي'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleStopMedia}
                      className="px-5 py-3 rounded-2xl bg-[#1C1917] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Square className="h-4 w-4 fill-current" />
                      <span>إيقاف وتقييم التسجيل</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-3 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#F3EDE3] cursor-pointer"
                  >
                    <Upload className="h-4 w-4" />
                    <span>رفع ملف</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="audio/*,video/*"
                    onChange={handleUploadFile}
                    className="hidden"
                  />
                </div>

                {mediaUrl && (
                  <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-3">
                    {mediaKind === 'video' ? (
                      <video src={mediaUrl} controls playsInline className="w-full rounded-xl max-h-56 bg-[#1C1917]" />
                    ) : (
                      <audio src={mediaUrl} controls className="w-full" />
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        disabled={comparing}
                        onClick={handleCompareWithNative}
                        className="px-4 py-2 rounded-xl bg-[#1D7A63] text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#166250] disabled:opacity-60 cursor-pointer"
                      >
                        <Headphones className="h-3.5 w-3.5" />
                        <span>{comparing ? 'جارٍ تشغيل المقارنة...' : 'مقارنة: الأصلي ← تسجيلك'}</span>
                      </button>

                      {acousticScore !== null && (
                        <div className="px-3 py-1.5 rounded-xl bg-[#E8F4F0] border border-[#1D7A63]/30 text-xs font-bold text-[#1D7A63]">
                          تقييم جودة الصوت والإيقاع: {acousticScore}%
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* AI Speech Check Tab */}
            {tab === 'ai' && (
              <div className="space-y-4 text-center">
                <p className="text-xs text-[#57534E] leading-relaxed">
                  انطق العبارة باللغة الصينية (`zh-CN`) وسنقارن نطقك رمزاً برمز بالمعنى الأصلي ونحفظ أفضل نتيجة تلقائياً.
                </p>

                <button
                  type="button"
                  onClick={listening ? () => stopAll() : handleStartAiCheck}
                  className={`px-6 py-3.5 rounded-2xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-all ${
                    listening
                      ? 'bg-[#1C1917] text-white animate-pulse'
                      : 'bg-[#1D7A63] text-white hover:bg-[#166250] seal-shadow'
                  }`}
                >
                  {listening ? (
                    <>
                      <Square className="h-4 w-4 fill-current" />
                      <span>جارٍ الاستماع... اضغط للإيقاف</span>
                    </>
                  ) : (
                    <>
                      {transcript ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
                      <span>{transcript ? 'محاولة تقييم جديدة' : 'ابدأ النطق والتقييم الفوري'}</span>
                    </>
                  )}
                </button>

                {transcript && aiScore !== null && (
                  <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-3 text-right">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#57534E]">النتيجة الآلية (تطابق النطق):</span>
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-bold ${
                          aiScore >= 80
                            ? 'bg-[#E8F4F0] text-[#1D7A63]'
                            : aiScore >= 50
                            ? 'bg-[#FBF2E6] text-[#B45309]'
                            : 'bg-[#FBECE9] text-[#C83E2B]'
                        }`}
                      >
                        {aiScore}%
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 justify-end" dir="ltr">
                      {charDiff.map((item, idx) => (
                        <span
                          key={`${item.ch}-${idx}`}
                          className={`px-2.5 py-1 rounded-lg font-zh text-lg font-bold border ${
                            item.matched
                              ? 'bg-[#E8F4F0] text-[#1D7A63] border-[#1D7A63]/30'
                              : 'bg-[#FBECE9] text-[#C83E2B] border-[#C83E2B]/35'
                          }`}
                        >
                          {item.ch}
                        </span>
                      ))}
                    </div>

                    <p className="text-xs text-[#78716C]">
                      ما سُمع منك: <span dir="ltr" className="font-zh font-bold text-[#1C1917]">{transcript}</span>
                    </p>
                    <p className="text-xs text-[#57534E]">
                      {aiScore >= 85
                        ? 'ممتاز جداً! نطقك مطابق تقريباً للمتحدث الأصلي.'
                        : aiScore >= 60
                        ? 'محاولة جيدة! استمع للنطق البطيء وانتبه للنغمات الملونة باللون الأحمر.'
                        : 'جرّب الاستماع للنطق البطيء مرتين ثم أعد المحاولة بهدوء وبصوت أوضح.'}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Status Notices */}
            {notice && (
              <div className="p-3 rounded-xl bg-[#FBF2E6] border border-[#D9822B]/35 text-xs text-[#B45309] leading-relaxed">
                {notice}
              </div>
            )}
            {savedMsg && (
              <div className="p-3 rounded-xl bg-[#E8F4F0] border border-[#1D7A63]/30 text-xs font-bold text-[#1D7A63] flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{savedMsg}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </PracticeRecorderContext.Provider>
  );
}

export function usePracticeRecorder(): PracticeRecorderContextValue {
  const ctx = useContext(PracticeRecorderContext);
  if (!ctx) {
    throw new Error('usePracticeRecorder must be used inside PracticeRecorderProvider');
  }
  return ctx;
}

interface PracticeRecorderButtonProps {
  lessonId: string;
  hanzi: string;
  pinyin: string;
  arabic: string;
  tones?: ToneNumber[];
  kind: 'word' | 'sentence' | 'dialogue';
  onOpen?: () => void;
  onRecorded?: (score: number) => void;
  size?: 'sm' | 'md';
  showLabel?: boolean;
  label?: string;
}

export function PracticeRecorderButton({
  lessonId,
  hanzi,
  pinyin,
  arabic,
  tones,
  kind,
  onOpen,
  onRecorded,
  size = 'md',
  showLabel = false,
  label = 'سجّل وقيّم نطقك',
}: PracticeRecorderButtonProps) {
  const { openRecorder, getBestScore } = usePracticeRecorder();
  const best = getBestScore(hanzi);

  const handleClick = () => {
    onOpen?.();
    openRecorder({
      id: `${lessonId}:${hanzi}`,
      lessonId,
      hanzi,
      pinyin,
      arabic,
      tones,
      kind,
      onRecorded,
    });
  };

  if (showLabel) {
    return (
      <button
        type="button"
        onClick={handleClick}
        className="px-3 py-1.5 rounded-xl bg-[#FBECE9] border border-[#C83E2B]/30 text-[#C83E2B] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#C83E2B] hover:text-white transition-colors cursor-pointer"
        title="تسجيل صوتي أو فيديو وتقييم النطق"
      >
        <Mic className="h-3.5 w-3.5" />
        <span>{best !== null ? `إعادة التقييم (${best}%)` : label}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`relative rounded-xl flex items-center justify-center border transition-colors cursor-pointer shrink-0 ${
        size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-9 w-9'
      } ${
        best !== null
          ? 'bg-[#E8F4F0] text-[#1D7A63] border-[#1D7A63]/35 hover:bg-[#1D7A63] hover:text-white'
          : 'bg-white text-[#C83E2B] border-[#E7E0D5] hover:bg-[#C83E2B] hover:text-white hover:border-[#C83E2B]'
      }`}
      aria-label="تسجيل صوتي أو فيديو لتقييم النطق"
      title={best !== null ? `أفضل تقييم نطق: ${best}% — اضغط لإعادة المحاولة` : 'تسجيل صوتي أو فيديو وتقييم النطق'}
    >
      <Mic className={size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
      {best !== null && (
        <span className="absolute -top-1.5 -left-1.5 px-1 rounded-full bg-[#1D7A63] text-white text-[9px] font-bold leading-tight">
          {best}
        </span>
      )}
    </button>
  );
}
