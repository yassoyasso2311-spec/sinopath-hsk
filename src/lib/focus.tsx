'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AlertTriangle, Eye, ShieldCheck, Sparkles, Timer, Volume2, X } from 'lucide-react';
import { HSK1_VOCAB } from '@/data/hsk1-vocab';
import { useLearning } from './store';
import { playDistractionAlert, playSuccessChime, speakChinese } from './audio';

export type PomodoroPresetId = '25-5' | '50-10' | '15-3';
export type DistractionPolicy = 'adaptive' | 'strict' | 'gentle';

export interface ActiveStudyContext {
  label: string;
  hskLevel: number;
  lessonId?: string;
}

const AUTOSTART_STORAGE_KEY = 'daosino_pomodoro_autostart';
const POLICY_STORAGE_KEY = 'daosino_distraction_policy';

export const POMODORO_PRESETS: Record<
  PomodoroPresetId,
  { label: string; focusMins: number; breakMins: number }
> = {
  '25-5': { label: '25 / 5 د', focusMins: 25, breakMins: 5 },
  '50-10': { label: '50 / 10 د', focusMins: 50, breakMins: 10 },
  '15-3': { label: '15 / 3 د', focusMins: 15, breakMins: 3 },
};

interface FocusContextValue {
  preset: PomodoroPresetId;
  phase: 'focus' | 'break';
  secondsLeft: number;
  totalPhaseSeconds: number;
  isRunning: boolean;
  antiDistractionEnabled: boolean;
  strictMode: boolean;
  distractionPolicy: DistractionPolicy;
  distractionsThisSession: number;
  lastAwaySeconds: number;
  isFullscreen: boolean;
  wakeLockActive: boolean;
  notificationsEnabled: boolean;
  activeContext: ActiveStudyContext | null;
  autoStartOnLesson: boolean;
  setPreset: (id: PomodoroPresetId) => void;
  toggleStartPause: () => void;
  resetTimer: () => void;
  finishAndLogSession: () => number;
  setAntiDistractionEnabled: (v: boolean) => void;
  setStrictMode: (v: boolean) => void;
  setDistractionPolicy: (p: DistractionPolicy) => void;
  setActiveContext: (ctx: ActiveStudyContext | null) => void;
  setAutoStartOnLesson: (v: boolean) => void;
  bindLessonContext: (ctx: ActiveStudyContext, allowAutoStart?: boolean) => void;
  startWarmupExercise: () => void;
  toggleFullscreen: () => Promise<void>;
  requestNotifications: () => Promise<void>;
}

const FocusContext = createContext<FocusContextValue | null>(null);

export function FocusProvider({ children }: { children: React.ReactNode }) {
  const { logStudySession } = useLearning();

  const [preset, setPresetState] = useState<PomodoroPresetId>('25-5');
  const [phase, setPhase] = useState<'focus' | 'break'>('focus');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [antiDistractionEnabled, setAntiDistractionEnabled] = useState(true);
  const [distractionPolicy, setDistractionPolicyState] = useState<DistractionPolicy>('adaptive');
  const [distractionsThisSession, setDistractionsThisSession] = useState(0);
  const [lastAwaySeconds, setLastAwaySeconds] = useState(0);
  const [showRecoveryOverlay, setShowRecoveryOverlay] = useState(false);
  const [overlayReason, setOverlayReason] = useState<'distraction' | 'manual'>('distraction');
  const [warmupSecondsLeft, setWarmupSecondsLeft] = useState(60);
  const [warmupCardIdx, setWarmupCardIdx] = useState(0);
  const [warmupRevealed, setWarmupRevealed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [activeContext, setActiveContextState] = useState<ActiveStudyContext | null>(null);
  const [autoStartOnLesson, setAutoStartOnLessonState] = useState(true);

  const awayStartRef = useRef<number | null>(null);
  const wakeLockRef = useRef<{ release?: () => Promise<void> } | null>(null);

  const activeContextRef = useRef<ActiveStudyContext | null>(null);
  const autoStartRef = useRef<boolean>(true);
  const isRunningRef = useRef<boolean>(false);
  const phaseRef = useRef<'focus' | 'break'>('focus');
  const secondsLeftRef = useRef<number>(25 * 60);
  const totalPhaseSeconds =
    (phase === 'focus' ? POMODORO_PRESETS[preset].focusMins : POMODORO_PRESETS[preset].breakMins) *
    60;
  const totalPhaseSecondsRef = useRef<number>(totalPhaseSeconds);

  useEffect(() => {
    activeContextRef.current = activeContext;
  }, [activeContext]);
  useEffect(() => {
    autoStartRef.current = autoStartOnLesson;
  }, [autoStartOnLesson]);
  useEffect(() => {
    isRunningRef.current = isRunning;
  }, [isRunning]);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    secondsLeftRef.current = secondsLeft;
  }, [secondsLeft]);
  useEffect(() => {
    totalPhaseSecondsRef.current = totalPhaseSeconds;
  }, [totalPhaseSeconds]);

  // Hydrate preferences from localStorage
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const storedAuto = window.localStorage.getItem(AUTOSTART_STORAGE_KEY);
        if (storedAuto === '0' || storedAuto === 'false') {
          setAutoStartOnLessonState(false);
          autoStartRef.current = false;
        }
        const storedPolicy = window.localStorage.getItem(POLICY_STORAGE_KEY);
        if (storedPolicy === 'adaptive' || storedPolicy === 'strict' || storedPolicy === 'gentle') {
          setDistractionPolicyState(storedPolicy);
        }
      } catch {
        // ignore storage errors
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const setDistractionPolicy = useCallback((p: DistractionPolicy) => {
    setDistractionPolicyState(p);
    try {
      window.localStorage.setItem(POLICY_STORAGE_KEY, p);
    } catch {
      // ignore storage errors
    }
  }, []);

  const setStrictMode = useCallback(
    (v: boolean) => {
      setDistractionPolicy(v ? 'strict' : 'adaptive');
    },
    [setDistractionPolicy]
  );

  const strictMode = distractionPolicy === 'strict';

  const setActiveContext = useCallback((ctx: ActiveStudyContext | null) => {
    activeContextRef.current = ctx;
    setActiveContextState(ctx);
  }, []);

  const setAutoStartOnLesson = useCallback((v: boolean) => {
    autoStartRef.current = v;
    setAutoStartOnLessonState(v);
    try {
      window.localStorage.setItem(AUTOSTART_STORAGE_KEY, v ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }, []);

  const bindLessonContext = useCallback((ctx: ActiveStudyContext, allowAutoStart = false) => {
    activeContextRef.current = ctx;
    setActiveContextState(ctx);
    if (
      allowAutoStart &&
      autoStartRef.current &&
      !isRunningRef.current &&
      phaseRef.current === 'focus' &&
      secondsLeftRef.current === totalPhaseSecondsRef.current
    ) {
      isRunningRef.current = true;
      setIsRunning(true);
    }
  }, []);

  const startWarmupExercise = useCallback(() => {
    setOverlayReason('manual');
    setWarmupSecondsLeft(60);
    setWarmupRevealed(false);
    setWarmupCardIdx((i) => (i + 1) % HSK1_VOCAB.length);
    setShowRecoveryOverlay(true);
  }, []);

  // Warm-up 60-second countdown tick when adaptive/manual overlay is visible
  useEffect(() => {
    if (!showRecoveryOverlay) return;
    if (overlayReason === 'distraction' && distractionPolicy === 'strict') return;
    const id = window.setInterval(() => {
      setWarmupSecondsLeft((prev) => {
        if (prev <= 1) {
          playSuccessChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [showRecoveryOverlay, overlayReason, distractionPolicy]);

  // Release Wake Lock cleanly
  const releaseWakeLock = useCallback(async () => {
    if (wakeLockRef.current?.release) {
      try {
        await wakeLockRef.current.release();
      } catch {
        // ignore
      }
      wakeLockRef.current = null;
    }
    setWakeLockActive(false);
  }, []);

  // Acquire Wake Lock when focus timer runs
  useEffect(() => {
    if (!isRunning || phase !== 'focus') {
      queueMicrotask(() => {
        releaseWakeLock();
      });
      return;
    }
    const nav = typeof navigator !== 'undefined' ? (navigator as unknown as {
      wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
    }) : null;
    if (!nav?.wakeLock) return;

    let cancelled = false;
    nav.wakeLock
      .request('screen')
      .then((sentinel) => {
        if (cancelled) {
          sentinel.release().catch(() => {});
          return;
        }
        wakeLockRef.current = sentinel;
        setWakeLockActive(true);
      })
      .catch(() => {
        setWakeLockActive(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isRunning, phase, releaseWakeLock]);

  // Countdown tick
  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          playSuccessChime();
          if (phase === 'focus') {
            const focusedMins = POMODORO_PRESETS[preset].focusMins;
            const ctx = activeContextRef.current;
            logStudySession({
              durationMinutes: focusedMins,
              sessionType: 'pomodoro',
              distractionsCount: distractionsThisSession,
              hskLevel: ctx?.hskLevel ?? 1,
              notes: ctx
                ? `${ctx.label} (${focusedMins} دقيقة)`
                : `جلسة بومودورو مكتملة (${focusedMins} دقيقة)`,
            });
            setPhase('break');
            setDistractionsThisSession(0);
            return POMODORO_PRESETS[preset].breakMins * 60;
          }
          setPhase('focus');
          setIsRunning(false);
          return POMODORO_PRESETS[preset].focusMins * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, phase, preset, distractionsThisSession, logStudySession]);

  // Anti-Distraction Shield: adaptive / strict / gentle
  useEffect(() => {
    const onFocusLeave = () => {
      if (!isRunning || phase !== 'focus' || !antiDistractionEnabled) return;
      if (awayStartRef.current !== null) return;
      awayStartRef.current = Date.now();
      setDistractionsThisSession((c) => c + 1);
      if (distractionPolicy !== 'gentle') {
        setIsRunning(false);
      }
      if (
        typeof Notification !== 'undefined' &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification('تنبيه تركيز — داو سينو DaoSino', {
            body: 'خرجت من جلسة مذاكرة الصينية! ارجع الآن لإكمال وقت التركيز.',
          });
        } catch {
          // ignore
        }
      }
    };

    const onFocusReturn = () => {
      if (awayStartRef.current === null) return;
      const elapsedSec = Math.max(1, Math.round((Date.now() - awayStartRef.current) / 1000));
      awayStartRef.current = null;
      setLastAwaySeconds(elapsedSec);
      if (distractionPolicy === 'gentle') {
        return;
      }
      playDistractionAlert();
      setOverlayReason('distraction');
      setWarmupSecondsLeft(60);
      setWarmupRevealed(false);
      setWarmupCardIdx((i) => (i + 1) % HSK1_VOCAB.length);
      setShowRecoveryOverlay(true);
    };

    const handleVisibility = () => {
      if (document.hidden) onFocusLeave();
      else onFocusReturn();
    };

    const handleBlur = () => {
      onFocusLeave();
    };

    const handleFocus = () => {
      onFocusReturn();
    };

    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isRunning && phase === 'focus' && antiDistractionEnabled) {
        e.preventDefault();
        e.returnValue = 'لديك جلسة مذاكرة نشطة! هل تريد الخروج؟';
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isRunning, phase, antiDistractionEnabled, distractionPolicy]);

  const setPreset = useCallback((id: PomodoroPresetId) => {
    setPresetState(id);
    setPhase('focus');
    setIsRunning(false);
    setSecondsLeft(POMODORO_PRESETS[id].focusMins * 60);
    setDistractionsThisSession(0);
    awayStartRef.current = null;
  }, []);

  const toggleStartPause = useCallback(() => {
    setIsRunning((prev) => !prev);
  }, []);

  const resetTimer = useCallback(() => {
    setIsRunning(false);
    awayStartRef.current = null;
    setDistractionsThisSession(0);
    setPhase('focus');
    setSecondsLeft(POMODORO_PRESETS[preset].focusMins * 60);
  }, [preset]);

  const finishAndLogSession = useCallback((): number => {
    const elapsedSeconds = Math.max(0, totalPhaseSeconds - secondsLeft);
    const elapsedMinutes = Math.round(elapsedSeconds / 60);
    setIsRunning(false);
    awayStartRef.current = null;
    if (phase === 'focus' && elapsedMinutes >= 1) {
      const ctx = activeContextRef.current;
      logStudySession({
        durationMinutes: elapsedMinutes,
        sessionType: 'pomodoro',
        distractionsCount: distractionsThisSession,
        hskLevel: ctx?.hskLevel ?? 1,
        notes: ctx
          ? `${ctx.label} (${elapsedMinutes} دقيقة)`
          : `جلسة تركيز محفوظة (${elapsedMinutes} دقيقة)`,
      });
    }
    setPhase('focus');
    setSecondsLeft(POMODORO_PRESETS[preset].focusMins * 60);
    setDistractionsThisSession(0);
    return elapsedMinutes;
  }, [totalPhaseSeconds, secondsLeft, phase, preset, distractionsThisSession, logStudySession]);

  const toggleFullscreen = useCallback(async () => {
    if (typeof document === 'undefined') return;
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be unsupported on some mobile browsers (e.g. iOS Safari)
    }
  }, []);

  const requestNotifications = useCallback(async () => {
    if (typeof Notification === 'undefined') return;
    try {
      const perm = await Notification.requestPermission();
      setNotificationsEnabled(perm === 'granted');
    } catch {
      setNotificationsEnabled(false);
    }
  }, []);

  const warmupCard = HSK1_VOCAB[warmupCardIdx % HSK1_VOCAB.length];
  const isAdaptiveView = overlayReason === 'manual' || distractionPolicy === 'adaptive';

  return (
    <FocusContext.Provider
      value={{
        preset,
        phase,
        secondsLeft,
        totalPhaseSeconds,
        isRunning,
        antiDistractionEnabled,
        strictMode,
        distractionPolicy,
        distractionsThisSession,
        lastAwaySeconds,
        isFullscreen,
        wakeLockActive,
        notificationsEnabled,
        activeContext,
        autoStartOnLesson,
        setPreset,
        toggleStartPause,
        resetTimer,
        finishAndLogSession,
        setAntiDistractionEnabled,
        setStrictMode,
        setDistractionPolicy,
        setActiveContext,
        setAutoStartOnLesson,
        bindLessonContext,
        startWarmupExercise,
        toggleFullscreen,
        requestNotifications,
      }}
    >
      {children}

      {/* Adaptive 60-Second Warm-Up Card / Strict Anti-Distraction Recovery Overlay */}
      {showRecoveryOverlay && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#1C1917]/65 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label={isAdaptiveView ? 'وضع استعداد 60 ثانية' : 'تنبيه منع التشتت'}
        >
          <div className="paper-card w-full max-w-md p-6 bg-white text-center space-y-4 animate-fade-in">
            {isAdaptiveView ? (
              <>
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E8F4F0] text-[#1D7A63]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{overlayReason === 'manual' ? 'استعداد 60 ثانية للتركيز' : 'استعادة التركيز بهدوء'}</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span dir="ltr" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FBF2E6] text-[#B45309] tabular-nums">
                      <Timer className="h-3.5 w-3.5" />
                      <span>{warmupSecondsLeft}s</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowRecoveryOverlay(false)}
                      className="h-7 w-7 rounded-lg bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E] hover:bg-[#F3EDE3] hover:text-[#1C1917] flex items-center justify-center cursor-pointer"
                      aria-label="إغلاق نافذة الاستعداد"
                      title="إغلاق"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-[#57534E] leading-relaxed">
                  {overlayReason === 'manual'
                    ? 'راجع هذه البطاقة السريعة لتهيئة ذهنك قبل بدء جلسة التركيز العميق.'
                    : `ابتعدت ${lastAwaySeconds} ثانية — لا بأس! بدلاً من العقوبة القاسية، راجع بطاقة واحدة لمدة 60 ثانية لاستعادة إيقاعك بهدوء.`}
                </p>

                {/* Single Warm-Up Flashcard */}
                <div className="p-5 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-3">
                  <div className="flex items-center justify-center gap-3">
                    <span className="font-zh text-5xl font-bold text-[#1C1917]">{warmupCard.hanzi}</span>
                    <button
                      type="button"
                      onClick={() => speakChinese(warmupCard.hanzi, { slow: true, fallbackTones: warmupCard.tones })}
                      className="h-10 w-10 rounded-xl bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center hover:bg-[#C83E2B] hover:text-white cursor-pointer"
                      aria-label="نطق البطاقة"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>

                  {!warmupRevealed ? (
                    <button
                      type="button"
                      onClick={() => setWarmupRevealed(true)}
                      className="px-4 py-2 rounded-xl bg-white border border-[#E7E0D5] text-xs font-bold text-[#1C1917] hover:border-[#C83E2B] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>اكشف المعنى والـ Pinyin</span>
                    </button>
                  ) : (
                    <div className="space-y-1 pt-1 animate-fade-in">
                      <p dir="ltr" className="text-base font-bold text-[#C83E2B]">{warmupCard.pinyin}</p>
                      <p className="text-lg font-bold text-[#1C1917]">{warmupCard.arabic}</p>
                      <p className="text-xs text-[#78716C]">{warmupCard.example.hanzi} — {warmupCard.example.arabic}</p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowRecoveryOverlay(false);
                      if (phase === 'focus') {
                        setIsRunning(true);
                      }
                    }}
                    className="flex-1 py-3 px-4 rounded-xl bg-[#1D7A63] text-white font-bold text-sm hover:bg-[#166250] inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>{overlayReason === 'manual' ? 'جاهز — ابدأ الجلسة' : 'استعدت تركيزي — استأنف'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setWarmupRevealed(false);
                      setWarmupCardIdx((i) => (i + 1) % HSK1_VOCAB.length);
                    }}
                    className="py-3 px-4 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E] font-semibold text-xs hover:bg-[#F3EDE3] cursor-pointer"
                  >
                    بطاقة أخرى
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="mx-auto h-14 w-14 rounded-2xl bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center">
                  <AlertTriangle className="h-8 w-8" />
                </div>
                <h2 className="text-xl font-bold text-[#1C1917]">تم رصد خروج من جلسة المذاكرة!</h2>
                <p className="text-sm text-[#57534E] leading-relaxed">
                  ابتعدت عن صفحة المذاكرة لمدة <strong>{lastAwaySeconds}</strong> ثانية. إجمالي مرات التشتت في هذه الجلسة:{' '}
                  <strong className="text-[#C83E2B]">{distractionsThisSession}</strong>. تم إيقاف المؤقت تلقائياً (الوضع الصارم) لحين عودتك للتركيز.
                </p>
                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowRecoveryOverlay(false);
                      if (phase === 'focus') {
                        setIsRunning(true);
                      }
                    }}
                    className="flex-1 py-3 px-4 rounded-xl bg-[#1D7A63] text-white font-bold text-sm hover:bg-[#166250] inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>أغلقت المشتّت — استأنف التركيز</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRecoveryOverlay(false)}
                    className="py-3 px-4 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E] font-semibold text-sm hover:bg-[#F3EDE3] cursor-pointer"
                  >
                    إبقاء الإيقاف
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </FocusContext.Provider>
  );
}

export function useFocus(): FocusContextValue {
  const ctx = useContext(FocusContext);
  if (!ctx) {
    throw new Error('useFocus must be used inside FocusProvider');
  }
  return ctx;
}
