'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  ExternalLink,
  Flame,
  Gamepad2,
  GitBranch,
  Layers,
  PenTool,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import {
  CHARACTER_BY_CHAR,
  COMPOUND_EQUATIONS,
  HSK1_CHARACTERS,
  PICTOGRAPH_CHARACTERS,
  STROKE_ORDER_RULES_AR,
} from '@/data/characters';
import { ALAA_CHANNEL_URL, ALAA_CHAR_VIDEOS } from '@/data/lessons-enrichment';
import { speakChinese } from '@/lib/audio';
import { useLearning } from '@/lib/store';
import { useFocus } from '@/lib/focus';
import { HanziStrokePad } from '@/components/HanziStrokePad';
import { ChineasyArt } from '@/components/ChineasyArt';
import { CharacterFamilyTree } from '@/components/CharacterFamilyTree';
import { getToneColor } from '@/components/ToneText';

function CharactersStudioInner() {
  const searchParams = useSearchParams();
  const initialCharParam = searchParams.get('char');
  const { data, hydrated, recordStrokePractice, addXp } = useLearning();
  const { bindLessonContext } = useFocus();

  useEffect(() => {
    queueMicrotask(() => {
      bindLessonContext({ label: 'استوديو الرموز والكتابة', hskLevel: 1 }, false);
    });
  }, [bindLessonContext]);

  const [tab, setTab] = useState<'stroke' | 'families' | 'visual' | 'arcade'>('stroke');
  const [unitFilter, setUnitFilter] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [writingOnly, setWritingOnly] = useState(false);
  const [selectedChar, setSelectedChar] = useState<string>(
    initialCharParam ? initialCharParam : '水'
  );
  const [showRules, setShowRules] = useState(false);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  // Writer Arcade game state
  const [gameActive, setGameActive] = useState(false);
  const [gameScore, setGameScore] = useState(0);
  const [gameLives, setGameLives] = useState(3);
  const [gameCombo, setGameCombo] = useState(0);
  const [fallingIdx, setFallingIdx] = useState(0);
  const [dropProgress, setDropProgress] = useState(0);
  const [arcadeOptions, setArcadeOptions] = useState<typeof HSK1_CHARACTERS>([]);
  const [gameOver, setGameOver] = useState(false);

  const filteredChars = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return HSK1_CHARACTERS.filter((c) => {
      if (unitFilter !== 0 && c.unit !== unitFilter) return false;
      if (writingOnly && !c.writingRequired) return false;
      if (!q) return true;
      return (
        c.char.includes(q) ||
        c.pinyin.toLowerCase().includes(q) ||
        c.arabic.toLowerCase().includes(q) ||
        c.radical.includes(q)
      );
    });
  }, [unitFilter, searchQuery, writingOnly]);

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
    writingRequired: false,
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

  const writingTotal = useMemo(
    () => HSK1_CHARACTERS.filter((c) => c.writingRequired).length,
    []
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#1D7A63]">
            جميع رموز HSK 1 الرسمية ({HSK1_CHARACTERS.length} رمزًا · معيار GF0025-2021)
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1">استوديو الرموز والكتابة</h1>
          <p className="text-sm text-[#57534E] mt-1">
            شاهد ترتيب الحركات، ارسم بيدك مع تصحيح فوري، وابحث في كامل رموز المستوى الأول.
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
            onClick={() => setTab('families')}
            className={`px-3.5 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
              tab === 'families' ? 'bg-white text-[#C83E2B] shadow-sm' : 'text-[#57534E]'
            }`}
          >
            <GitBranch className="h-4 w-4" />
            <span>شجرة العائلات</span>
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

      {/* Tab: Character Family Trees & Lookalikes */}
      {tab === 'families' && (
        <CharacterFamilyTree
          activeChar={selectedChar}
          onSelectChar={(ch) => {
            setSelectedChar(ch);
            setTab('stroke');
          }}
        />
      )}

      {/* Tab 1: Stroke Order Canvas + Complete 300-Char Selector */}
      {tab === 'stroke' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 paper-card p-6 bg-white space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-[#E7E0D5] pb-4">
              <div className="flex items-center gap-3">
                <span
                  className="font-zh text-5xl font-bold leading-none"
                  style={{ color: getToneColor(activeMeta.tone) }}
                >
                  {activeMeta.char}
                </span>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p dir="ltr" className="text-lg font-bold text-right" style={{ color: getToneColor(activeMeta.tone) }}>
                      {activeMeta.pinyin || 'هانزي'}
                    </p>
                    {activeMeta.writingRequired && (
                      <span className="px-2 py-0.5 rounded bg-[#E8F4F0] text-[#1D7A63] text-[10px] font-bold">
                        مطلوب للكتابة في الاختبار
                      </span>
                    )}
                  </div>
                  <p className="text-base font-bold text-[#1C1917]">{activeMeta.arabic}</p>
                  <p className="text-xs text-[#78716C]">
                    {activeMeta.radicalNameAr} ({activeMeta.radical}) · {activeMeta.strokes || '—'} حركات
                  </p>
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

              {/* Same-Radical Sibling Family Strip */}
              {(() => {
                const siblings = HSK1_CHARACTERS.filter(
                  (c) => c.radical === activeMeta.radical && c.char !== activeMeta.char
                ).slice(0, 6);
                if (siblings.length === 0) return null;
                return (
                  <div className="pt-2.5 border-t border-[#E7E0D5] space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-[#57534E]">
                        أقارب الرمز في نفس العائلة (الجذر <span className="font-zh text-[#C83E2B]">{activeMeta.radical}</span>):
                      </span>
                      <button
                        type="button"
                        onClick={() => setTab('families')}
                        className="text-[#1D7A63] hover:underline cursor-pointer"
                      >
                        فتح شجرة العائلات ←
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {siblings.map((sib) => (
                        <button
                          key={sib.char}
                          type="button"
                          onClick={() => setSelectedChar(sib.char)}
                          className="px-2.5 py-1.5 rounded-xl bg-white border border-[#E7E0D5] hover:border-[#C83E2B] inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
                        >
                          <span className="font-zh text-base font-bold" style={{ color: getToneColor(sib.tone) }}>
                            {sib.char}
                          </span>
                          <span className="text-[#57534E]">{sib.arabic.split('/')[0].trim()}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>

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

          <div className="lg:col-span-5 paper-card p-5 bg-white space-y-3.5 h-fit">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#1C1917]">مكتبة الرموز ({filteredChars.length})</h2>
              <span className="text-xs text-[#1D7A63] font-semibold" suppressHydrationWarning>
                متقَن: {hydrated ? Object.keys(data.characterMastery).length : 0} / {HSK1_CHARACTERS.length}
              </span>
            </div>

            <div className="relative">
              <Search className="h-4 w-4 text-[#78716C] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث بالرمز أو Pinyin أو المعنى العربي..."
                className="w-full pr-9 pl-8 py-2 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-xs focus:outline-none focus:border-[#C83E2B]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#78716C] cursor-pointer"
                  aria-label="مسح البحث"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUnitFilter(u)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                    unitFilter === u
                      ? 'bg-[#1C1917] text-white'
                      : 'bg-[#FAF7F2] text-[#57534E] border border-[#E7E0D5]'
                  }`}
                >
                  {u === 0 ? 'الكل' : `و${u}`}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setWritingOnly((v) => !v)}
              className={`w-full py-1.5 px-3 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                writingOnly
                  ? 'bg-[#1D7A63] text-white border-[#1D7A63]'
                  : 'bg-[#FAF7F2] text-[#1D7A63] border-[#1D7A63]/30 hover:bg-[#E8F4F0]'
              }`}
            >
              {writingOnly ? `✓ عرض المطلوب للكتابة فقط (${writingTotal})` : `تصفية: المطلوب للكتابة في الاختبار (${writingTotal})`}
            </button>

            <div className="grid grid-cols-5 gap-2 max-h-[500px] overflow-y-auto pl-1">
              {filteredChars.map((item) => {
                const active = selectedChar === item.char;
                const mastered = hydrated && Boolean(data.characterMastery[item.char]);
                return (
                  <button
                    key={item.char}
                    type="button"
                    onClick={() => setSelectedChar(item.char)}
                    className={`relative p-2 rounded-xl border text-center transition-all cursor-pointer ${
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
                    {!mastered && item.writingRequired && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#1D7A63] absolute top-1.5 left-1.5" />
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

      {/* Tab 2: Chineasy Visual Pictographs */}
      {tab === 'visual' && (
        <div className="space-y-6">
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

      {/* Tab 3: Writer Arcade */}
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

      {/* Alaa Hussein Character Writing Video Lessons */}
      <div className="paper-card p-5 sm:p-6 bg-white space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#1C1917]">
              دروس كتابة الرموز الصينية بالفيديو — أ. آلاء حسين (هنذاكر صيني)
            </h2>
            <p className="text-xs text-[#78716C] mt-0.5">
              اضغط على أي رمز لمشاهدة شرح أصله وطريقة كتابته بالعربية.
            </p>
          </div>
          <a
            href={ALAA_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-bold text-[#1D7A63] inline-flex items-center gap-1 hover:underline"
          >
            <span>قناة هنذاكر صيني</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {activeVideoId && ALAA_CHAR_VIDEOS.some((v) => v.youtubeId === activeVideoId) && (
          <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black border border-[#E7E0D5]">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${activeVideoId}?rel=0&hl=ar&autoplay=1`}
              title="كورس كتابة الرموز الصينية — هنذاكر صيني"
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {ALAA_CHAR_VIDEOS.map((vid) => {
            const isActive = activeVideoId === vid.youtubeId;
            return (
              <button
                key={vid.youtubeId}
                type="button"
                onClick={() => {
                  setActiveVideoId(vid.youtubeId);
                  setSelectedChar(vid.char);
                }}
                className={`p-3.5 rounded-2xl border text-right transition-all cursor-pointer space-y-1.5 ${
                  isActive
                    ? 'bg-[#FBECE9] border-[#C83E2B]'
                    : 'bg-[#FAF7F2] border-[#E7E0D5] hover:border-[#C83E2B]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-zh text-2xl font-bold text-[#C83E2B]">{vid.char}</span>
                  <span className="text-[11px] font-bold text-[#78716C] inline-flex items-center gap-1">
                    {vid.durationAr}
                    <Play className="h-3.5 w-3.5 text-[#C83E2B]" />
                  </span>
                </div>
                <p className="text-xs font-bold text-[#1C1917] leading-snug">{vid.titleAr}</p>
              </button>
            );
          })}
        </div>
      </div>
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
