'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Handshake,
  MapPin,
  Play,
  Search,
  Sun,
  Users,
  Utensils,
  Volume2,
} from 'lucide-react';
import { HSK1_UNITS } from '@/data/lessons';
import { HSK1_DAILY_LESSONS, ALL_VOCAB_BY_ID } from '@/data/catalog';
import { HSK1_OFFICIAL_GRAMMAR } from '@/data/hsk1-grammar-official';
import { HSK1_STORYBOOK } from '@/data/storybooks';
import { HSK1_CHARACTERS } from '@/data/characters';
import { speakChinese } from '@/lib/audio';
import { useLearning } from '@/lib/store';
import { usePlecoPopup } from '@/components/PlecoPopup';
import { ToneText } from '@/components/ToneText';
import { PartTabsBar } from '@/components/PartTabsBar';
import { LevelOverviewCard } from '@/components/LevelOverviewCard';
import { LevelBookReader } from '@/components/LevelBookReader';
import type { LessonStageKey } from '@/types/learning';

const UNIT_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Handshake,
  Clock,
  Users,
  Utensils,
  MapPin,
  Sun,
};

const STAGE_PILLS: { key: LessonStageKey; label: string }[] = [
  { key: 'words', label: 'كلمات' },
  { key: 'sentences', label: 'جمل' },
  { key: 'grammar', label: 'قواعد' },
  { key: 'writing', label: 'كتابة' },
  { key: 'speaking', label: 'تحدث' },
  { key: 'dialogue', label: 'حوار' },
  { key: 'exam', label: 'امتحان' },
];

export default function Hsk1DailyPlanPage() {
  const { data, hydrated } = useLearning();
  const { openWordById } = usePlecoPopup();

  const [tab, setTab] = useState<'lessons' | 'storybook' | 'grammar'>('lessons');
  const [grammarSearch, setGrammarSearch] = useState('');

  const completedDays = useMemo(() => {
    if (!hydrated) return 0;
    return HSK1_DAILY_LESSONS.filter((l) => data.lessonProgress[l.id]?.completed).length;
  }, [data.lessonProgress, hydrated]);

  const wordsLearnedCount = useMemo(() => {
    if (!hydrated) return 0;
    const set = new Set<string>();
    HSK1_DAILY_LESSONS.forEach((l) => {
      if (data.lessonProgress[l.id]?.completed) {
        l.wordIds.forEach((id) => set.add(id));
      }
    });
    return set.size;
  }, [data.lessonProgress, hydrated]);

  const charsMasteredCount = useMemo(() => {
    if (!hydrated) return 0;
    return HSK1_CHARACTERS.filter((c) => Boolean(data.characterMastery[c.char])).length;
  }, [data.characterMastery, hydrated]);

  const grammarMasteredCount = useMemo(() => {
    if (!hydrated) return 0;
    const doneIds = new Set(
      HSK1_DAILY_LESSONS.filter(
        (l) =>
          Boolean(data.lessonProgress[l.id]?.completed) ||
          (data.grammarDrillsDone[l.id] ?? 0) >= 3 ||
          (data.lessonStages[l.id] ?? []).includes('grammar')
      ).map((l) => l.id)
    );
    return HSK1_OFFICIAL_GRAMMAR.filter((g) => doneIds.has(g.lessonId)).length;
  }, [data.lessonProgress, data.grammarDrillsDone, data.lessonStages, hydrated]);

  const chaptersDoneCount = useMemo(() => {
    if (!hydrated) return 0;
    return HSK1_STORYBOOK.filter((c) => data.completedChapters.includes(c.id)).length;
  }, [data.completedChapters, hydrated]);

  const examPassed = useMemo(() => {
    if (!hydrated) return false;
    return data.examAttempts.some((a) => a.hskLevel === 1 && a.passed);
  }, [data.examAttempts, hydrated]);

  const nextLesson = useMemo(() => {
    if (!hydrated) return HSK1_DAILY_LESSONS[0];
    return (
      HSK1_DAILY_LESSONS.find((l) => !data.lessonProgress[l.id]?.completed) ??
      HSK1_DAILY_LESSONS[0]
    );
  }, [data.lessonProgress, hydrated]);

  const filteredGrammar = useMemo(() => {
    const q = grammarSearch.trim().toLowerCase();
    if (!q) return HSK1_OFFICIAL_GRAMMAR;
    return HSK1_OFFICIAL_GRAMMAR.filter(
      (g) =>
        g.titleAr.toLowerCase().includes(q) ||
        g.titleZh.toLowerCase().includes(q) ||
        g.categoryAr.toLowerCase().includes(q) ||
        g.pattern.toLowerCase().includes(q) ||
        g.explanationAr.toLowerCase().includes(q)
    );
  }, [grammarSearch]);

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <PartTabsBar active="hsk1" />

      {/* Level Definition & Interactive Objectives Checklist (✓) */}
      <LevelOverviewCard
        levelKey="1"
        levelNumberLabel="المستوى ١"
        metrics={{
          wordsDone: wordsLearnedCount,
          wordsTotal: 500,
          charsDone: charsMasteredCount,
          charsTotal: 300,
          grammarDone: grammarMasteredCount,
          grammarTotal: 48,
          lessonsDone: completedDays,
          lessonsTotal: HSK1_DAILY_LESSONS.length,
          chaptersDone: chaptersDoneCount,
          chaptersTotal: HSK1_STORYBOOK.length,
          examPassed,
        }}
        primaryCta={
          <div className="flex flex-wrap gap-2.5">
            <Link
              href={`/learn/${nextLesson.id}`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C83E2B] text-white font-bold text-sm hover:bg-[#A63020] seal-shadow"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>ابدأ اليوم {nextLesson.dayNumber}: {nextLesson.titleAr}</span>
            </Link>
            <Link
              href="/exam"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-sm font-semibold text-[#1C1917] hover:bg-[#F3EDE3]"
            >
              <span>الاختبار الشامل لـ HSK 1</span>
            </Link>
          </div>
        }
      />

      {/* 3-Tab Switcher: 25 Daily Lessons | Level 1 Storybook | 48 Official Grammar Points */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-[#F3EDE3] border border-[#E7E0D5]">
        <button
          type="button"
          onClick={() => setTab('lessons')}
          className={`flex-1 min-w-[200px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all ${
            tab === 'lessons' ? 'bg-white text-[#C83E2B] shadow-sm' : 'text-[#57534E] hover:text-[#1C1917]'
          }`}
        >
          <Calendar className="h-4 w-4" />
          <span>خطة الدروس (25 يوماً · 8 وحدات · 500 كلمة)</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('storybook')}
          className={`flex-1 min-w-[180px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all ${
            tab === 'storybook' ? 'bg-white text-[#1D7A63] shadow-sm' : 'text-[#57534E] hover:text-[#1C1917]'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>كتاب المستوى الأول ({HSK1_STORYBOOK.length} فصول)</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('grammar')}
          className={`flex-1 min-w-[180px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all ${
            tab === 'grammar' ? 'bg-white text-[#1D4ED8] shadow-sm' : 'text-[#57534E] hover:text-[#1C1917]'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>دليل الـ 48 قاعدة الرسمية</span>
        </button>
      </div>

      {/* TAB 1: 8 Units × 25 Structured Days */}
      {tab === 'lessons' && (
        <div className="space-y-6">
          {HSK1_UNITS.map((unit) => {
            const Icon = UNIT_ICONS[unit.iconName] ?? Clock;
            const unitDays = HSK1_DAILY_LESSONS.filter((l) => l.unitId === unit.id);
            const unitDone = hydrated
              ? unitDays.filter((l) => data.lessonProgress[l.id]?.completed).length
              : 0;
            return (
              <section key={unit.id} className="paper-card p-5 sm:p-6 bg-white space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E7E0D5] pb-4">
                  <div className="flex items-start gap-3.5">
                    <div
                      className="h-11 w-11 rounded-2xl flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: unit.color }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-[#78716C]">الوحدة {unit.id}</span>
                        <span dir="ltr" className="font-zh text-xs font-bold text-[#57534E] bg-[#F3EDE3] px-2 py-0.5 rounded-md">
                          {unit.titleZh}
                        </span>
                      </div>
                      <h2 className="text-lg font-bold text-[#1C1917] mt-0.5">{unit.titleAr}</h2>
                      <p className="text-xs text-[#57534E] mt-0.5">{unit.descriptionAr}</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#1D7A63]" suppressHydrationWarning>
                    {unitDone} / {unitDays.length} أيام مكتملة
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {unitDays.map((lesson) => {
                    const prog = hydrated ? data.lessonProgress[lesson.id] : undefined;
                    const done = Boolean(prog?.completed);
                    const stagesDone = hydrated ? (data.lessonStages[lesson.id] ?? []) : [];

                    return (
                      <div
                        key={lesson.id}
                        className={`rounded-2xl p-4 border flex flex-col justify-between gap-4 transition-all ${
                          done
                            ? 'bg-[#E8F4F0]/55 border-[#1D7A63]/30'
                            : 'bg-[#FAF7F2] border-[#E7E0D5] hover:bg-white hover:border-[#C83E2B]'
                        }`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2.5 py-0.5 rounded-lg bg-[#1C1917] text-white text-[11px] font-bold">
                              اليوم {lesson.dayNumber}
                            </span>
                            <span className="text-[11px] font-semibold text-[#78716C]">
                              {lesson.wordIds.length} كلمة · ~{lesson.estimatedMinutes ?? 40} د
                            </span>
                          </div>

                          <div>
                            <p dir="ltr" className="font-zh text-xl font-bold text-[#1C1917] text-right">
                              {lesson.titleZh}
                            </p>
                            <h3 className="text-sm font-bold text-[#1C1917] mt-0.5">{lesson.titleAr}</h3>
                            <p className="text-xs text-[#57534E] mt-1 leading-relaxed">{lesson.subtitleAr}</p>
                          </div>

                          {/* 7-Stage Progress Chips */}
                          <div className="flex flex-wrap gap-1">
                            {STAGE_PILLS.map((st) => {
                              const stDone = done || stagesDone.includes(st.key);
                              return (
                                <span
                                  key={st.key}
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                    stDone
                                      ? 'bg-[#1D7A63] text-white'
                                      : 'bg-white border border-[#E7E0D5] text-[#78716C]'
                                  }`}
                                >
                                  {st.label}
                                </span>
                              );
                            })}
                          </div>

                          {/* Quick Word Preview */}
                          <div className="flex flex-wrap gap-1.5">
                            {lesson.wordIds.slice(0, 4).map((wid) => {
                              const w = ALL_VOCAB_BY_ID[wid];
                              if (!w) return null;
                              return (
                                <button
                                  key={w.id}
                                  type="button"
                                  onClick={() => openWordById(w.id)}
                                  className="px-2 py-0.5 rounded bg-white border border-[#E7E0D5] hover:border-[#C83E2B] text-xs cursor-pointer"
                                >
                                  <ToneText text={w.hanzi} tones={w.tones} className="font-semibold" />
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <Link
                          href={`/learn/${lesson.id}`}
                          className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                            done
                              ? 'bg-[#1D7A63] text-white hover:bg-[#166250]'
                              : 'bg-[#C83E2B] text-white hover:bg-[#A63020]'
                          }`}
                        >
                          {done && <CheckCircle2 className="h-4 w-4" />}
                          <span>{done ? `مراجعة اليوم ${lesson.dayNumber}` : `ابدأ اليوم ${lesson.dayNumber}`}</span>
                          <ArrowLeft className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* TAB 2: Level 1 Graded Storybook */}
      {tab === 'storybook' && (
        <LevelBookReader
          bookTitleAr="رحلة طالب في بكين"
          bookTitleZh="北京留学日记"
          chapters={HSK1_STORYBOOK}
        />
      )}

      {/* TAB 3: Complete Official 48 HSK 1 Grammar Guide */}
      {tab === 'grammar' && (
        <section className="paper-card p-5 sm:p-6 bg-white space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E7E0D5] pb-4">
            <div>
              <h2 className="text-lg font-bold text-[#1C1917]">دليل الـ 48 قاعدة الرسمية (GF0025-2021)</h2>
              <p className="text-xs text-[#57534E] mt-0.5">
                جميع قواعد المستوى الأول مرتّبة ومشروحة بالعربية مع الأخطاء الشائعة ورابط مباشر للدرس التطبيقي.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="h-4 w-4 text-[#78716C] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={grammarSearch}
                onChange={(e) => setGrammarSearch(e.target.value)}
                placeholder="ابحث في القواعد (مثال: 比 أو 了 أو سؤال)..."
                className="w-full pr-9 pl-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-xs focus:outline-none focus:border-[#C83E2B]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredGrammar.map((g) => (
              <div key={g.officialNo} className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-2.5 flex flex-col">
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                  <span className="px-2 py-0.5 rounded bg-[#1D7A63] text-white">قاعدة #{g.officialNo}</span>
                  <span className="text-[#78716C]">{g.groupAr} · {g.categoryAr}</span>
                </div>
                <h3 className="text-sm font-bold text-[#1C1917]">{g.titleAr}</h3>
                <p dir="ltr" className="text-xs font-bold text-[#C83E2B] bg-white px-3 py-1.5 rounded-lg border border-[#E7E0D5] text-right">
                  {g.pattern}
                </p>
                <p className="text-xs text-[#57534E] leading-relaxed">{g.explanationAr}</p>
                <div className="p-2.5 rounded-xl bg-[#FBF2E6] border border-[#D9822B]/25 text-[11px] space-y-1">
                  <p className="font-zh text-[#C83E2B]">❌ {g.mistakeWrong}</p>
                  <p className="font-zh text-[#1D7A63] font-bold">✅ {g.mistakeRight}</p>
                </div>
                {g.examples[0] && (
                  <div className="flex items-center justify-between gap-2 bg-white p-2.5 rounded-xl border border-[#E7E0D5]">
                    <div className="text-xs min-w-0">
                      <p dir="ltr" className="font-zh font-bold text-[#1C1917] text-right truncate">{g.examples[0].hanzi}</p>
                      <p className="text-[#78716C] truncate">{g.examples[0].arabic}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakChinese(g.examples[0].hanzi)}
                      className="h-8 w-8 rounded-lg bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center shrink-0 cursor-pointer"
                      aria-label="نطق المثال"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
                <Link
                  href={`/learn/${g.lessonId}`}
                  className="mt-auto pt-1 text-xs font-bold text-[#1D4ED8] hover:underline inline-flex items-center gap-1"
                >
                  <span>تدرّب عليها داخل الدرس (فيديو + تمارين)</span>
                  <ArrowLeft className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
