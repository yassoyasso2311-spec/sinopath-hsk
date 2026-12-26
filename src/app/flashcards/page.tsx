'use client';

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Gamepad2,
  Layers,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import { HSK1_VOCAB, MEASURE_WORD_EXERCISES, VOCAB_BY_ID } from '@/data/hsk1-vocab';
import { formatNextIntervalAr, isCardDue, type SrsRating } from '@/lib/srs';
import { playErrorBump, playSuccessChime, speakChinese } from '@/lib/audio';
import { useLearning } from '@/lib/store';
import { ToneText } from '@/components/ToneText';

export default function FlashcardsPage() {
  const { data, hydrated, reviewSrsWord, createCustomDeck, deleteCustomDeck, addXp } = useLearning();
  const [tab, setTab] = useState<'srs' | 'games' | 'decks'>('srs');
  const [deckMode, setDeckMode] = useState<'due' | 'saved' | 'all' | string>('due');
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Matching Game State (LuvLingua)
  const [matchSeed, setMatchSeed] = useState(0);
  const [pickedZh, setPickedZh] = useState<string | null>(null);
  const [pickedAr, setPickedAr] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);

  // Measure Word Quiz (trainchinese)
  const [mwIdx, setMwIdx] = useState(0);
  const [mwPicked, setMwPicked] = useState<string | null>(null);

  // Custom deck creation
  const [newDeckTitle, setNewDeckTitle] = useState('');
  const [newDeckDesc, setNewDeckDesc] = useState('');
  const [selectedWordIds, setSelectedWordIds] = useState<string[]>(['w-nihao', 'w-shui-water', 'w-cha']);

  const [nowMs, setNowMs] = useState<number>(0);

  React.useEffect(() => {
    const id = window.setTimeout(() => setNowMs(Date.now()), 0);
    return () => window.clearTimeout(id);
  }, []);

  const activeDeckWords = useMemo(() => {
    if (deckMode === 'saved') {
      const words = data.savedWords.map((id) => VOCAB_BY_ID[id]).filter(Boolean);
      return words.length > 0 ? words : HSK1_VOCAB.slice(0, 12);
    }
    if (deckMode === 'all') return HSK1_VOCAB;
    if (deckMode === 'due') {
      if (nowMs === 0) return HSK1_VOCAB.slice(0, 15);
      const due = HSK1_VOCAB.filter((w) => isCardDue(data.srsCards[w.id], nowMs));
      return due.length > 0 ? due : HSK1_VOCAB.slice(0, 15);
    }
    const custom = data.customDecks.find((d) => d.id === deckMode);
    if (custom) {
      return custom.wordIds.map((id) => VOCAB_BY_ID[id]).filter(Boolean);
    }
    return HSK1_VOCAB.slice(0, 15);
  }, [deckMode, data.savedWords, data.srsCards, data.customDecks, nowMs]);

  const currentCard = activeDeckWords[cardIdx % Math.max(1, activeDeckWords.length)];

  const handleRate = (rating: SrsRating) => {
    if (!currentCard) return;
    reviewSrsWord(currentCard.id, rating);
    if (rating === 'good' || rating === 'easy') playSuccessChime();
    setFlipped(false);
    setCardIdx((i) => i + 1);
  };

  // Matching pairs slice
  const matchPairs = useMemo(() => {
    const start = (matchSeed * 6) % Math.max(1, HSK1_VOCAB.length - 6);
    return HSK1_VOCAB.slice(start, start + 6);
  }, [matchSeed]);

  const shuffledArPairs = useMemo(() => {
    return [...matchPairs].reverse().sort((a, b) => a.arabic.localeCompare(b.arabic));
  }, [matchPairs]);

  const handleMatchAttempt = (zhId: string | null, arId: string | null) => {
    if (zhId && arId) {
      if (zhId === arId) {
        playSuccessChime();
        setMatchedIds((prev) => [...prev, zhId]);
        addXp(4);
      } else {
        playErrorBump();
      }
      setPickedZh(null);
      setPickedAr(null);
    }
  };

  const activeMw = MEASURE_WORD_EXERCISES[mwIdx % MEASURE_WORD_EXERCISES.length];

  const handleCreateDeck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeckTitle.trim() || selectedWordIds.length === 0) return;
    createCustomDeck(newDeckTitle, newDeckDesc, selectedWordIds);
    setNewDeckTitle('');
    setNewDeckDesc('');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#D9822B]">مقتبس من Lexilize + trainchinese + LuvLingua</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1">البطاقات الذكية والألعاب السريعة</h1>
          <p className="text-sm text-[#57534E] mt-1">
            نظام التكرار المتباعد SM-2، مدرب أدوات العد الصينية (Measure Words)، وألعاب التثبيت السريع.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#F3EDE3] border border-[#E7E0D5] self-start">
          {[
            { id: 'srs', label: 'مراجعة SRS', icon: Layers },
            { id: 'games', label: 'ألعاب وأدوات عد', icon: Gamepad2 },
            { id: 'decks', label: 'مجموعاتي', icon: Plus },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as 'srs' | 'games' | 'decks')}
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                  tab === item.id ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1: SRS Flashcards */}
      {tab === 'srs' && (
        <div className="space-y-5">
          {/* Deck Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'due', label: 'المستحقة اليوم' },
              { id: 'saved', label: `المحفوظة (${hydrated ? data.savedWords.length : 0})` },
              { id: 'all', label: `كل HSK 1 (${HSK1_VOCAB.length})` },
              ...data.customDecks.map((d) => ({ id: d.id, label: d.title })),
            ].map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setDeckMode(d.id);
                  setCardIdx(0);
                  setFlipped(false);
                }}
                className={`px-3.5 py-1.5 rounded-xl border text-xs sm:text-sm font-semibold cursor-pointer transition-all ${
                  deckMode === d.id
                    ? 'bg-[#1C1917] text-white border-[#1C1917]'
                    : 'bg-white text-[#57534E] border-[#E7E0D5] hover:border-[#C83E2B]'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          {currentCard && (
            <div className="max-w-xl mx-auto space-y-5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#78716C] px-1">
                <span>بطاقة {(cardIdx % activeDeckWords.length) + 1} من {activeDeckWords.length}</span>
                <span>اضغط على البطاقة لقلبها</span>
              </div>

              {/* 3D Flip Card */}
              <div
                className="perspective-1000 h-80 cursor-pointer select-none"
                onClick={() => setFlipped((f) => !f)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setFlipped((f) => !f);
                }}
              >
                <div className={`relative w-full h-full transform-style-3d ${flipped ? 'rotate-y-180' : ''}`}>
                  {/* Front */}
                  <div className="absolute inset-0 backface-hidden paper-card bg-white p-6 flex flex-col items-center justify-center gap-4 text-center">
                    <span className="px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E7E0D5] text-xs font-semibold text-[#78716C]">
                      الوحدة {currentCard.unit} · {currentCard.pos}
                    </span>
                    <ToneText text={currentCard.hanzi} tones={currentCard.tones} className="text-6xl font-bold" />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakChinese(currentCard.hanzi, { slow: true, fallbackTones: currentCard.tones });
                      }}
                      className="px-4 py-2 rounded-xl bg-[#FBECE9] text-[#C83E2B] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#C83E2B] hover:text-white transition-colors cursor-pointer"
                    >
                      <Volume2 className="h-4 w-4" />
                      <span>استماع للنطق</span>
                    </button>
                    <p className="text-xs text-[#78716C]">اضغط لإظهار المعنى والـ Pinyin والمثال</p>
                  </div>

                  {/* Back */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 paper-card bg-[#FFFDF9] border-[#C83E2B]/35 p-6 flex flex-col justify-between text-center">
                    <div className="space-y-1">
                      <p dir="ltr" className="text-xl font-bold text-[#C83E2B]">{currentCard.pinyin}</p>
                      <p className="text-2xl font-bold text-[#1C1917]">{currentCard.arabic}</p>
                      <p dir="ltr" className="text-sm text-[#78716C]">{currentCard.english}</p>
                    </div>

                    {currentCard.measureWord && (
                      <div className="mx-auto px-3 py-1 rounded-lg bg-[#FBF2E6] border border-[#D9822B]/25 text-xs font-semibold text-[#B45309]">
                        أداة العد: <span className="font-zh text-sm mx-1">{currentCard.measureWord.hanzi}</span> ({currentCard.measureWord.pinyin}) — {currentCard.measureWord.arabic}
                      </div>
                    )}

                    <div className="p-3 rounded-xl bg-white border border-[#E7E0D5] text-right">
                      <p dir="ltr" className="font-zh text-base font-bold text-[#1C1917] text-right">{currentCard.example.hanzi}</p>
                      <p dir="ltr" className="text-xs text-[#78716C] text-right">{currentCard.example.pinyin}</p>
                      <p className="text-xs text-[#57534E] mt-1">{currentCard.example.arabic}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* SM-2 Rating Controls */}
              <div className="grid grid-cols-4 gap-2.5">
                {([
                  { id: 'again', label: 'نسيتها', color: '#C83E2B', bg: '#FBECE9' },
                  { id: 'hard', label: 'صعبة', color: '#B45309', bg: '#FBF2E6' },
                  { id: 'good', label: 'جيدة', color: '#1D7A63', bg: '#E8F4F0' },
                  { id: 'easy', label: 'سهلة', color: '#1D4ED8', bg: '#DBEAFE' },
                ] as const).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleRate(r.id)}
                    className="py-3 px-2 rounded-2xl border border-[#E7E0D5] transition-all hover:scale-[1.02] cursor-pointer text-center"
                    style={{ backgroundColor: r.bg, color: r.color }}
                  >
                    <p className="text-sm font-bold">{r.label}</p>
                    <p className="text-[10px] opacity-80 mt-0.5">
                      {formatNextIntervalAr(data.srsCards[currentCard.id], currentCard.id, r.id)}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Quick Games (Matching + Measure Words) */}
      {tab === 'games' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* LuvLingua Matching Game */}
          <div className="paper-card p-5 sm:p-6 bg-white space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-[#1C1917]">لعبة المطابقة السريعة (LuvLingua)</h2>
                <p className="text-xs text-[#78716C]">صِل كل رمز صيني بمعناه العربي الصحيح.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMatchSeed((s) => s + 1);
                  setMatchedIds([]);
                  setPickedZh(null);
                  setPickedAr(null);
                }}
                className="p-2 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E] hover:text-[#C83E2B] cursor-pointer"
                title="جولة جديدة"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            {matchedIds.length === matchPairs.length ? (
              <div className="py-10 text-center space-y-3 bg-[#E8F4F0]/70 rounded-2xl border border-[#1D7A63]/20">
                <CheckCircle2 className="h-10 w-10 text-[#1D7A63] mx-auto" />
                <p className="text-lg font-bold text-[#1D7A63]">رائع! طابقت جميع الكلمات بنجاح!</p>
                <button
                  type="button"
                  onClick={() => {
                    setMatchSeed((s) => s + 1);
                    setMatchedIds([]);
                  }}
                  className="px-5 py-2 rounded-xl bg-[#1D7A63] text-white text-sm font-semibold cursor-pointer"
                >
                  مجموعة جديدة
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  {matchPairs.map((w) => {
                    const done = matchedIds.includes(w.id);
                    const active = pickedZh === w.id;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        disabled={done}
                        onClick={() => {
                          speakChinese(w.hanzi);
                          setPickedZh(w.id);
                          handleMatchAttempt(w.id, pickedAr);
                        }}
                        className={`w-full py-3 rounded-xl border text-center font-zh text-xl font-bold transition-all cursor-pointer ${
                          done
                            ? 'bg-[#E8F4F0] text-[#1D7A63] border-[#1D7A63]/25 opacity-55'
                            : active
                            ? 'bg-[#FBECE9] border-[#C83E2B] text-[#C83E2B]'
                            : 'bg-[#FAF7F2] border-[#E7E0D5] text-[#1C1917]'
                        }`}
                      >
                        {w.hanzi}
                      </button>
                    );
                  })}
                </div>
                <div className="space-y-2">
                  {shuffledArPairs.map((w) => {
                    const done = matchedIds.includes(w.id);
                    const active = pickedAr === w.id;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        disabled={done}
                        onClick={() => {
                          setPickedAr(w.id);
                          handleMatchAttempt(pickedZh, w.id);
                        }}
                        className={`w-full py-3.5 px-2 rounded-xl border text-center text-sm font-semibold transition-all cursor-pointer truncate ${
                          done
                            ? 'bg-[#E8F4F0] text-[#1D7A63] border-[#1D7A63]/25 opacity-55'
                            : active
                            ? 'bg-[#FBECE9] border-[#C83E2B] text-[#C83E2B]'
                            : 'bg-[#FAF7F2] border-[#E7E0D5] text-[#1C1917]'
                        }`}
                      >
                        {w.arabic}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* trainchinese Measure Word Classifier Quiz */}
          <div className="paper-card p-5 sm:p-6 bg-white space-y-5">
            <div>
              <h2 className="text-lg font-bold text-[#1C1917]">مدرب أدوات العد (trainchinese · 量词)</h2>
              <p className="text-xs text-[#78716C]">أدوات العد أساسية للتحدث بصينية طبيعية في HSK 1.</p>
            </div>

            <div className="p-6 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] text-center space-y-2">
              <p dir="ltr" className="font-zh text-4xl font-bold text-[#1C1917]">
                一 <span className="text-[#C83E2B] underline decoration-dotted mx-1">{mwPicked ?? '___'}</span> {activeMw.word}
              </p>
              <p dir="ltr" className="text-xs text-[#78716C]">{activeMw.pinyin}</p>
              <p className="text-sm font-semibold text-[#57534E]">{activeMw.meaningAr}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {activeMw.options.map((opt) => {
                const isRight = opt === activeMw.correct;
                const isPicked = mwPicked === opt;
                let cls = 'bg-white border-[#E7E0D5] text-[#1C1917] hover:border-[#C83E2B]';
                if (mwPicked) {
                  if (isRight) cls = 'bg-[#E8F4F0] border-[#1D7A63] text-[#1D7A63]';
                  else if (isPicked) cls = 'bg-[#FBECE9] border-[#C83E2B] text-[#C83E2B]';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(mwPicked)}
                    onClick={() => {
                      setMwPicked(opt);
                      if (opt === activeMw.correct) {
                        playSuccessChime();
                        addXp(5);
                      } else {
                        playErrorBump();
                      }
                    }}
                    className={`py-4 rounded-2xl border-2 font-zh text-3xl font-bold cursor-pointer transition-all ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {mwPicked && (
              <div className="space-y-3">
                <p className="text-xs text-[#57534E] bg-[#FBF2E6] border border-[#D9822B]/25 px-3.5 py-2.5 rounded-xl">
                  <strong>قاعدة: </strong>{activeMw.hintAr}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMwPicked(null);
                    setMwIdx((i) => i + 1);
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#1C1917] text-white text-sm font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>التمرين التالي</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Custom Decks (Lexilize) */}
      {tab === 'decks' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateDeck} className="lg:col-span-5 paper-card p-5 bg-white space-y-4 h-fit">
            <h2 className="text-lg font-bold text-[#1C1917]">إنشاء مجموعة مراجعة خاصة</h2>
            <div className="space-y-1.5">
              <label htmlFor="deck-title" className="text-xs font-semibold text-[#57534E]">اسم المجموعة</label>
              <input
                id="deck-title"
                type="text"
                value={newDeckTitle}
                onChange={(e) => setNewDeckTitle(e.target.value)}
                placeholder="مثال: كلمات المطار والسفر"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-sm focus:outline-none focus:border-[#C83E2B]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="deck-desc" className="text-xs font-semibold text-[#57534E]">وصف مختصر</label>
              <input
                id="deck-desc"
                type="text"
                value={newDeckDesc}
                onChange={(e) => setNewDeckDesc(e.target.value)}
                placeholder="كلمات أحتاجها هذا الأسبوع..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-sm focus:outline-none focus:border-[#C83E2B]"
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#57534E]">اختر كلمات المجموعة ({selectedWordIds.length}):</p>
              <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto p-2 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5]">
                {HSK1_VOCAB.slice(0, 40).map((w) => {
                  const picked = selectedWordIds.includes(w.id);
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() =>
                        setSelectedWordIds((prev) =>
                          picked ? prev.filter((id) => id !== w.id) : [...prev, w.id]
                        )
                      }
                      className={`px-2 py-1 rounded-lg text-xs font-semibold cursor-pointer border ${
                        picked ? 'bg-[#C83E2B] text-white border-[#C83E2B]' : 'bg-white text-[#57534E] border-[#E7E0D5]'
                      }`}
                    >
                      <span className="font-zh ml-1">{w.hanzi}</span>
                      {w.arabic.split('/')[0]}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#C83E2B] text-white text-sm font-bold hover:bg-[#A63020] cursor-pointer"
            >
              حفظ المجموعة
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {data.customDecks.map((deck) => (
              <div key={deck.id} className="paper-card p-5 bg-white flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-[#1C1917]">{deck.title}</h3>
                  <p className="text-xs text-[#78716C] mt-0.5">{deck.description || 'مجموعة مراجعة مخصصة'}</p>
                  <p className="text-xs font-semibold text-[#1D7A63] mt-1.5">{deck.wordIds.length} كلمات</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setDeckMode(deck.id);
                      setCardIdx(0);
                      setFlipped(false);
                      setTab('srs');
                    }}
                    className="px-4 py-2 rounded-xl bg-[#C83E2B] text-white text-xs font-bold hover:bg-[#A63020] cursor-pointer"
                  >
                    مراجعة الآن
                  </button>
                  {deck.id !== 'deck-essentials' && (
                    <button
                      type="button"
                      onClick={() => deleteCustomDeck(deck.id)}
                      className="p-2 rounded-xl text-[#78716C] hover:text-[#C83E2B] hover:bg-[#FBECE9] cursor-pointer"
                      aria-label="حذف المجموعة"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
