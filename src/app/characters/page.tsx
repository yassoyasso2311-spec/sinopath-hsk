'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  Flame,
  Gamepad2,
  Layers,
  PenTool,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  CHARACTER_BY_CHAR,
  COMPOUND_EQUATIONS,
  HSK1_CHARACTERS,
  PICTOGRAPH_CHARACTERS,
  STROKE_ORDER_RULES_AR,
} from '@/data/characters';
import { speakChinese } from '@/lib/audio';
import { useLearning } from '@/lib/store';
import { HanziStrokePad } from '@/components/HanziStrokePad';
import { ChineasyArt } from '@/components/ChineasyArt';
import { getToneColor } from '@/components/ToneText';

function CharactersStudioInner() {
  const searchParams = useSearchParams();
  const initialCharParam = searchParams.get('char');
  const { data, hydrated, recordStrokePractice, addXp } = useLearning();

  const [tab, setTab] = useState<'stroke' | 'visual' | 'arcade'>('stroke');
  const [unitFilter, setUnitFilter] = useState<number>(0);
  const [selectedChar, setSelectedChar] = useState<string>(
    initialCharParam ? initialCharParam : '水'
  );
  const [showRules, setShowRules] = useState(false);

  // Writer Arcade game state
  const [gameActive, setGameActive] = useState(false);
  const [gameScore, setGameScore] = useState(0);
  const [gameLives, setGameLives] = useState(3);
  const [gameCombo, setGameCombo] = useState(0);
  const [fallingIdx, setFallingIdx] = useState(0);
  const [dropProgress, setDropProgress] = useState(0); // 0..100
  const [arcadeOptions, setArcadeOptions] = useState<typeof HSK1_CHARACTERS>([]);
  const [gameOver, setGameOver] = useState(false);

  const filteredChars = useMemo(() => {
    if (unitFilter === 0) return HSK1_CHARACTERS;
    return HSK1_CHARACTERS.filter((c) => c.unit === unitFilter);
  }, [unitFilter]);

  const activeMeta = CHARACTER_BY_CHAR[selectedChar] ?? {
    char: selectedChar,
    pinyin: '',
    tone: 5 as const,
    arabic: 'رمز صيني',
    radical: selectedChar,
    radicalNameAr: 'رمز أساسي',
    strokes: 0,
    components: [{ part: selectedChar, meaningAr: 'عنصر مستقل' }],
    mnemonicAr: 'تدرّب على رسم هذا الرمز باتباع اتجاه الحركات من الأعلى للأسفل ومن اليسار لليمين.',
    compoundIds: [],
    unit: 1,
  };

  const setupRound = (nextIdx: number) => {
    const len = PICTOGRAPH_CHARACTERS.length;
    const normalized = ((nextIdx % len) + len) % len;
    const indices = [
      normalized,
      (normalized + 3) % len,
      (normalized + 7) % len,
      (normalized + 11) % len,
    ];
    const rotated = indices
      .slice(normalized % 4)
      .concat(indices.slice(0, normalized % 4))
      .map((i) => PICTOGRAPH_CHARACTERS[i]);
    setFallingIdx(normalized);
    setArcadeOptions(rotated);
    setDropProgress(0);
  };

  const startArcade = () => {
    setGameScore(0);
    setGameLives(3);
    setGameCombo(0);
    setGameOver(false);
    setGameActive(true);
    setupRound((gameScore + data.profile.totalXp) % PICTOGRAPH_CHARACTERS.length);
  };

  useEffect(() => {
    if (!gameActive || gameOver) return;
    const timer = window.setInterval(() => {
      setDropProgress((prev) => {
        if (prev >= 100) {
          setGameLives((lives) => {
            const nextLives = lives - 1;
            if (nextLives <= 0) {
              setGameActive(false);
              setGameOver(true);
            } else {
              setupRound(fallingIdx + 1);
            }
            return nextLives;
          });
          setGameCombo(0);
          return 0;
        }
        return prev + 2.2;
      });
    }, 150);
    return () => window.clearInterval(timer);
  }, [gameActive, gameOver, fallingIdx]);

  const activeFallingChar = PICTOGRAPH_CHARACTERS[fallingIdx % PICTOGRAPH_CHARACTERS.length];

  const handleArcadePick = (pickedChar: string) => {
    if (!gameActive || gameOver) return;
    if (pickedChar === activeFallingChar.char) {
      speakChinese(activeFallingChar.char);
      const pts = 10 + gameCombo * 2;
      setGameScore((s) => s + pts);
      setGameCombo((c) => c + 1);
      addXp(2);
      setupRound(fallingIdx + 1 + (gameCombo % 3));
    } else {
      setGameCombo(0);
      setGameLives((lives) => {
        const nextLives = lives - 1;
        if (nextLives <= 0) {
          setGameActive(false);
          setGameOver(true);
        }
        return nextLives;
      });
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#1D7A63]">
            مقتبس من Chineasy + Skritter + zzHanzi + Writer + ترتيب الحركات الصينية
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1">استوديو الرموز والكتابة</h1>
          <p className="text-sm text-[#57534E] mt-1">
            شاهد ترتيب الحركات، ارسم بيدك مع تصحيح فوري، واكتشف قصص الرموز المصوّرة وجذورها.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#F3EDE3] border border-[#E7E0D5] self-start flex-wrap">
          <button
            type="button"
            onClick={() => setTab('stroke')}
            className={`px-3.5 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
              tab === 'stroke' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'
            }`}
          >
            <PenTool className="h-4 w-4" />
            <span>الكتابة والحركات</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('visual')}
            className={`px-3.5 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
              tab === 'visual' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>الذاكرة البصرية</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('arcade')}
            className={`px-3.5 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
              tab === 'arcade' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'
            }`}
          >
            <Gamepad2 className="h-4 w-4" />
            <span>تحدي الكاتب</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Skritter + Stroke Order + zzHanzi Radical Breakdown */}
      {tab === 'stroke' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Interactive Stroke Canvas Card */}
          <div className="lg:col-span-7 paper-card p-6 bg-white space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-[#E7E0D5] pb-4">
              <div>
                <div className="flex items-center gap-3">
                  <span
                    className="font-zh text-5xl font-bold leading-none"
                    style={{ color: getToneColor(activeMeta.tone) }}
                  >
                    {activeMeta.char}
                  </span>
                  <div>
                    <p dir="ltr" className="text-lg font-bold text-right" style={{ color: getToneColor(activeMeta.tone) }}>
                      {activeMeta.pinyin || 'هانزي'}
                    </p>
                    <p className="text-base font-bold text-[#1C1917]">{activeMeta.arabic}</p>
                    <p className="text-xs text-[#78716C]">
                      {activeMeta.radicalNameAr} ({activeMeta.radical}) · {activeMeta.strokes || '—'} حركات
                    </p>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => speakChinese(activeMeta.char, { slow: true, fallbackTones: [activeMeta.tone] })}
                className="h-11 w-11 rounded-xl bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center hover:bg-[#C83E2B] hover:text-white transition-colors cursor-pointer shrink-0"
                aria-label="نطق الرمز"
              >
                <Volume2 className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-col items-center py-2">
              <HanziStrokePad
                char={activeMeta.char}
                size={250}
                onQuizComplete={(perfect) => recordStrokePractice(activeMeta.char, perfect)}
              />
            </div>

            {/* zzHanzi Component Decomposition Tree */}
            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-3">
              <h2 className="text-sm font-bold text-[#1C1917]">تفكيك الرمز إلى مكوناته (zzHanzi)</h2>
              <div className="flex flex-wrap items-center gap-2">
                {activeMeta.components.map((comp, i) => (
                  <React.Fragment key={`${comp.part}-${i}`}>
                    <div className="px-3 py-2 rounded-xl bg-white border border-[#E7E0D5] flex items-center gap-2">
                      <span className="font-zh text-2xl font-bold text-[#C83E2B]">{comp.part}</span>
                      <span className="text-xs text-[#57534E]">{comp.meaningAr}</span>
                    </div>
                    {i < activeMeta.components.length - 1 && (
                      <span className="text-sm font-bold text-[#78716C]">+</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
              <p className="text-sm text-[#1C1917]/90 leading-relaxed">{activeMeta.mnemonicAr}</p>
            </div>

            {/* Collapsible 7 Golden Stroke Rules */}
            <div className="rounded-2xl border border-[#E7E0D5] overflow-hidden">
              <button
                type="button"
                onClick={() => setShowRules((v) => !v)}
                className="w-full px-4 py-3 bg-[#F3EDE3]/60 flex items-center justify-between text-sm font-bold text-[#1C1917] cursor-pointer"
              >
                <span>قواعد ترتيب الحركات الصينية السبع الذهبية</span>
                <span className="text-xs text-[#C83E2B]">{showRules ? 'إخفاء' : 'عرض القواعد'}</span>
              </button>
              {showRules && (
                <div className="p-4 bg-white grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {STROKE_ORDER_RULES_AR.map((rule) => (
                    <div key={rule.num} className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5]">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-bold text-[#C83E2B]">{rule.num}. {rule.title}</span>
                        <span dir="ltr" className="font-zh text-xs font-semibold text-[#57534E]">{rule.example}</span>
                      </div>
                      <p className="text-xs text-[#57534E] leading-relaxed">{rule.desc}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Character Selector Panel */}
          <div className="lg:col-span-5 paper-card p-5 bg-white space-y-4 h-fit">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#1C1917]">مكتبة الرموز ({filteredChars.length})</h2>
              <span className="text-xs text-[#1D7A63] font-semibold" suppressHydrationWarning>
                متقَن: {hydrated ? Object.keys(data.characterMastery).length : 0}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[0, 1, 2, 3, 4, 5, 6].map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUnitFilter(u)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                    unitFilter === u
                      ? 'bg-[#1C1917] text-white'
                      : 'bg-[#FAF7F2] text-[#57534E] border border-[#E7E0D5]'
                  }`}
                >
                  {u === 0 ? 'الكل' : `وحدة ${u}`}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-5 gap-2 max-h-[520px] overflow-y-auto pl-1">
              {filteredChars.map((item) => {
                const active = selectedChar === item.char;
                const mastered = hydrated && Boolean(data.characterMastery[item.char]);
                return (
                  <button
                    key={item.char}
                    type="button"
                    onClick={() => setSelectedChar(item.char)}
                    className={`relative p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                      active
                        ? 'bg-[#FBECE9] border-[#C83E2B] ring-2 ring-[#C83E2B]/15'
                        : mastered
                        ? 'bg-[#E8F4F0]/60 border-[#1D7A63]/30'
                        : 'bg-[#FAF7F2] border-[#E7E0D5] hover:border-[#D6CBB9]'
                    }`}
                  >
                    {mastered && (
                      <CheckCircle2 className="h-3 w-3 text-[#1D7A63] absolute top-1 left-1" />
                    )}
                    <span className="font-zh text-2xl font-bold block text-[#1C1917]">{item.char}</span>
                    <span className="text-[10px] text-[#78716C] block truncate">{item.arabic.split('/')[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Chineasy Visual Pictographs Gallery */}
      {tab === 'visual' && (
        <div className="space-y-6">
          {/* Compound Equations */}
          <div className="paper-card p-5 sm:p-6 bg-white space-y-4">
            <h2 className="text-lg font-bold text-[#1C1917]">معادلات تركيب الرموز الذكية (Chineasy)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {COMPOUND_EQUATIONS.map((eq) => (
                <button
                  key={eq.result}
                  type="button"
                  onClick={() => {
                    setSelectedChar(eq.result);
                    setTab('stroke');
                  }}
                  className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] hover:border-[#C83E2B] transition-colors cursor-pointer text-center"
                >
                  <div dir="ltr" className="flex items-center justify-center gap-1.5 font-zh text-2xl font-bold">
                    <span className="text-[#57534E]">{eq.left}</span>
                    <span className="text-sm text-[#78716C]">+</span>
                    <span className="text-[#57534E]">{eq.right}</span>
                    <span className="text-sm text-[#78716C]">=</span>
                    <span className="text-[#C83E2B] text-3xl">{eq.result}</span>
                  </div>
                  <p className="text-[11px] text-[#78716C] mt-1.5">
                    {eq.leftAr} + {eq.rightAr}
                  </p>
                  <p className="text-xs font-bold text-[#1C1917] mt-0.5">
                    {eq.resultAr} <span dir="ltr" className="text-[#1D7A63]">({eq.pinyin})</span>
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* 24 Pictographs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PICTOGRAPH_CHARACTERS.map((item) => (
              <div key={item.char} className="paper-card paper-card-hover p-5 bg-white flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="h-24 w-24 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] flex items-center justify-center shrink-0">
                    <ChineasyArt charKey={item.pictographKey ?? item.char} size={86} />
                  </div>
                  <div className="flex-1 text-right">
                    <span className="font-zh text-4xl font-bold" style={{ color: getToneColor(item.tone) }}>
                      {item.char}
                    </span>
                    <p dir="ltr" className="text-sm font-bold text-right" style={{ color: getToneColor(item.tone) }}>
                      {item.pinyin}
                    </p>
                    <p className="text-base font-bold text-[#1C1917] mt-0.5">{item.arabic}</p>
                    <p className="text-[11px] text-[#78716C]">{item.strokes} حركات</p>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">{item.mnemonicAr}</p>
                <div className="flex items-center gap-2 mt-auto pt-2 border-t border-[#E7E0D5]">
                  <button
                    type="button"
                    onClick={() => speakChinese(item.char, { slow: true, fallbackTones: [item.tone] })}
                    className="px-3 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#E7E0D5] text-xs font-semibold text-[#57534E] hover:text-[#C83E2B] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>نطق</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedChar(item.char);
                      setTab('stroke');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#FBECE9] text-[#C83E2B] text-xs font-semibold hover:bg-[#C83E2B] hover:text-white transition-colors inline-flex items-center gap-1 cursor-pointer mr-auto"
                  >
                    <PenTool className="h-3.5 w-3.5" />
                    <span>تدرّب على كتابته</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Writer Falling-Character Arcade */}
      {tab === 'arcade' && (
        <div className="max-w-2xl mx-auto paper-card p-6 bg-white space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#1C1917]">تحدي الكاتب السريع (Writer Arcade)</h2>
              <p className="text-xs text-[#78716C]">اختر المعنى الصحيح للفانوس الهابط قبل وصوله للأسفل!</p>
            </div>
            <div className="flex items-center gap-3 text-sm font-bold">
              <span className="inline-flex items-center gap-1 text-[#1D7A63]">
                <Sparkles className="h-4 w-4" />
                {gameScore}
              </span>
              <span className="inline-flex items-center gap-1 text-[#D9822B]">
                <Flame className="h-4 w-4" />x{gameCombo}
              </span>
              <span className="text-[#C83E2B]">{'♥'.repeat(Math.max(0, gameLives))}</span>
            </div>
          </div>

          {!gameActive ? (
            <div className="py-12 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] text-center space-y-4">
              {gameOver ? (
                <>
                  <p className="text-sm font-semibold text-[#C83E2B]">انتهت الجولة!</p>
                  <p className="text-3xl font-bold text-[#1C1917]">نتيجتك: {gameScore} نقطة</p>
                </>
              ) : (
                <>
                  <span className="font-zh text-6xl font-bold text-[#C83E2B] block">写</span>
                  <p className="text-sm text-[#57534E]">تدرّب على سرعة التعرّف على رموز HSK 1 الأساسية.</p>
                </>
              )}
              <button
                type="button"
                onClick={startArcade}
                className="px-6 py-3 rounded-xl bg-[#C83E2B] text-white font-bold text-sm hover:bg-[#A63020] inline-flex items-center gap-2 seal-shadow cursor-pointer"
              >
                {gameOver ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
                <span>{gameOver ? 'العب مجدداً' : 'ابدأ التحدي'}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Arena */}
              <div className="relative h-64 rounded-2xl bg-[#FAF7F2] border-2 border-[#E7E0D5] overflow-hidden">
                <div
                  className="absolute left-1/2 -translate-x-1/2 transition-all duration-150 ease-linear"
                  style={{ top: `${Math.min(72, dropProgress * 0.72)}%` }}
                >
                  <div className="h-20 w-20 rounded-2xl bg-[#C83E2B] text-white flex flex-col items-center justify-center seal-shadow">
                    <span className="font-zh text-4xl font-bold leading-none">{activeFallingChar.char}</span>
                    <span dir="ltr" className="text-[10px] opacity-85 mt-0.5">{activeFallingChar.pinyin}</span>
                  </div>
                </div>
                <div className="absolute bottom-0 inset-x-0 h-1.5 bg-[#C83E2B]/25" />
              </div>

              {/* Quick Answer Buttons */}
              <div className="grid grid-cols-2 gap-3">
                {arcadeOptions.map((opt) => (
                  <button
                    key={opt.char}
                    type="button"
                    onClick={() => handleArcadePick(opt.char)}
                    className="py-3.5 px-4 rounded-xl bg-white border-2 border-[#E7E0D5] text-sm font-bold text-[#1C1917] hover:border-[#C83E2B] hover:bg-[#FBECE9]/40 transition-all cursor-pointer"
                  >
                    {opt.arabic}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function CharactersPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-[#78716C]">جارٍ تحميل استوديو الرموز...</div>}>
      <CharactersStudioInner />
    </Suspense>
  );
}
