'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, HelpCircle, PenTool, Play, RotateCcw, Sparkles } from 'lucide-react';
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
  onQuizComplete?: (perfect: boolean, mistakes: number) => void;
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

  const [mode, setMode] = useState<'animate' | 'quiz'>(initialMode);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    onQuizCompleteRef.current = onQuizComplete;
  }, [onQuizComplete]);

  const startQuiz = useCallback((writer: HanziWriter) => {
    setDone(false);
    setMistakes(0);
    writer.quiz({
      onMistake: () => {
        setMistakes((m) => m + 1);
      },
      onComplete: (summaryData) => {
        setDone(true);
        const totalMistakes = summaryData.totalMistakes;
        setMistakes(totalMistakes);
        onQuizCompleteRef.current?.(totalMistakes === 0, totalMistakes);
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
    });

    const startMode = initialModeRef.current;

    const writer = HanziWriter.create(el, char, {
      width: size,
      height: size,
      padding: 16,
      showOutline: true,
      showCharacter: startMode === 'animate',
      strokeColor: '#1C1917',
      radicalColor: '#C83E2B',
      outlineColor: '#DDD4C6',
      drawingColor: '#1D7A63',
      drawingWidth: 16,
      highlightColor: '#D9822B',
      strokeAnimationSpeed: 1.05,
      delayBetweenStrokes: 220,
      showHintAfterMisses: 2,
      charDataLoader: async (character) => loadCharData(character),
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
      startQuiz(writer);
    } else {
      writer.animateCharacter();
    }

    return () => {
      cancelled = true;
      writer.cancelQuiz();
      writerRef.current = null;
    };
  }, [char, size, startQuiz]);

  const handleAnimate = () => {
    setMode('animate');
    setDone(false);
    const writer = writerRef.current;
    if (!writer) return;
    writer.cancelQuiz();
    writer.showCharacter();
    writer.animateCharacter();
  };

  const handleQuiz = () => {
    setMode('quiz');
    const writer = writerRef.current;
    if (!writer) return;
    writer.hideCharacter();
    startQuiz(writer);
  };

  const handleHint = () => {
    writerRef.current?.highlightStroke(0).catch(() => {});
  };

  return (
    <div className="flex flex-col items-center gap-3">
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
            <span>ترتيب الحركات</span>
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
            <CheckCircle2 className="h-4 w-4" />
            <span>{mistakes === 0 ? 'ممتاز بدون أي خطأ!' : `أحسنت! (${mistakes} أخطاء)`}</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={handleAnimate}
          className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F3EDE3] text-[#1C1917] hover:bg-[#E7E0D5] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>إعادة العرض</span>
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

        {mode === 'quiz' && (
          <>
            <button
              type="button"
              onClick={handleHint}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#FBF2E6] text-[#B45309] border border-[#D9822B]/25 hover:bg-[#D9822B]/15 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>تلميح</span>
            </button>
            <span className="px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E7E0D5] text-xs text-[#57534E] inline-flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-[#D9822B]" />
              <span>أخطاء: {mistakes}</span>
            </span>
          </>
        )}
      </div>
    </div>
  );
}
