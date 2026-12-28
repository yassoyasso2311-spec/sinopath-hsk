'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  GitCompare,
  Mic,
  Play,
  RotateCcw,
  Square,
  Turtle,
  Upload,
  Volume2,
} from 'lucide-react';
import type { ToneNumber } from '@/types/learning';
import { TONE_META } from '@/data/pinyin';
import { playToneContour, speakChinese } from '@/lib/audio';

interface ToneWaveformStudioProps {
  tone: ToneNumber;
  syllableBase: string;
  sampleChar: string;
  sampleAr: string;
  onNativePlay?: () => void;
}

interface SamplePoint {
  rms: number;
  pitchNorm: number | null; // 0 (low) .. 1 (high)
}

function estimatePitchHz(buf: Float32Array, sampleRate: number): number | null {
  const n = buf.length;
  let rms = 0;
  for (let i = 0; i < n; i += 1) {
    rms += buf[i] * buf[i];
  }
  rms = Math.sqrt(rms / n);
  if (rms < 0.02) return null;

  const minLag = Math.floor(sampleRate / 450);
  const maxLag = Math.min(n - 1, Math.floor(sampleRate / 85));
  let bestLag = -1;
  let bestCorr = 0;

  for (let lag = minLag; lag <= maxLag; lag += 1) {
    let corr = 0;
    let energy = 0;
    for (let i = 0; i < n - lag; i += 1) {
      corr += buf[i] * buf[i + lag];
      energy += buf[i] * buf[i];
    }
    const normCorr = energy > 0 ? corr / energy : 0;
    if (normCorr > bestCorr) {
      bestCorr = normCorr;
      bestLag = lag;
    }
  }

  if (bestLag > 0 && bestCorr > 0.42) {
    return sampleRate / bestLag;
  }
  return null;
}

function getIdealToneY(tone: ToneNumber, t: number): number {
  // Returns normalized height 0 (bottom / level 1) .. 1 (top / level 5)
  switch (tone) {
    case 1:
      return 0.84;
    case 2:
      return 0.42 + 0.46 * Math.pow(t, 0.9);
    case 3:
      if (t < 0.45) return 0.44 - (t / 0.45) * 0.34;
      return 0.1 + ((t - 0.45) / 0.55) * 0.52;
    case 4:
      return 0.88 - 0.72 * t;
    case 5:
    default:
      return 0.48 - 0.08 * t;
  }
}

export function ToneWaveformStudio({
  tone,
  syllableBase,
  sampleChar,
  sampleAr,
  onNativePlay,
}: ToneWaveformStudioProps) {
  const toneMeta = TONE_META[tone];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const samplesRef = useRef<SamplePoint[]>([]);
  const userAudioRef = useRef<HTMLAudioElement | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [recordedSeconds, setRecordedSeconds] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(false);
  const [isPlayingUser, setIsPlayingUser] = useState(false);
  const [hasSamples, setHasSamples] = useState(false);
  const recordStartRef = useRef<number>(0);

  useEffect(() => {
    const syncTheme = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    queueMicrotask(syncTheme);
    window.addEventListener('daosino-theme-change', syncTheme);
    return () => window.removeEventListener('daosino-theme-change', syncTheme);
  }, []);

  const drawComparisonCanvas = useCallback(
    (points: SamplePoint[], liveWaveform?: Float32Array) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      const padX = 28;
      const padY = 18;
      const plotW = w - padX * 2;
      const plotH = h - padY * 2;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = isDark ? '#231F1B' : '#FFFDF9';
      ctx.fillRect(0, 0, w, h);

      // Horizontal 5-level pitch grid
      ctx.strokeStyle = isDark ? 'rgba(207,199,188,0.16)' : '#EFE9DE';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      for (let lvl = 0; lvl < 5; lvl += 1) {
        const y = padY + (plotH * lvl) / 4;
        ctx.beginPath();
        ctx.moveTo(padX, y);
        ctx.lineTo(w - padX, y);
        ctx.stroke();

        ctx.fillStyle = isDark ? '#A69E93' : '#78716C';
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText(String(5 - lvl), 10, y + 4);
      }
      ctx.setLineDash([]);

      // Draw ideal Mandarin target contour curve (dashed reference)
      ctx.strokeStyle = toneMeta.color;
      ctx.lineWidth = 3.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      const steps = 40;
      for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const x = padX + t * plotW;
        const yNorm = getIdealToneY(tone, t);
        const y = padY + (1 - yNorm) * plotH;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Live raw waveform during recording
      if (liveWaveform && liveWaveform.length > 0) {
        ctx.strokeStyle = '#1D7A63';
        ctx.lineWidth = 2;
        ctx.beginPath();
        const midY = padY + plotH / 2;
        for (let i = 0; i < liveWaveform.length; i += 4) {
          const x = padX + (i / liveWaveform.length) * plotW;
          const y = midY + liveWaveform[i] * (plotH * 0.42);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        return;
      }

      // Recorded amplitude bars (bottom envelope)
      if (points.length > 0) {
        const barW = Math.max(2, plotW / points.length - 1);
        ctx.fillStyle = isDark ? 'rgba(52, 211, 153, 0.25)' : 'rgba(29, 122, 99, 0.18)';
        for (let i = 0; i < points.length; i += 1) {
          const x = padX + (i / Math.max(1, points.length - 1)) * plotW;
          const ampH = Math.min(plotH * 0.72, points[i].rms * plotH * 2.6);
          ctx.fillRect(x - barW / 2, padY + plotH - ampH, barW, ampH);
        }

        // Recorded user pitch contour (solid jade line)
        const pitchPoints = points
          .map((p, i) => ({ x: padX + (i / Math.max(1, points.length - 1)) * plotW, pitch: p.pitchNorm }))
          .filter((pt): pt is { x: number; pitch: number } => pt.pitch !== null);

        if (pitchPoints.length >= 2) {
          ctx.strokeStyle = isDark ? '#34D399' : '#1D7A63';
          ctx.lineWidth = 3.5;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          pitchPoints.forEach((pt, idx) => {
            const y = padY + (1 - pt.pitch) * plotH;
            if (idx === 0) ctx.moveTo(pt.x, y);
            else ctx.lineTo(pt.x, y);
          });
          ctx.stroke();
        }
      } else {
        // Placeholder hint when empty
        ctx.fillStyle = isDark ? '#9E968B' : '#78716C';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('اضغط "سجّل صوتك" لظهور موجتك الصوتية مقارنةً بالنغمة الأصلية', w / 2, h - 14);
        ctx.textAlign = 'start';
      }
    },
    [isDark, tone, toneMeta.color]
  );

  // Redraw canvas whenever tone, dark mode, or recorded samples change
  useEffect(() => {
    if (!isRecording) {
      drawComparisonCanvas(samplesRef.current);
    }
  }, [drawComparisonCanvas, isRecording, hasSamples]);

  const stopTracksAndAudio = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopTracksAndAudio();
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    };
  }, [recordedUrl, stopTracksAndAudio]);

  const startRecording = async () => {
    setErrorMsg(null);
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setErrorMsg('متصفحك الحالي لا يدعم تسجيل الميكروفون مباشرةً. يمكنك رفع ملف صوتي للمقارنة.');
      return;
    }

    try {
      if (recordedUrl) {
        URL.revokeObjectURL(recordedUrl);
        setRecordedUrl(null);
      }
      samplesRef.current = [];
      setHasSamples(false);
      chunksRef.current = [];

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      source.connect(analyser);

      const mimeCandidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
      const mimeType =
        typeof MediaRecorder !== 'undefined'
          ? mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m))
          : undefined;

      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType ?? 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setRecordedUrl(url);
        setRecordedSeconds(Math.max(1, Math.round((Date.now() - recordStartRef.current) / 1000)));
        setIsRecording(false);
        setHasSamples(samplesRef.current.length > 0);
        stopTracksAndAudio();
        drawComparisonCanvas(samplesRef.current);
      };

      recorder.start(120);
      recordStartRef.current = Date.now();
      setIsRecording(true);

      const buf = new Float32Array(analyser.fftSize);
      const rawHz: number[] = [];

      const tick = () => {
        if (!streamRef.current) return;
        analyser.getFloatTimeDomainData(buf);
        let sumSq = 0;
        for (let i = 0; i < buf.length; i += 1) sumSq += buf[i] * buf[i];
        const rms = Math.sqrt(sumSq / buf.length);
        const hz = estimatePitchHz(buf, audioCtx.sampleRate);
        if (hz) rawHz.push(hz);

        // Normalize pitch dynamically relative to speaker's own voice range
        let pitchNorm: number | null = null;
        if (hz) {
          const minHz = Math.min(...rawHz, 110);
          const maxHz = Math.max(...rawHz, minHz + 120);
          pitchNorm = Math.max(0.08, Math.min(0.95, (hz - minHz) / Math.max(80, maxHz - minHz)));
        }

        if (samplesRef.current.length < 180) {
          samplesRef.current.push({ rms, pitchNorm });
        }
        drawComparisonCanvas(samplesRef.current, buf);
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    } catch {
      stopTracksAndAudio();
      setErrorMsg('تعذّر الوصول للميكروفون. اسمح بإذن الميكروفون أو ارفع مقطعاً صوتياً للمقارنة.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleNative = (slow = false) => {
    onNativePlay?.();
    playToneContour(tone);
    speakChinese(sampleChar, { slow });
  };

  const handlePlayUser = () => {
    if (!recordedUrl) return;
    if (userAudioRef.current) {
      userAudioRef.current.pause();
    }
    const audio = new Audio(recordedUrl);
    userAudioRef.current = audio;
    setIsPlayingUser(true);
    audio.onended = () => setIsPlayingUser(false);
    audio.onerror = () => setIsPlayingUser(false);
    audio.play().catch(() => setIsPlayingUser(false));
  };

  const handleCompareBoth = () => {
    if (!recordedUrl) {
      handleNative(false);
      return;
    }
    onNativePlay?.();
    playToneContour(tone);
    speakChinese(sampleChar, {
      onEnd: () => {
        window.setTimeout(() => {
          handlePlayUser();
        }, 420);
      },
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    const url = URL.createObjectURL(file);
    setRecordedUrl(url);
    setRecordedSeconds(2);
    setErrorMsg(null);
    samplesRef.current = [];
    setHasSamples(false);
  };

  return (
    <div className="paper-card p-5 sm:p-6 bg-white space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[#1C1917] flex items-center gap-2">
            <GitCompare className="h-5 w-5 text-[#1D7A63]" />
            <span>استوديو مقارنة الموجة الصوتية بالنطق الأصلي</span>
          </h2>
          <p className="text-xs text-[#78716C] mt-0.5">
            سجّل نطقك للمقطع (<span dir="ltr" className="font-bold">{syllableBase}</span> · <span className="font-zh">{sampleChar}</span> — {sampleAr}) وقارن ارتفاع وانخفاض صوتك مباشرةً بمنحنى النغمة الأصلية.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold">
          <span className="inline-flex items-center gap-1.5" style={{ color: toneMeta.color }}>
            <span className="h-0.5 w-5 border-b-2 border-dashed inline-block" style={{ borderColor: toneMeta.color }} />
            المنحنى الأصلي
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#1D7A63]">
            <span className="h-1 w-5 rounded bg-[#1D7A63] inline-block" />
            صوتك وموجتك
          </span>
        </div>
      </div>

      {/* Live / Comparison Canvas */}
      <div className="rounded-2xl overflow-hidden border border-[#E7E0D5] bg-[#FFFDF9]">
        <canvas ref={canvasRef} width={720} height={170} className="w-full h-[155px] sm:h-[175px] block" />
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => handleNative(false)}
          className="px-4 py-2.5 rounded-xl bg-[#C83E2B] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 hover:bg-[#A63020] cursor-pointer"
        >
          <Volume2 className="h-4 w-4" />
          <span>استماع أصلي</span>
        </button>

        <button
          type="button"
          onClick={() => handleNative(true)}
          className="px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-[#F3EDE3] cursor-pointer"
        >
          <Turtle className="h-4 w-4" />
          <span>بطيء</span>
        </button>

        {!isRecording ? (
          <button
            type="button"
            onClick={startRecording}
            className="px-4 py-2.5 rounded-xl bg-[#1D7A63] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 hover:bg-[#166250] cursor-pointer"
          >
            <Mic className="h-4 w-4" />
            <span>{recordedUrl ? 'إعادة التسجيل' : 'سجّل صوتك للمقارنة'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="px-4 py-2.5 rounded-xl bg-[#C83E2B] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 animate-pulse cursor-pointer"
          >
            <Square className="h-4 w-4 fill-current" />
            <span>إيقاف وعرض المقارنة</span>
          </button>
        )}

        {recordedUrl && !isRecording && (
          <>
            <button
              type="button"
              onClick={handlePlayUser}
              className="px-3.5 py-2.5 rounded-xl bg-[#E8F4F0] text-[#1D7A63] border border-[#1D7A63]/30 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="h-4 w-4" />
              <span>{isPlayingUser ? 'جارٍ التشغيل...' : `تشغيل صوتي (${recordedSeconds}ث)`}</span>
            </button>
            <button
              type="button"
              onClick={handleCompareBoth}
              className="px-3.5 py-2.5 rounded-xl bg-[#FBF2E6] text-[#B45309] border border-[#D9822B]/30 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <GitCompare className="h-4 w-4" />
              <span>قارن (الأصلي ← صوتي)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                URL.revokeObjectURL(recordedUrl);
                setRecordedUrl(null);
                samplesRef.current = [];
                setHasSamples(false);
              }}
              className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[#78716C] hover:text-[#C83E2B] cursor-pointer"
              aria-label="مسح التسجيل"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </>
        )}

        <label className="px-3 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E] text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[#C83E2B] cursor-pointer mr-auto">
          <Upload className="h-3.5 w-3.5" />
          <span>رفع ملف صوتي</span>
          <input type="file" accept="audio/*" onChange={handleFileUpload} className="hidden" />
        </label>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-[#FBECE9] border border-[#C83E2B]/30 text-xs text-[#C83E2B] font-semibold flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
