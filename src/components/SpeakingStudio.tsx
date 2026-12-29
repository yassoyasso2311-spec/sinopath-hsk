'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Mic,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Turtle,
  Upload,
  Video,
  Volume2,
} from 'lucide-react';
import { speakChinese } from '@/lib/audio';
import { useLearning } from '@/lib/store';

export interface SpeakingPhrase {
  hanzi: string;
  pinyin: string;
  arabic: string;
}

interface SpeakingStudioProps {
  lessonId: string;
  phrases: SpeakingPhrase[];
  onCompleteStage?: () => void;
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
  const dist = dp[m][n];
  return Math.max(0, Math.round((1 - dist / Math.max(m, n)) * 100));
}

function getMediaErrorMessageAr(err: unknown): string {
  const name = (err as { name?: string })?.name ?? '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return 'تم رفض إذن الميكروفون أو الكاميرا. على الجوال: افتح إعدادات المتصفح ← أذونات الموقع ← اسمح بالميكروفون، أو افتح الرابط في Chrome / Safari مباشرة (وليس متصفح واتساب/إنستغرام الداخلي).';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'لم يُعثر على ميكروفون أو كاميرا متصلة بجهازك. يمكنك رفع ملف صوت/فيديو مسجل من الهاتف للمقارنة بالأسفل.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'الميكروفون مستخدم حاليًا بواسطة تطبيق آخر (مثل مكالمة أو مسجل صوت). أغلقه ثم أعد المحاولة.';
  }
  if (name === 'SecurityError') {
    return 'التسجيل المباشر يتطلب اتصالًا آمنًا (HTTPS). افتح الموقع عبر الرابط الآمن أو استخدم زر رفع التسجيل من الجهاز.';
  }
  return 'تعذّر بدء التسجيل المباشر على هذا المتصفح. جرّب فتح الموقع في Chrome أو Safari، أو استخدم زر «رفع تسجيل من جهازك» بالأسفل.';
}

function getSpeechErrorMessageAr(code?: string): string {
  if (code === 'not-allowed' || code === 'service-not-allowed') {
    return 'تم منع إذن التعرّف الصوتي. اسمح بالميكروفون من إعدادات المتصفح أو انتقل لتبويب «تسجيل صوت / فيديو للمقارنة».';
  }
  if (code === 'network') {
    return 'انقطع الاتصال بخدمة التعرّف الصوتي. تحقق من الإنترنت أو استخدم تبويب «تسجيل ومقارنة» الذي يعمل بدون خدمة تحويل النص.';
  }
  if (code === 'no-speech') {
    return 'لم يُلتقط صوت واضح. قرّب الهاتف قليلًا وانطق الجملة بصوت مسموع ثم أعد المحاولة.';
  }
  if (code === 'audio-capture') {
    return 'تعذّر الوصول إلى الميكروفون. تأكد أن الميكروفون غير مشغول بتطبيق آخر.';
  }
  return 'توقّف التقييم الآلي مؤقتًا. يمكنك إعادة المحاولة أو التبديل لتبويب التسجيل الصوتي للمقارنة المباشرة.';
}

export function SpeakingStudio({ lessonId, phrases, onCompleteStage }: SpeakingStudioProps) {
  const { data, recordSpeakingScore } = useLearning();

  // Decoupled into 2 completely independent modes to prevent Android/iOS mic contention
  const [studioMode, setStudioMode] = useState<'record' | 'recognize'>('record');
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [mode, setMode] = useState<'audio' | 'video'>('audio');

  // Mode 1: MediaRecorder state
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [mediaKind, setMediaKind] = useState<'audio' | 'video'>('audio');

  // Mode 2: SpeechRecognition (zh-CN) state
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [autoScore, setAutoScore] = useState<number | null>(null);

  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [savedScoreMsg, setSavedScoreMsg] = useState<string | null>(null);

  // Self-evaluation rubric sliders (unlocked only after a real attempt)
  const [clarity, setClarity] = useState(0);
  const [tones, setTones] = useState(0);
  const [fluency, setFluency] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const timerRef = useRef<number | null>(null);
  const mediaUrlRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activePhrase = phrases[phraseIdx % Math.max(1, phrases.length)];
  const savedForLesson = data.speakingScores.filter((s) => s.lessonId === lessonId);

  const stopRecorderAndStream = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (previewVideoRef.current) {
      previewVideoRef.current.srcObject = null;
    }
  }, []);

  const stopRecognition = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
  }, []);

  const stopAll = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    stopRecorderAndStream();
    stopRecognition();
  }, [stopRecorderAndStream, stopRecognition]);

  // Attach live stream to <video> AFTER React mounts the preview element
  useEffect(() => {
    if (studioMode === 'record' && mode === 'video' && recording && previewVideoRef.current && streamRef.current) {
      previewVideoRef.current.srcObject = streamRef.current;
      previewVideoRef.current.play().catch(() => {});
    }
  }, [recording, mode, studioMode]);

  useEffect(() => {
    return () => {
      stopAll();
      if (mediaUrlRef.current) {
        URL.revokeObjectURL(mediaUrlRef.current);
      }
    };
  }, [stopAll]);

  const resetFeedbackAndMedia = () => {
    stopAll();
    setRecording(false);
    setListening(false);
    setRecordSeconds(0);
    setTranscript('');
    setAutoScore(null);
    setSavedScoreMsg(null);
    setStatusNotice(null);
    setClarity(0);
    setTones(0);
    setFluency(0);
    if (mediaUrlRef.current) {
      URL.revokeObjectURL(mediaUrlRef.current);
      mediaUrlRef.current = null;
    }
    setMediaUrl(null);
  };

  const handleSwitchPhrase = (nextIdx: number) => {
    resetFeedbackAndMedia();
    setPhraseIdx(nextIdx);
  };

  const handleSwitchStudioMode = (nextMode: 'record' | 'recognize') => {
    stopAll();
    setRecording(false);
    setListening(false);
    setStatusNotice(null);
    setSavedScoreMsg(null);
    setStudioMode(nextMode);
  };

  // TAB 1: MediaRecorder ONLY (never runs SpeechRecognition concurrently)
  const handleStartRecording = async () => {
    resetFeedbackAndMedia();

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setStatusNotice(
        'متصفحك الحالي لا يدعم التسجيل المباشر هنا. يمكنك استخدام زر «رفع تسجيل صوت أو فيديو من جهازك» بالأسفل للمقارنة مع المتحدث الأصلي.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
        },
        video:
          mode === 'video'
            ? { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }
            : false,
      });
      streamRef.current = stream;

      if (typeof MediaRecorder === 'undefined') {
        setStatusNotice(
          'تم فتح الميكروفون، لكن حفظ الملف غير مدعوم في هذا المتصفح. جرّب رفع تسجيل من مسجل الهاتف بالأسفل.'
        );
        stopRecorderAndStream();
        return;
      }

      const preferredTypes =
        mode === 'video'
          ? ['video/webm;codecs=vp8,opus', 'video/mp4', 'video/webm']
          : ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg;codecs=opus'];

      const mimeType =
        typeof MediaRecorder.isTypeSupported === 'function'
          ? preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) ?? ''
          : '';

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const finalType =
          mimeType || (mode === 'video' ? 'video/mp4' : 'audio/mp4');
        const blob = new Blob(chunksRef.current, { type: finalType });
        if (blob.size > 0) {
          const nextUrl = URL.createObjectURL(blob);
          mediaUrlRef.current = nextUrl;
          setMediaKind(mode);
          setMediaUrl(nextUrl);
          setClarity(60);
          setTones(60);
          setFluency(60);
        } else {
          setStatusNotice('لم تُحفظ بيانات صوتية. تأكد من التحدث لبضع ثوانٍ قبل الضغط على إيقاف، أو استخدم رفع الملف.');
        }
        stopRecorderAndStream();
      };

      mediaRecorderRef.current = recorder;
      // 250ms timeslice ensures iOS Safari & mobile Chrome emit audio chunks reliably
      recorder.start(250);
      setRecording(true);
      setRecordSeconds(0);
      timerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch (err) {
      stopRecorderAndStream();
      setStatusNotice(getMediaErrorMessageAr(err));
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    } else {
      stopRecorderAndStream();
    }
    setRecording(false);
  };

  const handleUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (mediaUrlRef.current) {
      URL.revokeObjectURL(mediaUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    mediaUrlRef.current = url;
    setMediaKind(file.type.startsWith('video/') ? 'video' : 'audio');
    setMediaUrl(url);
    setClarity(60);
    setTones(60);
    setFluency(60);
    setStatusNotice(null);
    e.target.value = '';
  };

  // TAB 2: SpeechRecognition ONLY (never runs MediaRecorder concurrently)
  const handleStartRecognition = () => {
    stopAll();
    setStatusNotice(null);
    setTranscript('');
    setAutoScore(null);
    setSavedScoreMsg(null);

    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (!SpeechRec) {
      setStatusNotice(
        'ميزة تحويل الصوت الصيني إلى نص تلقائيًا غير مدعومة في هذا المتصفح (تعمل بشكل أفضل في Chrome و Edge). يمكنك استخدام تبويب «تسجيل ومقارنة — صوت / فيديو» لتسجيل نطقك ومقارنته بالأصلي.'
      );
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = 'zh-CN';
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i += 1) {
          combined += event.results[i][0].transcript;
        }
        setTranscript(combined);
        setAutoScore(computeSimilarity(activePhrase.hanzi, combined));
      };
      rec.onerror = (ev) => {
        setListening(false);
        setStatusNotice(getSpeechErrorMessageAr(ev?.error));
      };
      rec.onend = () => {
        setListening(false);
        recognitionRef.current = null;
      };
      recognitionRef.current = rec;
      setListening(true);
      rec.start();
    } catch (err) {
      setListening(false);
      setStatusNotice(getMediaErrorMessageAr(err));
    }
  };

  const handleStopRecognition = () => {
    stopRecognition();
    setListening(false);
  };

  const selfAvgScore = Math.round((clarity + tones + fluency) / 3);
  const finalScoreToSave = studioMode === 'recognize' && autoScore !== null ? autoScore : selfAvgScore;

  const handleSaveScore = () => {
    recordSpeakingScore({
      lessonId,
      sentenceText: activePhrase.hanzi,
      score: finalScoreToSave,
      mode: mediaKind,
      transcript: transcript || 'تقييم ذاتي بالمقارنة الصوتية',
    });
    setSavedScoreMsg(`تم حفظ تقييمك (${finalScoreToSave}%) وإضافة نقاط الخبرة!`);
    onCompleteStage?.();
  };

  const targetScoreLabel = (score: number) => {
    if (score >= 85) return 'نطق ممتاز قريب جدًا من المتحدث الأصلي!';
    if (score >= 65) return 'جيد جدًا — راجع النغمات وحاول مرة أخرى.';
    return 'بداية طيبة — استمع بالوضع البطيء وكرر بصوت أوضح.';
  };

  if (!activePhrase) return null;

  return (
    <div className="space-y-5">
      {/* Phrase Switcher */}
      <div className="flex flex-wrap gap-2">
        {phrases.map((p, idx) => {
          const isCurrent = idx === phraseIdx;
          const done = savedForLesson.some((s) => s.sentenceText === p.hanzi);
          return (
            <button
              key={`${p.hanzi}-${idx}`}
              type="button"
              onClick={() => handleSwitchPhrase(idx)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                isCurrent
                  ? 'bg-[#C83E2B] text-white border-[#C83E2B]'
                  : done
                  ? 'bg-[#E8F4F0] text-[#1D7A63] border-[#1D7A63]/30'
                  : 'bg-[#FAF7F2] text-[#57534E] border-[#E7E0D5]'
              }`}
            >
              {done && <CheckCircle2 className="h-3.5 w-3.5" />}
              <span className="font-zh">{p.hanzi}</span>
            </button>
          );
        })}
      </div>

      {/* Reference Native Speaker Card */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-bold text-[#1D7A63]">
              الجملة المطلوب نطقها ({phraseIdx + 1} من {phrases.length})
            </span>
            <p dir="ltr" className="font-zh text-2xl sm:text-4xl font-bold text-[#1C1917] text-right">
              {activePhrase.hanzi}
            </p>
            <p dir="ltr" className="text-sm font-semibold text-[#C83E2B] text-right">
              {activePhrase.pinyin}
            </p>
            <p className="text-sm text-[#57534E]">{activePhrase.arabic}</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={() => speakChinese(activePhrase.hanzi)}
              className="px-4 py-2.5 rounded-xl bg-[#C83E2B] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#A63020] cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
              <span>نطق أصلي طبيعي</span>
            </button>
            <button
              type="button"
              onClick={() => speakChinese(activePhrase.hanzi, { slow: true })}
              className="px-4 py-2.5 rounded-xl bg-white border border-[#E7E0D5] text-[#57534E] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#F3EDE3] cursor-pointer"
            >
              <Turtle className="h-4 w-4" />
              <span>نطق أصلي بطيء</span>
            </button>
          </div>
        </div>
      </div>

      {/* Decoupled Mode Tabs — Fixes Android/iOS Mic Contention */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E7E0D5] space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-1 rounded-xl bg-[#F3EDE3] border border-[#E7E0D5]">
          <button
            type="button"
            onClick={() => handleSwitchStudioMode('record')}
            className={`px-3 py-2.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all ${
              studioMode === 'record' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'
            }`}
          >
            <Mic className="h-4 w-4 text-[#C83E2B]" />
            <span>تسجيل ومقارنة (صوت / فيديو)</span>
          </button>
          <button
            type="button"
            onClick={() => handleSwitchStudioMode('recognize')}
            className={`px-3 py-2.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all ${
              studioMode === 'recognize' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'
            }`}
          >
            <Sparkles className="h-4 w-4 text-[#1D7A63]" />
            <span>التقييم الآلي المباشر للنطق</span>
          </button>
        </div>

        {/* MODE 1: Audio / Video Recorder (Standalone) */}
        {studioMode === 'record' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex p-1 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5]">
                <button
                  type="button"
                  disabled={recording}
                  onClick={() => {
                    resetFeedbackAndMedia();
                    setMode('audio');
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    mode === 'audio' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'
                  }`}
                >
                  <Mic className="h-3.5 w-3.5" />
                  <span>تسجيل صوتي</span>
                </button>
                <button
                  type="button"
                  disabled={recording}
                  onClick={() => {
                    resetFeedbackAndMedia();
                    setMode('video');
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    mode === 'video' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'
                  }`}
                >
                  <Video className="h-3.5 w-3.5" />
                  <span>تسجيل فيديو</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!recording ? (
                  <button
                    type="button"
                    onClick={handleStartRecording}
                    className="px-4 py-2.5 rounded-xl bg-[#1D7A63] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 hover:bg-[#166250] cursor-pointer"
                  >
                    {mode === 'video' ? <Video className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                    <span>ابدأ التسجيل</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStopRecording}
                    className="px-4 py-2.5 rounded-xl bg-[#C83E2B] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 animate-pulse cursor-pointer"
                  >
                    <Square className="h-4 w-4 fill-current" />
                    <span>إيقاف ({recordSeconds}ث)</span>
                  </button>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/*,video/*"
                  onChange={handleUploadFile}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E] text-xs font-bold inline-flex items-center gap-1.5 hover:border-[#C83E2B] cursor-pointer"
                  title="بديل عملي للجوال في حال منع المتصفح الميكروفون"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>رفع تسجيل من جهازك</span>
                </button>

                {mediaUrl && (
                  <button
                    type="button"
                    onClick={resetFeedbackAndMedia}
                    className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E] hover:text-[#C83E2B] cursor-pointer"
                    title="مسح وإعادة"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            <p className="text-[11px] text-[#78716C]">
              تم فصل التسجيل الصوتي/الفيديو عن التعرّف الآلي ليعمل بسلاسة تامة على هواتف Android و iPhone بدون تعارض في الميكروفون.
            </p>

            {/* Live Video Mirror Preview (bound in useEffect after mount) */}
            {mode === 'video' && recording && (
              <div className="rounded-2xl overflow-hidden bg-[#1C1917] max-w-sm mx-auto aspect-video">
                <video
                  ref={previewVideoRef}
                  muted
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover scale-x-[-1]"
                />
              </div>
            )}

            {/* Side-by-Side Comparison Playback */}
            {mediaUrl && (
              <div className="p-4 rounded-2xl bg-[#E8F4F0]/60 border border-[#1D7A63]/20 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1D7A63]">مقارنة تسجيلك بالمقطع الأصلي</span>
                  <button
                    type="button"
                    onClick={() => speakChinese(activePhrase.hanzi)}
                    className="px-3 py-1.5 rounded-lg bg-white border border-[#1D7A63]/30 text-xs font-bold text-[#1D7A63] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>شغّل المقطع الأصلي للمقارنة</span>
                  </button>
                </div>
                {mediaKind === 'video' ? (
                  <video src={mediaUrl} controls playsInline className="w-full max-w-sm mx-auto rounded-xl bg-black" />
                ) : (
                  <audio src={mediaUrl} controls className="w-full" />
                )}
              </div>
            )}
          </div>
        )}

        {/* MODE 2: Automated Speech Recognition ONLY (zh-CN) */}
        {studioMode === 'recognize' && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5 max-w-md">
                <p className="text-xs font-bold text-[#1C1917]">التعرّف الصوتي باللغة الصينية (zh-CN)</p>
                <p className="text-[11px] text-[#78716C] leading-relaxed">
                  اضغط «ابدأ التحدث» ثم انطق الجملة بوضوح ليقيس المتصفح نسبة التطابق مع النطق الصيني تلقائيًا. (يفضّل متصفح Chrome أو Edge).
                </p>
              </div>
              {!listening ? (
                <button
                  type="button"
                  onClick={handleStartRecognition}
                  className="px-5 py-2.5 rounded-xl bg-[#1D7A63] text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-[#166250] cursor-pointer"
                >
                  <Mic className="h-4 w-4" />
                  <span>ابدأ التحدث للتقييم</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStopRecognition}
                  className="px-5 py-2.5 rounded-xl bg-[#C83E2B] text-white text-sm font-bold inline-flex items-center gap-2 animate-pulse cursor-pointer"
                >
                  <Square className="h-4 w-4 fill-current" />
                  <span>جارٍ الاستماع... إيقاف</span>
                </button>
              )}
            </div>

            {autoScore !== null && (
              <div className="p-4 rounded-2xl bg-[#E8F4F0]/55 border border-[#1D7A63]/25 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-[#78716C]">التقييم الآلي لنطقك (Speech Recognition)</p>
                    <p className="text-sm text-[#1C1917] mt-1">
                      ما سمعه المتصفح: <strong className="font-zh text-[#1D4ED8]">{transcript}</strong>
                    </p>
                    <p className="text-xs text-[#1D7A63] font-semibold mt-0.5">{targetScoreLabel(autoScore)}</p>
                  </div>
                  <div className="text-3xl font-bold" style={{ color: autoScore >= 75 ? '#1D7A63' : '#D9822B' }}>
                    {autoScore}%
                  </div>
                </div>

                {/* Character-by-Character Colored Pronunciation Diff */}
                <div className="space-y-1.5 pt-2 border-t border-[#1D7A63]/20">
                  <div dir="ltr" className="flex flex-wrap items-center justify-end gap-1.5">
                    {Array.from(normalizeZh(activePhrase.hanzi)).map((ch, ci) => {
                      const heard = normalizeZh(transcript).includes(ch);
                      return (
                        <span
                          key={`${ch}-${ci}`}
                          className={`px-2 py-1 rounded-lg font-zh text-lg font-bold border ${
                            heard
                              ? 'bg-[#E8F4F0] text-[#1D7A63] border-[#1D7A63]/40'
                              : 'bg-[#FBECE9] text-[#C83E2B] border-[#C83E2B]/40 underline decoration-dotted'
                          }`}
                        >
                          {ch}
                        </span>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-[#57534E] font-semibold">
                    أخضر: نطق صحيح · أحمر: يحتاج إعادة
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {statusNotice && (
          <p className="text-xs text-[#B45309] bg-[#FBF2E6] border border-[#D9822B]/30 px-3.5 py-2.5 rounded-xl leading-relaxed">
            {statusNotice}
          </p>
        )}

        {/* Evaluation Rubric (locked until a real attempt is made) */}
        {!mediaUrl && autoScore === null ? (
          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-dashed border-[#D6CBB9] text-center space-y-1.5">
            <p className="text-xs font-bold text-[#1C1917]">التقييم مقفل لحين تنفيذ محاولة نطق حقيقية</p>
            <p className="text-xs text-[#57534E]">
              سجّل صوتك أو استخدم التقييم الآلي المباشر أولاً لتفعيل بطاقة التقييم وحفظ نتيجتك.
            </p>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#1C1917]">
                {studioMode === 'recognize' && autoScore !== null
                  ? 'نتيجة التقييم الآلي جاهزة للحفظ:'
                  : 'تقييم نطقك بعد المقارنة بالمقطع الأصلي:'}
              </span>
              <span className="text-sm font-bold text-[#C83E2B]">{finalScoreToSave}%</span>
            </div>

            {studioMode !== 'recognize' || autoScore === null ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                {[
                  { id: 'clarity', label: 'وضوح الحروف', value: clarity, setter: setClarity },
                  { id: 'tones', label: 'دقة النغمات', value: tones, setter: setTones },
                  { id: 'fluency', label: 'السلاسة والسرعة', value: fluency, setter: setFluency },
                ].map((item) => (
                  <label key={item.id} className="space-y-1 block">
                    <div className="flex items-center justify-between font-semibold text-[#57534E]">
                      <span>{item.label}</span>
                      <span>{item.value}%</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={100}
                      step={5}
                      value={item.value}
                      onChange={(e) => item.setter(Number(e.target.value))}
                      className="w-full accent-[#C83E2B]"
                    />
                  </label>
                ))}
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={handleSaveScore}
                className="px-5 py-2.5 rounded-xl bg-[#C83E2B] text-white text-sm font-bold hover:bg-[#A63020] cursor-pointer inline-flex items-center gap-2"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>حفظ التقييم ({finalScoreToSave}%)</span>
              </button>
              {savedScoreMsg && (
                <span className="text-xs font-bold text-[#1D7A63]">{savedScoreMsg}</span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Recent Speaking History */}
      {savedForLesson.length > 0 && (
        <div className="p-4 rounded-2xl bg-white border border-[#E7E0D5] space-y-2">
          <p className="text-xs font-bold text-[#78716C]">سجل محاولات التحدث لهذا الدرس ({savedForLesson.length})</p>
          <div className="flex flex-wrap gap-2">
            {savedForLesson.slice(0, 6).map((rec) => (
              <span
                key={rec.id}
                className="px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E7E0D5] text-xs inline-flex items-center gap-1.5"
              >
                <span className="font-zh font-bold text-[#1C1917]">{rec.sentenceText}</span>
                <span className="text-[#1D7A63] font-bold">{rec.score}%</span>
                <span className="text-[#78716C]">({rec.mode === 'video' ? 'فيديو' : 'صوت'})</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
