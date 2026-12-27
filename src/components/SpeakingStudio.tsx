'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Mic,
  Play,
  RotateCcw,
  Square,
  Turtle,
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

function normalizeZh(text: string): string {
  return text.replace(/[^\u4e00-\u9fff]/g, '');
}

function computeSimilarity(target: string, spoken: string): number {
  const a = normalizeZh(target);
  const b = normalizeZh(spoken);
  if (!a || !b) return 0;
  if (a === b) return 100;

  // Character-overlap + order-aware Levenshtein similarity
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

export function SpeakingStudio({ lessonId, phrases, onCompleteStage }: SpeakingStudioProps) {
  const { data, recordSpeakingScore } = useLearning();

  const [phraseIdx, setPhraseIdx] = useState(0);
  const [mode, setMode] = useState<'audio' | 'video'>('audio');
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [transcript, setTranscript] = useState('');
  const [autoScore, setAutoScore] = useState<number | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [savedScoreMsg, setSavedScoreMsg] = useState<string | null>(null);

  // Self-evaluation rubric sliders (always available as comparison fallback)
  const [clarity, setClarity] = useState(80);
  const [tones, setTones] = useState(75);
  const [fluency, setFluency] = useState(80);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const recognitionRef = useRef<{ stop?: () => void } | null>(null);
  const timerRef = useRef<number | null>(null);
  const mediaUrlRef = useRef<string | null>(null);

  const activePhrase = phrases[phraseIdx % Math.max(1, phrases.length)];
  const savedForLesson = data.speakingScores.filter((s) => s.lessonId === lessonId);

  const stopAllStreams = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recognitionRef.current?.stop) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (previewVideoRef.current) {
      previewVideoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopAllStreams();
      if (mediaUrlRef.current) {
        URL.revokeObjectURL(mediaUrlRef.current);
      }
    };
  }, [stopAllStreams]);

  const clearRecording = () => {
    stopAllStreams();
    setRecording(false);
    setRecordSeconds(0);
    setTranscript('');
    setAutoScore(null);
    setSavedScoreMsg(null);
    setStatusNotice(null);
    if (mediaUrlRef.current) {
      URL.revokeObjectURL(mediaUrlRef.current);
      mediaUrlRef.current = null;
    }
    setMediaUrl(null);
  };

  const handleSwitchPhrase = (nextIdx: number) => {
    clearRecording();
    setPhraseIdx(nextIdx);
  };

  const handleStartRecording = async () => {
    clearRecording();

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setStatusNotice(
        'متصفحك الحالي لا يدعم التسجيل المباشر هنا. استمع للمتحدث الأصلي ثم استخدم التقييم الذاتي بالأسفل.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: mode === 'video' ? { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } : false,
      });
      streamRef.current = stream;

      if (mode === 'video' && previewVideoRef.current) {
        previewVideoRef.current.srcObject = stream;
        previewVideoRef.current.play().catch(() => {});
      }

      if (typeof MediaRecorder === 'undefined') {
        setStatusNotice('تم فتح الميكروفون، لكن حفظ الملف الصوتي غير مدعوم في هذا المتصفح.');
        stopAllStreams();
        return;
      }

      const preferredTypes =
        mode === 'video'
          ? ['video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4']
          : ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
      const mimeType = preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) ?? '';
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: mimeType || (mode === 'video' ? 'video/webm' : 'audio/webm'),
        });
        const nextUrl = URL.createObjectURL(blob);
        mediaUrlRef.current = nextUrl;
        setMediaUrl(nextUrl);
        stopAllStreams();
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setRecordSeconds(0);
      timerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);

      // Simultaneous zh-CN SpeechRecognition for automated pronunciation scoring
      const SpeechRec =
        (window as unknown as {
          SpeechRecognition?: new () => {
            lang: string;
            interimResults: boolean;
            maxAlternatives: number;
            onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
            onerror: (() => void) | null;
            start: () => void;
            stop: () => void;
          };
          webkitSpeechRecognition?: new () => {
            lang: string;
            interimResults: boolean;
            maxAlternatives: number;
            onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
            onerror: (() => void) | null;
            start: () => void;
            stop: () => void;
          };
        }).SpeechRecognition ||
        (window as unknown as {
          webkitSpeechRecognition?: new () => {
            lang: string;
            interimResults: boolean;
            maxAlternatives: number;
            onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
            onerror: (() => void) | null;
            start: () => void;
            stop: () => void;
          };
        }).webkitSpeechRecognition;

      if (SpeechRec) {
        try {
          const rec = new SpeechRec();
          rec.lang = 'zh-CN';
          rec.interimResults = true;
          rec.maxAlternatives = 1;
          rec.onresult = (event) => {
            let combined = '';
            for (let i = 0; i < event.results.length; i += 1) {
              combined += event.results[i][0].transcript;
            }
            setTranscript(combined);
            setAutoScore(computeSimilarity(activePhrase.hanzi, combined));
          };
          rec.onerror = () => {};
          rec.start();
          recognitionRef.current = rec;
        } catch {
          // SpeechRecognition optional fallback
        }
      } else {
        setStatusNotice(
          'تم التسجيل! قارن صوتك بالمقطع الأصلي ثم استخدم التقييم الذاتي بالأسفل (التعرّف الصوتي التلقائي متاح في Chrome/Edge).'
        );
      }
    } catch {
      stopAllStreams();
      setStatusNotice(
        'لم يتم منح إذن الميكروفون/الكاميرا أو لا يوجد جهاز متصل. يمكنك الاستماع للنطق الأصلي وتقييم نفسك يدوياً بالأسفل.'
      );
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    } else {
      stopAllStreams();
    }
    setRecording(false);
  };

  const selfAvgScore = Math.round((clarity + tones + fluency) / 3);
  const finalScoreToSave = autoScore !== null ? autoScore : selfAvgScore;

  const handleSaveScore = () => {
    recordSpeakingScore({
      lessonId,
      sentenceText: activePhrase.hanzi,
      score: finalScoreToSave,
      mode,
      transcript: transcript || 'تقييم ذاتي بالمقارنة الصوتية',
    });
    setSavedScoreMsg(`تم حفظ تقييمك (${finalScoreToSave}%) وإضافة نقاط الخبرة!`);
    onCompleteStage?.();
  };

  const targetScoreLabel = (score: number) => {
    if (score >= 85) return 'نطق ممتاز قريب جداً من الأصلي!';
    if (score >= 65) return 'جيد جداً — راجع النغمات وحاول مرة أخرى.';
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
            <p dir="ltr" className="font-zh text-3xl sm:text-4xl font-bold text-[#1C1917] text-right">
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

      {/* Mode Switcher: Audio vs Video Recording */}
      <div className="p-5 rounded-2xl bg-white border border-[#E7E0D5] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex p-1 rounded-xl bg-[#F3EDE3] border border-[#E7E0D5]">
            <button
              type="button"
              disabled={recording}
              onClick={() => {
                clearRecording();
                setMode('audio');
              }}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                mode === 'audio' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'
              }`}
            >
              <Mic className="h-4 w-4" />
              <span>تسجيل صوتي</span>
            </button>
            <button
              type="button"
              disabled={recording}
              onClick={() => {
                clearRecording();
                setMode('video');
              }}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                mode === 'video' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'
              }`}
            >
              <Video className="h-4 w-4" />
              <span>تسجيل فيديو</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {!recording ? (
              <button
                type="button"
                onClick={handleStartRecording}
                className="px-5 py-2.5 rounded-xl bg-[#1D7A63] text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-[#166250] cursor-pointer"
              >
                {mode === 'video' ? <Video className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                <span>ابدأ التسجيل</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStopRecording}
                className="px-5 py-2.5 rounded-xl bg-[#C83E2B] text-white text-sm font-bold inline-flex items-center gap-2 animate-pulse cursor-pointer"
              >
                <Square className="h-4 w-4 fill-current" />
                <span>إيقاف ({recordSeconds}ث)</span>
              </button>
            )}

            {mediaUrl && (
              <button
                type="button"
                onClick={clearRecording}
                className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E] hover:text-[#C83E2B] cursor-pointer"
                title="إعادة التسجيل"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Live Video Mirror Preview */}
        {mode === 'video' && recording && (
          <div className="rounded-2xl overflow-hidden bg-[#1C1917] max-w-sm mx-auto aspect-video">
            <video ref={previewVideoRef} muted playsInline className="w-full h-full object-cover scale-x-[-1]" />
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
            {mode === 'video' ? (
              <video src={mediaUrl} controls playsInline className="w-full max-w-sm mx-auto rounded-xl bg-black" />
            ) : (
              <audio src={mediaUrl} controls className="w-full" />
            )}
          </div>
        )}

        {statusNotice && (
          <p className="text-xs text-[#B45309] bg-[#FBF2E6] border border-[#D9822B]/25 px-3.5 py-2.5 rounded-xl leading-relaxed">
            {statusNotice}
          </p>
        )}

        {/* Automated Speech Recognition Score */}
        {autoScore !== null && (
          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] flex flex-wrap items-center justify-between gap-4">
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
        )}

        {/* Self-Evaluation Rubric (always available for tone/video review) */}
        <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#1C1917]">
              {autoScore !== null ? 'تعديل/تقييم إضافي بالمقارنة المباشرة:' : 'تقييم نطقك بعد المقارنة بالمقطع الأصلي:'}
            </span>
            <span className="text-sm font-bold text-[#C83E2B]">{finalScoreToSave}%</span>
          </div>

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
      </div>

      {/* Recent Speaking History for this lesson */}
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
