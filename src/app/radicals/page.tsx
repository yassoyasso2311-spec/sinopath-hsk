'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowUpLeft,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  GitBranch,
  LayoutGrid,
  List,
  PenTool,
  Search,
  Sparkles,
  Turtle,
  Volume2,
  X,
} from 'lucide-react';
import {
  getEnrichedRadicals,
  RADICAL_CATEGORIES,
  type RadicalCategory,
} from '@/data/radicals';
import { speakChinese } from '@/lib/audio';
import { useLearning } from '@/lib/store';
import { usePlecoPopup } from '@/components/PlecoPopup';
import { ToneText } from '@/components/ToneText';
import { PracticeRecorderButton } from '@/components/PracticeRecorderModal';

function RadicalsEncyclopediaInner() {
  const searchParams = useSearchParams();
  const initialRadParam = searchParams.get('r');
  const { data, hydrated, toggleSavedWord } = useLearning();
  const { openWordById, openByHanzi } = usePlecoPopup();

  const radicals = useMemo(() => getEnrichedRadicals(), []);
  const totalUniqueWords = useMemo(() => {
    const s = new Set<string>();
    radicals.forEach((r) => r.words.forEach((w) => s.add(w.word.id)));
    return s.size;
  }, [radicals]);

  const [category, setCategory] = useState<RadicalCategory>('all');
  const [query, setQuery] = useState('');
  const [wordFilterQuery, setWordFilterQuery] = useState('');
  const [viewMode, setViewMode] = useState<'explorer' | 'index'>('explorer');
  const [selectedId, setSelectedId] = useState<string>(
    initialRadParam && radicals.some((r) => r.id === initialRadParam)
      ? initialRadParam
      : radicals[0]?.id ?? 'mouth'
  );
  const [expandedIndexIds, setExpandedIndexIds] = useState<Record<string, boolean>>({
    mouth: true,
    person: true,
    water: true,
  });

  const filteredRadicals = useMemo(() => {
    const q = query.trim().toLowerCase();
    return radicals.filter((r) => {
      if (category !== 'all' && r.category !== category) return false;
      if (!q) return true;
      return (
        r.glyph.includes(q) ||
        r.variants.some((v) => v.includes(q)) ||
        r.titleAr.toLowerCase().includes(q) ||
        r.pinyin.toLowerCase().includes(q) ||
        r.originAr.toLowerCase().includes(q) ||
        r.characters.some((c) => c.char.includes(q) || c.arabic.toLowerCase().includes(q)) ||
        r.words.some(
          (w) =>
            w.word.hanzi.includes(q) ||
            w.word.arabic.toLowerCase().includes(q) ||
            w.word.pinyinPlain.toLowerCase().includes(q)
        )
      );
    });
  }, [radicals, category, query]);

  const activeRadical = useMemo(() => {
    return filteredRadicals.find((r) => r.id === selectedId) ?? filteredRadicals[0] ?? null;
  }, [filteredRadicals, selectedId]);

  const visibleWords = useMemo(() => {
    if (!activeRadical) return [];
    const wq = wordFilterQuery.trim().toLowerCase();
    if (!wq) return activeRadical.words;
    return activeRadical.words.filter(
      (item) =>
        item.word.hanzi.includes(wq) ||
        item.word.arabic.toLowerCase().includes(wq) ||
        item.word.pinyin.toLowerCase().includes(wq) ||
        item.word.pinyinPlain.toLowerCase().includes(wq)
    );
  }, [activeRadical, wordFilterQuery]);

  const toggleIndexCard = (id: string) => {
    setExpandedIndexIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Standalone Radicals Hero Header */}
      <div className="paper-card p-5 sm:p-6 bg-white space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F4F0] text-[#1D7A63] text-xs font-bold">
              <GitBranch className="h-3.5 w-3.5" />
              <span>قسم مستقل تماماً عن المستويات — مصنّف بالجذر</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1917]">
              موسوعة الجذور الصينية ({radicals.length} جذراً)
            </h1>
            <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
              تعلّم اللغة الصينية من جذورها: اختر أي جذر لتستعرض جميع أشكاله والرموز المشتقة منه وكل الكلمات المركّبة به.
              وبجانب كل كلمة تجد <strong className="text-[#1C1917]">تنويهاً مرجعياً</strong> يوضح مستواها ووحدتها ودرسها إذا أردت الرجوع إليها، بينما يبقى التنظيم الأصلي هنا خاصاً بالجذور فقط.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <div className="px-3.5 py-2.5 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] text-center min-w-[84px]">
              <p className="text-lg font-bold text-[#C83E2B]">{radicals.length}</p>
              <p className="text-[11px] font-semibold text-[#78716C]">جذراً أساسياً</p>
            </div>
            <div className="px-3.5 py-2.5 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] text-center min-w-[84px]">
              <p className="text-lg font-bold text-[#1D7A63]">{totalUniqueWords}</p>
              <p className="text-[11px] font-semibold text-[#78716C]">كلمة مربوطة</p>
            </div>
          </div>
        </div>

        {/* Search + View Toggle */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-[#E7E0D5]">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-[#78716C] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث بالجذر (水 / 氵)، المعنى العربي، Pinyin، أو أي كلمة..."
              className="w-full pr-10 pl-9 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-sm focus:outline-none focus:border-[#C83E2B]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#78716C] cursor-pointer"
                aria-label="مسح البحث"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="inline-flex p-1 rounded-xl bg-[#F3EDE3] border border-[#E7E0D5] self-start shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('explorer')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'explorer' ? 'bg-white text-[#1C1917] shadow-xs' : 'text-[#57534E]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>مستعرض الجذر</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('index')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'index' ? 'bg-white text-[#1C1917] shadow-xs' : 'text-[#57534E]'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>فهرس الكل</span>
            </button>
          </div>
        </div>

        {/* Semantic Category Filters */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {RADICAL_CATEGORIES.map((cat) => {
            const active = category === cat.key;
            const count =
              cat.key === 'all'
                ? radicals.length
                : radicals.filter((r) => r.category === cat.key).length;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setCategory(cat.key)}
                className={`shrink-0 px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                  active
                    ? 'bg-[#C83E2B] text-white border-[#C83E2B]'
                    : 'bg-[#FAF7F2] text-[#57534E] border-[#E7E0D5] hover:border-[#C83E2B]'
                }`}
              >
                {cat.labelAr} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty Search Result */}
      {filteredRadicals.length === 0 && (
        <div className="paper-card p-10 bg-white text-center space-y-2">
          <p className="text-base font-bold text-[#1C1917]">لا توجد جذور تطابق بحثك</p>
          <p className="text-xs text-[#78716C]">جرّب البحث بالمعنى (مثل: ماء، كلام، باب) أو امسح مربع البحث.</p>
        </div>
      )}

      {/* VIEW MODE 1: Interactive Master-Detail Explorer */}
      {viewMode === 'explorer' && filteredRadicals.length > 0 && activeRadical && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Radical List (Desktop Sticky Column / Mobile Horizontal Scroll) */}
          <div className="lg:col-span-4 lg:sticky lg:top-20 space-y-2">
            <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-y-auto lg:max-h-[calc(100vh-11rem)] pb-2 lg:pb-0 lg:pl-1">
              {filteredRadicals.map((rad) => {
                const selected = rad.id === activeRadical.id;
                return (
                  <button
                    key={rad.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(rad.id);
                      setWordFilterQuery('');
                    }}
                    className={`shrink-0 lg:w-full p-3 rounded-2xl border text-right transition-all cursor-pointer flex items-center gap-3 min-w-[165px] lg:min-w-0 ${
                      selected
                        ? 'bg-[#1C1917] text-white border-[#1C1917] shadow-sm'
                        : 'bg-white text-[#1C1917] border-[#E7E0D5] hover:border-[#C83E2B]'
                    }`}
                  >
                    <div
                      className={`h-11 w-11 rounded-xl flex items-center justify-center font-zh text-2xl font-bold shrink-0 ${
                        selected ? 'bg-[#C83E2B] text-white' : 'bg-[#FAF7F2] text-[#C83E2B]'
                      }`}
                    >
                      {rad.glyph}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold truncate">{rad.titleAr.split(' ')[0]}</span>
                        {rad.variants.length > 0 && (
                          <span
                            className={`font-zh text-[11px] px-1.5 py-0.2 rounded ${
                              selected ? 'bg-white/15 text-[#FDE68A]' : 'bg-[#F3EDE3] text-[#78716C]'
                            }`}
                          >
                            {rad.variants.join('·')}
                          </span>
                        )}
                      </div>
                      <p className={`text-[10px] mt-0.5 ${selected ? 'text-white/75' : 'text-[#78716C]'}`}>
                        {rad.characters.length} رمز · {rad.words.length} كلمة
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Radical Showcase */}
          <div className="lg:col-span-8 space-y-5 min-w-0">
            {/* Radical Hero */}
            <div className="paper-card p-5 sm:p-6 bg-white space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="h-20 w-20 rounded-3xl bg-[#FBECE9] border border-[#C83E2B]/25 flex flex-col items-center justify-center shrink-0">
                    <span className="font-zh text-5xl font-bold text-[#C83E2B] leading-none">
                      {activeRadical.glyph}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl sm:text-2xl font-bold text-[#1C1917]">
                        جذر {activeRadical.titleAr}
                      </h2>
                      {activeRadical.variants.map((v) => (
                        <span
                          key={v}
                          className="px-2 py-0.5 rounded-lg bg-[#FBF2E6] border border-[#D9822B]/30 font-zh text-sm font-bold text-[#B45309]"
                          title="شكل بديل للجذر داخل الرموز"
                        >
                          شكل بديل: {v}
                        </span>
                      ))}
                    </div>
                    <p dir="ltr" className="text-xs font-bold text-[#78716C] text-right">
                      {activeRadical.pinyin} · {activeRadical.strokes} حركات · {activeRadical.characters.length} رمزاً · {activeRadical.words.length} كلمة
                    </p>
                    <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                      <Sparkles className="inline h-3.5 w-3.5 text-[#D9822B] ml-1" />
                      {activeRadical.originAr}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => speakChinese(activeRadical.glyph)}
                    className="h-10 w-10 rounded-xl bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center hover:bg-[#C83E2B] hover:text-white cursor-pointer"
                    aria-label="نطق الجذر"
                  >
                    <Volume2 className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => speakChinese(activeRadical.glyph, { slow: true })}
                    className="h-10 w-10 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E] flex items-center justify-center hover:bg-[#F3EDE3] cursor-pointer"
                    aria-label="نطق الجذر ببطء"
                  >
                    <Turtle className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Section A: Characters Sharing This Radical */}
            <div className="paper-card p-5 bg-white space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-[#1C1917]">
                  الرموز التي تحمل جذر <span className="font-zh text-[#C83E2B]">{activeRadical.glyph}</span> ({activeRadical.characters.length})
                </h3>
                <span className="text-[11px] text-[#78716C]">اضغط رمز القلم لتعلّم كتابته</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                {activeRadical.characters.map((ch) => (
                  <div
                    key={ch.char}
                    className="p-3 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] hover:border-[#C83E2B] transition-colors flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-start justify-between gap-1">
                      <button
                        type="button"
                        onClick={() => openByHanzi(ch.char, ch.pinyin, ch.tone)}
                        className="font-zh text-3xl font-bold text-[#1C1917] hover:text-[#C83E2B] cursor-pointer leading-none"
                      >
                        {ch.char}
                      </button>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => speakChinese(ch.char)}
                          className="h-7 w-7 rounded-lg bg-white border border-[#E7E0D5] text-[#C83E2B] flex items-center justify-center hover:bg-[#FBECE9] cursor-pointer"
                          aria-label={`نطق ${ch.char}`}
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                        <Link
                          href={`/characters?char=${encodeURIComponent(ch.char)}`}
                          className="h-7 w-7 rounded-lg bg-white border border-[#E7E0D5] text-[#1D7A63] flex items-center justify-center hover:bg-[#E8F4F0]"
                          title="تدرب على كتابة الرمز بالحركات"
                        >
                          <PenTool className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                    <div>
                      <p dir="ltr" className="text-[11px] font-bold text-[#78716C] text-right">{ch.pinyin}</p>
                      <p className="text-xs font-semibold text-[#1C1917] truncate">{ch.arabic}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section B: ALL Words Built From This Radical (with optional level/unit/lesson reference badges) */}
            <div className="paper-card p-5 bg-white space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E0D5] pb-3">
                <div>
                  <h3 className="text-base font-bold text-[#1C1917]">
                    كل كلمات جذر <span className="font-zh text-[#C83E2B]">{activeRadical.glyph}</span> ({visibleWords.length})
                  </h3>
                  <p className="text-[11px] text-[#78716C] mt-0.5">
                    يمكنك الاستماع أو تسجيل صوتك/فيديو لتقييم نطق أي كلمة، والرجوع لدرسها عبر التنويه المرجعي الجانبي.
                  </p>
                </div>

                {activeRadical.words.length > 8 && (
                  <div className="relative w-full sm:w-56">
                    <Search className="h-3.5 w-3.5 text-[#78716C] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={wordFilterQuery}
                      onChange={(e) => setWordFilterQuery(e.target.value)}
                      placeholder="صفِّ كلمات هذا الجذر..."
                      className="w-full pr-8 pl-3 py-1.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-xs focus:outline-none focus:border-[#C83E2B]"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {visibleWords.map((item) => {
                  const w = item.word;
                  const saved = hydrated && data.savedWords.includes(w.id);
                  return (
                    <div
                      key={w.id}
                      className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] hover:border-[#C83E2B] transition-colors space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => openWordById(w.id)}
                          className="text-right cursor-pointer min-w-0"
                        >
                          <ToneText text={w.hanzi} tones={w.tones} className="text-2xl font-bold leading-snug" />
                          <p dir="ltr" className="text-xs font-bold text-[#78716C] text-right mt-0.5">{w.pinyin}</p>
                        </button>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => speakChinese(w.hanzi, { fallbackTones: w.tones })}
                            className="h-8 w-8 rounded-lg bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center hover:bg-[#C83E2B] hover:text-white cursor-pointer"
                            title="نطق أصلي"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => speakChinese(w.hanzi, { slow: true, fallbackTones: w.tones })}
                            className="h-8 w-8 rounded-lg bg-white border border-[#E7E0D5] text-[#57534E] flex items-center justify-center hover:bg-[#F3EDE3] cursor-pointer"
                            title="نطق بطيء"
                          >
                            <Turtle className="h-3.5 w-3.5" />
                          </button>
                          <PracticeRecorderButton
                            lessonId={item.lessonRef?.lessonId ?? 'radicals'}
                            hanzi={w.hanzi}
                            pinyin={w.pinyin}
                            arabic={w.arabic}
                            tones={w.tones}
                            kind="word"
                            size="sm"
                          />
                          <button
                            type="button"
                            onClick={() => toggleSavedWord(w.id)}
                            className={`h-8 w-8 rounded-lg border flex items-center justify-center cursor-pointer ${
                              saved
                                ? 'bg-[#E8F4F0] text-[#1D7A63] border-[#1D7A63]/35'
                                : 'bg-white text-[#78716C] border-[#E7E0D5]'
                            }`}
                            title="حفظ للمراجعة SRS"
                          >
                            {saved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E7E0D5]/70">
                        <span className="text-sm font-bold text-[#1C1917]">{w.arabic}</span>
                        {item.lessonRef ? (
                          <Link
                            href={`/learn/${item.lessonRef.lessonId}`}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white border border-[#E7E0D5] text-[10px] font-bold text-[#57534E] hover:border-[#1D7A63] hover:text-[#1D7A63] transition-colors"
                            title={`تنويه مرجعي — اضغط لفتح درس: ${item.lessonRef.lessonTitleAr}`}
                          >
                            <span>
                              HSK {item.lessonRef.hskLevel} · وحدة {item.lessonRef.unitId} · اليوم {item.lessonRef.dayNumber}
                            </span>
                            <ArrowUpLeft className="h-3 w-3 shrink-0" />
                          </Link>
                        ) : (
                          <span className="px-2 py-0.5 rounded-lg bg-white border border-[#E7E0D5] text-[10px] font-semibold text-[#78716C]">
                            HSK {w.hskLevel ?? 1} (مرجعي)
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW MODE 2: Sequential Radical Index ("الجذر وكل كلماته") */}
      {viewMode === 'index' && filteredRadicals.length > 0 && (
        <div className="space-y-3">
          {filteredRadicals.map((rad) => {
            const expanded = Boolean(expandedIndexIds[rad.id]);
            return (
              <div key={rad.id} className="paper-card bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleIndexCard(rad.id)}
                  className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-right cursor-pointer hover:bg-[#FAF7F2]/60 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-12 w-12 rounded-2xl bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center font-zh text-3xl font-bold shrink-0">
                      {rad.glyph}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-bold text-[#1C1917]">{rad.titleAr}</h2>
                        {rad.variants.length > 0 && (
                          <span className="px-2 py-0.5 rounded bg-[#FBF2E6] text-[#B45309] font-zh text-xs font-bold">
                            {rad.variants.join(' / ')}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#78716C] mt-0.5">
                        {rad.pinyin} · {rad.characters.length} رموز · {rad.words.length} كلمة
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="hidden sm:inline-block font-zh text-sm text-[#57534E]">
                      {rad.characters.slice(0, 6).map((c) => c.char).join(' ')}
                    </span>
                    {expanded ? <ChevronUp className="h-5 w-5 text-[#78716C]" /> : <ChevronDown className="h-5 w-5 text-[#78716C]" />}
                  </div>
                </button>

                {expanded && (
                  <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-[#E7E0D5] space-y-3 bg-[#FAF7F2]/40">
                    <p className="text-xs text-[#57534E] leading-relaxed">{rad.originAr}</p>
                    <div className="flex flex-wrap gap-2">
                      {rad.words.map((item) => (
                        <div
                          key={item.word.id}
                          className="px-3 py-2 rounded-xl bg-white border border-[#E7E0D5] inline-flex items-center gap-2 text-xs"
                        >
                          <button
                            type="button"
                            onClick={() => speakChinese(item.word.hanzi, { fallbackTones: item.word.tones })}
                            className="font-zh text-base font-bold text-[#1C1917] hover:text-[#C83E2B] cursor-pointer"
                          >
                            {item.word.hanzi}
                          </button>
                          <span className="text-[#57534E] font-semibold">{item.word.arabic}</span>
                          {item.lessonRef && (
                            <Link
                              href={`/learn/${item.lessonRef.lessonId}`}
                              className="text-[10px] font-bold text-[#1D7A63] hover:underline"
                            >
                              (HSK {item.lessonRef.hskLevel}·و{item.lessonRef.unitId}·ي{item.lessonRef.dayNumber})
                            </Link>
                          )}
                          <PracticeRecorderButton
                            lessonId={item.lessonRef?.lessonId ?? 'radicals'}
                            hanzi={item.word.hanzi}
                            pinyin={item.word.pinyin}
                            arabic={item.word.arabic}
                            tones={item.word.tones}
                            kind="word"
                            size="sm"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function RadicalsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-[#78716C]">جارٍ تحميل موسوعة الجذور الصينية...</div>}>
      <RadicalsEncyclopediaInner />
    </Suspense>
  );
}
