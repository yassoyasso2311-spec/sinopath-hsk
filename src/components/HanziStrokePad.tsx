'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  PenTool,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import HanziWriter from 'hanzi-writer';

interface HanziCharacterJson {
  strokes: string[];
  medians: number[][][];
  radStrokes?: number[];
}

// Module-level cache so each character's stroke-order JSON is fetched at most once
const charDataCache = new Map<string, Promise<HanziCharacterJson>>();

function loadCharData(character: string): Promise<HanziCharacterJson> {
  const existing = charDataCache.get(character);
  if (existing) return existing;

  const promise = (async (): Promise<HanziCharacterJson> => {
    const localRes = await fetch(`/hanzi-data/${encodeURIComponent(character)}.json`);
    if (localRes.ok) {
      return (await localRes.json()) as HanziCharacterJson;
    }
    const cdnRes = await fetch(
      `https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/${encodeURIComponent(character)}.json`
    );
    if (!cdnRes.ok) throw new Error('Character stroke data unavailable');
    return (await cdnRes.json()) as HanziCharacterJson;
  })();

  charDataCache.set(character, promise);
  promise.catch(() => {
    charDataCache.delete(character);
  });
  return promise;
}

interface HanziStrokePadProps {
  char: string;
  size?: number;
  initialMode?: 'animate' | 'quiz';
  onQuizComplete?: (perfect: boolean, mistakes: number, accuracyPct?: number) => void;
  compact?: boolean;
}

export function HanziStrokePad({
  char,
  size = 240,
  initialMode = 'animate',
  onQuizComplete,
  compact = false,
}: HanziStrokePadProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const writerRef = useRef<HanziWriter | null>(null);
  const initialModeRef = useRef<'animate' | 'quiz'>(initialMode);
  const onQuizCompleteRef = useRef(onQuizComplete);
  const currentStrokeRef = useRef(0);
  const totalStrokesRef = useRef(0);

  const [mode, setMode] = useState<'animate' | 'quiz'>(initialMode);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [done, setDone] = useState(false);
  const [charData, setCharData] = useState<HanziCharacterJson | null>(null);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [currentStrokeNum, setCurrentStrokeNum] = useState(0);
  const [memoryMode, setMemoryMode] = useState(false);
  const memoryModeRef = useRef(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    memoryModeRef.current = memoryMode;
  }, [memoryMode]);

  useEffect(() => {
    onQuizCompleteRef.current = onQuizComplete;
  }, [onQuizComplete]);

  useEffect(() => {
    const syncTheme = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    queueMicrotask(syncTheme);
    window.addEventListener('daosino-theme-change', syncTheme);
    return () => window.removeEventListener('daosino-theme-change', syncTheme);
  }, []);

  const startQuiz = useCallback((writer: HanziWriter) => {
    setDone(false);
    setMistakes(0);
    setCurrentStrokeNum(0);
    currentStrokeRef.current = 0;
    writer.quiz({
      onMistake: () => {
        setMistakes((m) => m + 1);
      },
      onCorrectStroke: (data) => {
        const nextIdx = data.strokeNum + 1;
        currentStrokeRef.current = nextIdx;
        setCurrentStrokeNum(nextIdx);
      },
      onComplete: (summaryData) => {
        setDone(true);
        const totalMistakes = summaryData.totalMistakes;
        const strokesTotal = totalStrokesRef.current || currentStrokeRef.current || 1;
        const acc = Math.max(0, Math.round((strokesTotal / (strokesTotal + totalMistakes)) * 100));
        setMistakes(totalMistakes);
        onQuizCompleteRef.current?.(totalMistakes === 0, totalMistakes, acc);
      },
    });
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !char) return;
    let cancelled = false;
    el.innerHTML = '';

    queueMicrotask(() => {
      if (cancelled) return;
      setLoading(true);
      setError(null);
      setDone(false);
      setMistakes(0);
      setActiveStepIdx(0);
      setCurrentStrokeNum(0);
      currentStrokeRef.current = 0;
    });

    const startMode = initialModeRef.current;

    const writer = HanziWriter.create(el, char, {
      width: size,
      height: size,
      padding: 16,
      showOutline: !memoryModeRef.current,
      showCharacter: startMode === 'animate',
      strokeColor: isDark ? '#F5F0E8' : '#1C1917',
      radicalColor: isDark ? '#E85D4A' : '#C83E2B',
      outlineColor: isDark ? '#4A423A' : '#DDD4C6',
      drawingColor: isDark ? '#34D399' : '#1D7A63',
      drawingWidth: 16,
      highlightColor: isDark ? '#F59E0B' : '#D9822B',
      strokeAnimationSpeed: 1.05,
      delayBetweenStrokes: 220,
      showHintAfterMisses: 2,
      charDataLoader: async (character) => {
        const json = await loadCharData(character);
        if (!cancelled) {
          totalStrokesRef.current = json.strokes.length;
          setCharData(json);
        }
        return json;
      },
      onLoadCharDataSuccess: () => {
        if (cancelled) return;
        setLoading(false);
      },
      onLoadCharDataError: () => {
        if (cancelled) return;
        setLoading(false);
        setError('تعذّر تحميل بيانات حركات هذا الرمز.');
      },
    });

    writerRef.current = writer;

    if (startMode === 'quiz') {
      writer.hideCharacter();
      if (memoryModeRef.current) writer.hideOutline();
      startQuiz(writer);
    } else {
      writer.animateCharacter();
    }

    return () => {
      cancelled = true;
      writer.cancelQuiz();
      writerRef.current = null;
    };
  }, [char, size, isDark, startQuiz]);

  const totalStrokes = charData?.strokes.length ?? 0;
  const accuracyPct =
    totalStrokes > 0
      ? Math.max(0, Math.round((totalStrokes / (totalStrokes + mistakes)) * 100))
      : 100;

  const handleAnimate = () => {
    setMode('animate');
    setDone(false);
    setActiveStepIdx(0);
    const writer = writerRef.current;
    if (!writer) return;
    writer.cancelQuiz();
    writer.showOutline();
    writer.showCharacter();
    writer.animateCharacter();
  };

  const handleAnimateStep = (idx: number) => {
    if (totalStrokes === 0) return;
    const bounded = Math.max(0, Math.min(totalStrokes - 1, idx));
    setMode('animate');
    setDone(false);
    setActiveStepIdx(bounded);
    const writer = writerRef.current;
    if (!writer) return;
    writer.cancelQuiz();
    writer.showOutline();
    writer.hideCharacter();
    writer.animateStroke(bounded).catch(() => {});
  };

  const handleQuiz = () => {
    setMode('quiz');
    const writer = writerRef.current;
    if (!writer) return;
    writer.hideCharacter();
    if (memoryMode) writer.hideOutline();
    else writer.showOutline();
    startQuiz(writer);
  };

  const handleToggleMemoryMode = () => {
    setMemoryMode((prev) => {
      const next = !prev;
      const writer = writerRef.current;
      if (writer && mode === 'quiz') {
        if (next) writer.hideOutline();
        else writer.showOutline();
      }
      return next;
    });
  };

  const handleHint = () => {
    const idx = Math.max(0, Math.min(Math.max(0, totalStrokes - 1), currentStrokeRef.current));
    writerRef.current?.highlightStroke(idx).catch(() => {});
  };

  const accuracyLabel =
    accuracyPct === 100
      ? 'إتقان كامل!'
      : accuracyPct >= 80
      ? 'ممتاز جداً!'
      : accuracyPct >= 60
      ? 'جيد — استمر!'
      : 'حاول مرة أخرى';

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      {!compact && (
        <div className="inline-flex p-1 rounded-xl bg-[#F3EDE3] border border-[#E7E0D5]">
          <button
            type="button"
            onClick={handleAnimate}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all inline-flex items-center gap-1.5 cursor-pointer ${
              mode === 'animate' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            <Play className="h-3.5 w-3.5" />
            <span>دليل الحركات</span>
          </button>
          <button
            type="button"
            onClick={handleQuiz}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all inline-flex items-center gap-1.5 cursor-pointer ${
              mode === 'quiz' ? 'bg-[#C83E2B] text-white shadow-sm' : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            <PenTool className="h-3.5 w-3.5" />
            <span>تدرّب بالرسم</span>
          </button>
        </div>
      )}

      <div
        className="relative mizige-grid rounded-2xl overflow-hidden flex items-center justify-center touch-none select-none shadow-inner"
        style={{ width: size, height: size }}
      >
        <div ref={containerRef} style={{ width: size, height: size }} />

        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#FFFDF9]/85 text-sm text-[#78716C]">
            جارٍ تجهيز حركات {char}...
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#FFFDF9] p-4 text-center">
            <span className="font-zh text-6xl text-[#1C1917] mb-2">{char}</span>
            <p className="text-xs text-[#C83E2B]">{error}</p>
          </div>
        )}

        {done && (
          <div className="absolute bottom-2 inset-x-2 px-3 py-1.5 rounded-xl bg-[#1D7A63] text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              دقة الرسم: {accuracyPct}% — {accuracyLabel}
            </span>
          </div>
        )}
      </div>

      {/* Main Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={handleAnimate}
          className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F3EDE3] text-[#1C1917] hover:bg-[#E7E0D5] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>عرض كامل</span>
        </button>

        {compact && (
          <button
            type="button"
            onClick={handleQuiz}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#C83E2B] text-white hover:bg-[#A63020] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <PenTool className="h-3.5 w-3.5" />
            <span>اختبر كتابتك</span>
          </button>
        )}

        {!compact && totalStrokes > 0 && mode === 'animate' && (
          <>
            <button
              type="button"
              disabled={activeStepIdx <= 0}
              onClick={() => handleAnimateStep(activeStepIdx - 1)}
              className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E] hover:border-[#C83E2B] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRight className="h-3.5 w-3.5" />
              <span>السابقة</span>
            </button>
            <span className="px-2.5 py-1 rounded-lg bg-[#E8F4F0] text-[#1D7A63] text-xs font-bold">
              شرطة {activeStepIdx + 1} / {totalStrokes}
            </span>
            <button
              type="button"
              disabled={activeStepIdx >= totalStrokes - 1}
              onClick={() => handleAnimateStep(activeStepIdx + 1)}
              className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-[#1D7A63] text-white hover:bg-[#166250] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>الشرطة التالية</span>
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
          </>
        )}

        {mode === 'quiz' && (
          <>
            <button
              type="button"
              onClick={handleToggleMemoryMode}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                memoryMode
                  ? 'bg-[#1C1917] text-white border-[#1C1917]'
                  : 'bg-[#FAF7F2] text-[#57534E] border-[#E7E0D5] hover:border-[#C83E2B]'
              }`}
              title="إخفاء الخطوط الإرشادية لرسم الرمز من الذاكرة"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{memoryMode ? 'وضع الذاكرة: مفعّل ✓' : 'وضع الذاكرة (إخفاء الخطوط)'}</span>
            </button>
            <button
              type="button"
              onClick={handleHint}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#FBF2E6] text-[#B45309] border border-[#D9822B]/25 hover:bg-[#D9822B]/15 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>تلميح الشرطة</span>
            </button>
            {totalStrokes > 0 && (
              <span className="px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E7E0D5] text-xs text-[#57534E]">
                شرطة {Math.min(currentStrokeNum + 1, totalStrokes)}/{totalStrokes}
              </span>
            )}
            <span className="px-2.5 py-1 rounded-lg bg-[#E8F4F0] text-[#1D7A63] text-xs font-bold inline-flex items-center gap-1">
              <Sparkles className="h-3 w-3" />
              <span>الدقة: {accuracyPct}%</span>
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#FBECE9] text-[#C83E2B] text-xs font-semibold">
              أخطاء: {mistakes}
            </span>
          </>
        )}
      </div>

      {/* Step-by-Step Progressive Stroke Order Strip */}
      {!compact && charData && charData.strokes.length > 0 && (
        <div className="w-full pt-2 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#78716C] px-1">
            <span>خطوات رسم الرمز بالترتيب (اضغط أي خطوة لإعادتها)</span>
            <span>{charData.strokes.length} شرطات</span>
          </div>
          <div className="flex flex-wrap justify-center gap-1.5">
            {charData.strokes.slice(0, 16).map((_, stepIdx) => {
              const selected = mode === 'animate' && activeStepIdx === stepIdx;
              return (
                <button
                  key={`${char}-step-${stepIdx}`}
                  type="button"
                  onClick={() => handleAnimateStep(stepIdx)}
                  className={`relative h-11 w-11 rounded-xl border p-1 transition-all cursor-pointer ${
                    selected
                      ? 'bg-[#FBECE9] border-[#C83E2B] ring-1 ring-[#C83E2B]/30 scale-105'
                      : 'bg-[#FAF7F2] border-[#E7E0D5] hover:border-[#C83E2B]'
                  }`}
                  title={`عرض الشرطة رقم ${stepIdx + 1}`}
                >
                  <span className="absolute top-0.5 right-1 text-[9px] font-bold text-[#78716C] leading-none">
                    {stepIdx + 1}
                  </span>
                  <svg viewBox="0 0 1024 1024" className="w-full h-full">
                    <g transform="scale(1, -1) translate(0, -900)">
                      {charData.strokes.map((d, idx) => {
                        let fill = isDark ? 'rgba(245,240,232,0.14)' : 'rgba(28,25,23,0.12)';
                        if (idx < stepIdx) fill = isDark ? '#CFC7BC' : '#1C1917';
                        else if (idx === stepIdx) fill = '#C83E2B';
                        return <path key={idx} d={d} fill={fill} />;
                      })}
                    </g>
                  </svg>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
