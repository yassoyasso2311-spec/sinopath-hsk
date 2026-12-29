'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Gamepad2,
  Keyboard,
  Layers,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Turtle,
  Volume2,
} from 'lucide-react';
import { HSK1_VOCAB, MEASURE_WORD_EXERCISES } from '@/data/hsk1-vocab';
import { ALL_VOCAB_BY_ID } from '@/data/catalog';
import { HSK2_VOCAB } from '@/data/hsk2';
import { formatNextIntervalAr, isCardDue, type SrsRating } from '@/lib/srs';
import { playErrorBump, playSuccessChime, speakChinese } from '@/lib/audio';
import { useLearning } from '@/lib/store';
import { useFocus } from '@/lib/focus';
import { ToneText } from '@/components/ToneText';

export default function FlashcardsPage() {
  const { data, hydrated, reviewSrsWord, createCustomDeck, deleteCustomDeck, addXp } = useLearning();
  const { bindLessonContext } = useFocus();

  const [tab, setTab] = useState<'srs' | 'games' | 'decks'>('srs');
  const [deckMode, setDeckMode] = useState<'due' | 'saved' | 'hsk1' | 'hsk2' | string>('due');
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [extraNewBatch, setExtraNewBatch] = useState(0);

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
  const [todayPrefix, setTodayPrefix] = useState<string>('');

  useEffect(() => {
    const id = window.setTimeout(() => {
      const now = new Date();
      setNowMs(now.getTime());
      setTodayPrefix(now.toISOString().slice(0, 10));
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      bindLessonContext({ label: 'البطاقات الذكية (SRS)', hskLevel: 1 }, false);
    });
  }, [bindLessonContext]);

  // Real Anki stats computed client-side once nowMs hydrates
  const srsStats = useMemo(() => {
    if (nowMs === 0) {
      return { dueNow: 20, reviewedToday: 0, mastered: 0, totalSeen: 0 };
    }
    const allCards = Object.values(data.srsCards);
    const overdue = allCards.filter((c) => isCardDue(c, nowMs)).length;
    const unseen = HSK1_VOCAB.filter((w) => !data.srsCards[w.id]).length;
    const reviewedToday = allCards.filter(
      (c) => todayPrefix && c.lastReviewedAt?.startsWith(todayPrefix)
    ).length;
    const mastered = allCards.filter((c) => c.repetitions >= 3 && c.intervalDays >= 6).length;
    return {
      dueNow: overdue + Math.min(20 + extraNewBatch, unseen),
      reviewedToday,
      mastered,
      totalSeen: allCards.length,
    };
  }, [data.srsCards, nowMs, todayPrefix, extraNewBatch]);

  const isSentenceDeck = deckMode === 'sentences';
  const activeSentences = isSentenceDeck ? data.savedSentences : [];

  const activeDeckWords = useMemo(() => {
    if (deckMode === 'sentences') return [];
    if (deckMode === 'saved') {
      const words = data.savedWords.map((id) => ALL_VOCAB_BY_ID[id]).filter(Boolean);
      return words.length > 0 ? words : HSK1_VOCAB.slice(0, 12);
    }
    if (deckMode === 'hsk1') return HSK1_VOCAB;
    if (deckMode === 'hsk2') return HSK2_VOCAB;
    if (deckMode === 'due') {
      if (nowMs === 0) return HSK1_VOCAB.slice(0, 15);
      // 1. Overdue previously reviewed cards first (oldest due first)
      const combinedPool = [...HSK1_VOCAB, ...HSK2_VOCAB];
      const overdue = combinedPool
        .filter((w) => data.srsCards[w.id] && isCardDue(data.srsCards[w.id], nowMs))
        .sort(
          (a, b) =>
            new Date(data.srsCards[a.id]!.dueAt).getTime() -
            new Date(data.srsCards[b.id]!.dueAt).getTime()
        );
      // 2. Daily new card quota (20 + any extra batch requested by learner)
      const reviewedTodayCount = Object.values(data.srsCards).filter(
        (c) => todayPrefix && c.lastReviewedAt?.startsWith(todayPrefix)
      ).length;
      const newRemaining = Math.max(0, 20 + extraNewBatch - Math.min(20, reviewedTodayCount));
      const newWords =
        newRemaining > 0
          ? HSK1_VOCAB.filter((w) => !data.srsCards[w.id]).slice(0, newRemaining)
          : [];
      return [...overdue, ...newWords];
    }
    const custom = data.customDecks.find((d) => d.id === deckMode);
    if (custom) {
      return custom.wordIds.map((id) => ALL_VOCAB_BY_ID[id]).filter(Boolean);
    }
    return HSK1_VOCAB.slice(0, 15);
  }, [deckMode, data.savedWords, data.srsCards, data.customDecks, nowMs, todayPrefix, extraNewBatch]);

  const currentCard =
    activeDeckWords.length > 0 ? activeDeckWords[cardIdx % activeDeckWords.length] : null;
  const currentSentence =
    activeSentences.length > 0 ? activeSentences[cardIdx % activeSentences.length] : null;

  const handleRate = useCallback(
    (rating: SrsRating) => {
      if (isSentenceDeck) {
        if (!currentSentence) return;
        reviewSrsWord(`sent:${currentSentence.id}`, rating);
        if (rating === 'good' || rating === 'easy') playSuccessChime();
        else playErrorBump();
        setFlipped(false);
        setCardIdx((i) => i + 1);
        setNowMs(Date.now());
        return;
      }
      if (!currentCard) return;
      reviewSrsWord(currentCard.id, rating);
      if (rating === 'good' || rating === 'easy') playSuccessChime();
      else playErrorBump();
      setFlipped(false);
      // Advance cleanly without skipping when due queue shrinks
      if (deckMode !== 'due') {
        setCardIdx((i) => i + 1);
      } else {
        setCardIdx((i) => (activeDeckWords.length > 1 ? i % (activeDeckWords.length - 1) : 0));
      }
      setNowMs(Date.now());
    },
    [isSentenceDeck, currentSentence, currentCard, reviewSrsWord, deckMode, activeDeckWords.length]
  );

  // Keyboard shortcuts: Space to flip, 1-4 to rate Anki-style
  useEffect(() => {
    if (tab !== 'srs' || (!currentCard && !currentSentence)) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (document.activeElement?.tagName ?? '').toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === ' ') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === '1') {
        handleRate('again');
      } else if (e.key === '2') {
        handleRate('hard');
      } else if (e.key === '3') {
        handleRate('good');
      } else if (e.key === '4') {
        handleRate('easy');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tab, currentCard, currentSentence, handleRate]);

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
    <div className="max-w-5xl mx-auto space-y-4 pb-24 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#D9822B]">نظام Anki SM-2 الحقيقي + Lexilize + trainchinese</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1">البطاقات الذكية والألعاب السريعة</h1>
          <p className="text-sm text-[#57534E] mt-1">
            التكرار المتباعد يعيد لك الكلمات قبل نسيانها تلقائياً وفق تقييمك (أعد · صعب · جيد · سهل).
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

      {/* Tab 1: True Anki-Style SRS Flashcards */}
      {tab === 'srs' && (
        <div className="space-y-3.5">
          {/* Anki Counters Dashboard Strip */}
          <div className="grid grid-cols-3 gap-3">
            <div className="paper-card p-3.5 bg-white text-center">
              <p className="text-xl sm:text-2xl font-bold text-[#C83E2B]" suppressHydrationWarning>
                {hydrated ? activeDeckWords.length : srsStats.dueNow}
              </p>
              <p className="text-[11px] font-semibold text-[#78716C]">مستحقة في المجموعة</p>
            </div>
            <div className="paper-card p-3.5 bg-white text-center">
              <p className="text-xl sm:text-2xl font-bold text-[#D9822B]" suppressHydrationWarning>
                {hydrated ? srsStats.reviewedToday : 0}
              </p>
              <p className="text-[11px] font-semibold text-[#78716C]">راجعت اليوم</p>
            </div>
            <div className="paper-card p-3.5 bg-white text-center">
              <p className="text-xl sm:text-2xl font-bold text-[#1D7A63]" suppressHydrationWarning>
                {hydrated ? srsStats.mastered : 0}
              </p>
              <p className="text-[11px] font-semibold text-[#78716C]">كلمات مُتقَنة</p>
            </div>
          </div>

          {/* Deck Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'due', label: 'المستحقة اليوم' },
              { id: 'saved', label: `المحفوظة (${hydrated ? data.savedWords.length : 0})` },
              { id: 'sentences', label: `الجمل المحفوظة (${hydrated ? data.savedSentences.length : 0})` },
              { id: 'hsk1', label: `كل HSK 1 (${HSK1_VOCAB.length})` },
              { id: 'hsk2', label: `HSK 2 (${HSK2_VOCAB.length})` },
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

          {isSentenceDeck ? (
            !currentSentence ? (
              <div className="max-w-xl mx-auto paper-card p-8 bg-white text-center space-y-4">
                <div className="mx-auto h-14 w-14 rounded-2xl bg-[#FBF2E6] text-[#B45309] flex items-center justify-center">
                  <Layers className="h-8 w-8" />
                </div>
                <h2 className="text-xl font-bold text-[#1C1917]">لا توجد جمل محفوظة بعد</h2>
                <p className="text-sm text-[#57534E]">
                  اضغط على أيقونة الحفظ (Bookmark) بجانب أي جملة داخل الدروس اليومية أو كتب القراءة المتدرجة لإضافتها إلى مراجعة التكرار المتباعد (Sentence Mining).
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <Link
                    href="/hsk1"
                    className="px-5 py-2.5 rounded-xl bg-[#C83E2B] text-white text-sm font-bold hover:bg-[#A63020]"
                  >
                    استعراض HSK 1 وكتاب القراءة
                  </Link>
                  <Link
                    href="/hsk2"
                    className="px-5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[#1C1917] text-sm font-bold hover:border-[#1D4ED8]"
                  >
                    تصفّح HSK 2
                  </Link>
                </div>
              </div>
            ) : (
              <div className="max-w-xl mx-auto space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#78716C] px-1">
                  <span>
                    جملة {(cardIdx % activeSentences.length) + 1} من {activeSentences.length}
                  </span>
                  <span className="hidden sm:inline-flex items-center gap-1">
                    <Keyboard className="h-3.5 w-3.5" />
                    <span>Space: اقلب البطاقة · 1–4: تقييم</span>
                  </span>
                </div>

                <div
                  className="perspective-1000 h-64 sm:h-[268px] cursor-pointer select-none"
                  onClick={() => setFlipped((f) => !f)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') setFlipped((f) => !f);
                  }}
                >
                  <div className={`relative w-full h-full transform-style-3d ${flipped ? 'rotate-y-180' : ''}`}>
                    {/* Front */}
                    <div className="absolute inset-0 backface-hidden paper-card bg-white p-6 flex flex-col items-center justify-center gap-4 text-center">
                      <span className="px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E7E0D5] text-xs font-semibold text-[#78716C]">
                        HSK {currentSentence.hskLevel} · {currentSentence.sourceAr}
                      </span>
                      <p dir="ltr" className="font-zh text-2xl sm:text-3xl font-bold text-[#1C1917] leading-relaxed">
                        {currentSentence.hanzi}
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakChinese(currentSentence.hanzi);
                          }}
                          className="px-4 py-2 rounded-xl bg-[#FBECE9] text-[#C83E2B] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#C83E2B] hover:text-white cursor-pointer"
                        >
                          <Volume2 className="h-4 w-4" />
                          <span>استماع</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakChinese(currentSentence.hanzi, { slow: true });
                          }}
                          className="px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Turtle className="h-4 w-4" />
                          <span>بطيء</span>
                        </button>
                      </div>
                    </div>

                    {/* Back */}
                    <div className="absolute inset-0 backface-hidden rotate-y-180 paper-card bg-[#FFFDF9] border-[#1D7A63]/35 p-6 flex flex-col items-center justify-center gap-3 text-center">
                      <p dir="ltr" className="font-zh text-xl sm:text-2xl font-bold text-[#1C1917]">
                        {currentSentence.hanzi}
                      </p>
                      <p dir="ltr" className="text-base font-bold text-[#C83E2B]">
                        {currentSentence.pinyin}
                      </p>
                      <p className="text-lg font-bold text-[#1D7A63]">
                        {currentSentence.arabic}
                      </p>
                      <span className="text-[11px] text-[#78716C]">{currentSentence.sourceAr}</span>
                    </div>
                  </div>
                </div>

                {/* Anki SM-2 Rating Controls */}
                <div className="grid grid-cols-4 gap-2.5">
                  {([
                    { id: 'again', label: 'أعد (1)', cls: 'bg-[#FBECE9] text-[#C83E2B]' },
                    { id: 'hard', label: 'صعب (2)', cls: 'bg-[#FBF2E6] text-[#B45309]' },
                    { id: 'good', label: 'جيد (3)', cls: 'bg-[#E8F4F0] text-[#1D7A63]' },
                    { id: 'easy', label: 'سهل (4)', cls: 'bg-[#DBEAFE] text-[#1D4ED8]' },
                  ] as const).map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => handleRate(r.id)}
                      className={`py-3 px-2 rounded-2xl border border-[#E7E0D5] transition-all hover:scale-[1.02] cursor-pointer text-center ${r.cls}`}
                    >
                      <p className="text-sm font-bold">{r.label}</p>
                      <p className="text-[10px] opacity-85 mt-0.5 font-semibold">
                        {formatNextIntervalAr(
                          data.srsCards[`sent:${currentSentence.id}`],
                          `sent:${currentSentence.id}`,
                          r.id
                        )}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )
          ) : activeDeckWords.length === 0 ? (
            <div className="max-w-xl mx-auto paper-card p-8 bg-white text-center space-y-4">
              <div className="mx-auto h-14 w-14 rounded-2xl bg-[#E8F4F0] text-[#1D7A63] flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h2 className="text-xl font-bold text-[#1C1917]">أحسنت! أنهيت بطاقاتك المستحقة اليوم 🎉</h2>
              <p className="text-sm text-[#57534E]">
                سيُذكّرك نظام التكرار المتباعد تلقائياً بالبطاقات القادمة في موعدها قبل أن تنساها.
              </p>
              <button
                type="button"
                onClick={() => {
                  setExtraNewBatch((b) => b + 20);
                  setCardIdx(0);
                  setFlipped(false);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#1D7A63] text-white text-sm font-bold hover:bg-[#166250] cursor-pointer"
              >
                مراجعة 20 كلمة جديدة إضافية
              </button>
            </div>
          ) : (
            currentCard && (
              <div className="max-w-xl mx-auto space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#78716C] px-1">
                  <span>
                    بطاقة {(cardIdx % activeDeckWords.length) + 1} من {activeDeckWords.length}
                  </span>
                  <span className="hidden sm:inline-flex items-center gap-1">
                    <Keyboard className="h-3.5 w-3.5" />
                    <span>Space: اقلب البطاقة · 1–4: تقييم</span>
                  </span>
                </div>

                {/* 3D Flip Card */}
                <div
                  className="perspective-1000 h-64 sm:h-[268px] cursor-pointer select-none"
                  onClick={() => setFlipped((f) => !f)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') setFlipped((f) => !f);
                  }}
                >
                  <div className={`relative w-full h-full transform-style-3d ${flipped ? 'rotate-y-180' : ''}`}>
                    {/* Front */}
                    <div className="absolute inset-0 backface-hidden paper-card bg-white p-6 flex flex-col items-center justify-center gap-4 text-center">
                      <span className="px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E7E0D5] text-xs font-semibold text-[#78716C]">
                        HSK {currentCard.hskLevel} · الوحدة {currentCard.unit} · {currentCard.pos}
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

                {/* Anki SM-2 Rating Controls */}
                <div className="grid grid-cols-4 gap-2.5">
                  {([
                    { id: 'again', label: 'أعد (1)', cls: 'bg-[#FBECE9] text-[#C83E2B]' },
                    { id: 'hard', label: 'صعب (2)', cls: 'bg-[#FBF2E6] text-[#B45309]' },
                    { id: 'good', label: 'جيد (3)', cls: 'bg-[#E8F4F0] text-[#1D7A63]' },
                    { id: 'easy', label: 'سهل (4)', cls: 'bg-[#DBEAFE] text-[#1D4ED8]' },
                  ] as const).map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => handleRate(r.id)}
                      className={`py-3 px-2 rounded-2xl border border-[#E7E0D5] transition-all hover:scale-[1.02] cursor-pointer text-center ${r.cls}`}
                    >
                      <p className="text-sm font-bold">{r.label}</p>
                      <p className="text-[10px] opacity-85 mt-0.5 font-semibold">
                        {formatNextIntervalAr(data.srsCards[currentCard.id], currentCard.id, r.id)}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )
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
