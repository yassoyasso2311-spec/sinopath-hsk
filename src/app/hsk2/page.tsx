'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  Compass,
  Play,
  Sparkles,
  Train,
} from 'lucide-react';
import { HSK2_UNITS } from '@/data/hsk2';
import { HSK2_DAILY_LESSONS, ALL_VOCAB_BY_ID } from '@/data/catalog';
import { HSK2_STORYBOOK } from '@/data/storybooks';
import { useLearning } from '@/lib/store';
import { usePlecoPopup } from '@/components/PlecoPopup';
import { ToneText } from '@/components/ToneText';
import { PartTabsBar } from '@/components/PartTabsBar';
import { LevelOverviewCard } from '@/components/LevelOverviewCard';
import { LevelBookReader } from '@/components/LevelBookReader';
import { OfficialSyllabusExplorer } from '@/components/OfficialSyllabusExplorer';
import type { LessonStageKey } from '@/types/learning';

const UNIT_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Compass,
  Sparkles,
  Briefcase,
  Train,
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

export default function Hsk2Page() {
  const { data, hydrated } = useLearning();
  const { openWordById } = usePlecoPopup();

  const [tab, setTab] = useState<'lessons' | 'storybook' | 'syllabus'>('lessons');

  const completedHsk2 = useMemo(() => {
    if (!hydrated) return 0;
    return HSK2_DAILY_LESSONS.filter((l) => data.lessonProgress[l.id]?.completed).length;
  }, [data.lessonProgress, hydrated]);

  const wordsLearnedCount = useMemo(() => {
    if (!hydrated) return 0;
    const set = new Set<string>();
    HSK2_DAILY_LESSONS.forEach((l) => {
      if (data.lessonProgress[l.id]?.completed) {
        l.wordIds.forEach((id) => set.add(id));
      }
    });
    return set.size;
  }, [data.lessonProgress, hydrated]);

  const chaptersDone = useMemo(() => {
    if (!hydrated) return 0;
    return HSK2_STORYBOOK.filter((c) => data.completedChapters.includes(c.id)).length;
  }, [data.completedChapters, hydrated]);

  const nextLesson = useMemo(() => {
    if (!hydrated) return HSK2_DAILY_LESSONS[0];
    return (
      HSK2_DAILY_LESSONS.find((l) => !data.lessonProgress[l.id]?.completed) ??
      HSK2_DAILY_LESSONS[0]
    );
  }, [data.lessonProgress, hydrated]);

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <PartTabsBar active="hsk2" />

      {/* Level 2 Definition & Interactive Objectives Checklist (✓) */}
      <LevelOverviewCard
        levelKey="2"
        levelNumberLabel="المستوى ٢"
        metrics={{
          wordsDone: wordsLearnedCount,
          wordsTotal: 772,
          charsDone: 0,
          charsTotal: 300,
          grammarDone: completedHsk2 * 6,
          grammarTotal: 82,
          lessonsDone: completedHsk2,
          lessonsTotal: HSK2_DAILY_LESSONS.length,
          chaptersDone,
          chaptersTotal: HSK2_STORYBOOK.length,
          examPassed: hydrated && data.examAttempts.some((a) => a.hskLevel === 2 && a.passed),
        }}
        primaryCta={
          <Link
            href={`/learn/${nextLesson.id}`}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1D4ED8] text-white font-bold text-sm hover:bg-[#1E40AF]"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>ابدأ اليوم {nextLesson.dayNumber}: {nextLesson.titleAr}</span>
          </Link>
        }
      />

      {/* 3-Tab Switcher */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-[#F3EDE3] border border-[#E7E0D5]">
        <button
          type="button"
          onClick={() => setTab('lessons')}
          className={`flex-1 min-w-[190px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all ${
            tab === 'lessons' ? 'bg-white text-[#1D4ED8] shadow-sm' : 'text-[#57534E] hover:text-[#1C1917]'
          }`}
        >
          <Calendar className="h-4 w-4" />
          <span>الدروس اليومية ({HSK2_DAILY_LESSONS.length} يوماً · {HSK2_UNITS.length} وحدات)</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('storybook')}
          className={`flex-1 min-w-[180px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all ${
            tab === 'storybook' ? 'bg-white text-[#1D7A63] shadow-sm' : 'text-[#57534E] hover:text-[#1C1917]'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>كتاب المستوى الثاني ({HSK2_STORYBOOK.length} فصول)</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('syllabus')}
          className={`flex-1 min-w-[200px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all ${
            tab === 'syllabus' ? 'bg-white text-[#C83E2B] shadow-sm' : 'text-[#57534E] hover:text-[#1C1917]'
          }`}
        >
          <Compass className="h-4 w-4" />
          <span>قائمة HSK 2 الرسمية (772 · 300 · 82)</span>
        </button>
      </div>

      {/* TAB 1: 12 Playable Daily Lessons (4 Units) */}
      {tab === 'lessons' && (
        <div className="space-y-6">
          {HSK2_UNITS.map((unit) => {
            const Icon = UNIT_ICONS[unit.iconName] ?? Compass;
            const unitLessons = HSK2_DAILY_LESSONS.filter((l) => l.unitId === unit.id);
            return (
              <section key={unit.id} className="paper-card p-5 sm:p-6 bg-white space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E0D5] pb-4">
                  <div className="flex items-start gap-3.5">
                    <div
                      className="h-11 w-11 rounded-2xl flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: unit.color }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#78716C]">HSK 2 · الوحدة {unit.id}</span>
                        <span dir="ltr" className="font-zh text-xs font-semibold text-[#57534E] bg-[#F3EDE3] px-2 py-0.5 rounded-md">
                          {unit.titleZh}
                        </span>
                      </div>
                      <h2 className="text-lg font-bold text-[#1C1917] mt-0.5">{unit.titleAr}</h2>
                      <p className="text-xs text-[#57534E] mt-0.5">{unit.descriptionAr}</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 rounded-lg bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E]">
                    {unit.grammarTag}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {unitLessons.map((lesson) => {
                    const done = hydrated && Boolean(data.lessonProgress[lesson.id]?.completed);
                    const stagesDone = hydrated ? (data.lessonStages[lesson.id] ?? []) : [];
                    return (
                      <div
                        key={lesson.id}
                        className={`rounded-2xl p-4 border flex flex-col justify-between gap-4 ${
                          done
                            ? 'bg-[#E8F4F0]/55 border-[#1D7A63]/30'
                            : 'bg-[#FAF7F2] border-[#E7E0D5] hover:bg-white hover:border-[#1D4ED8]'
                        }`}
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="px-2.5 py-0.5 rounded-lg bg-[#1D4ED8] text-white text-[11px] font-bold">
                              HSK 2 · اليوم {lesson.dayNumber}
                            </span>
                            <span className="text-[11px] text-[#78716C]">~{lesson.estimatedMinutes} دقيقة</span>
                          </div>
                          <p dir="ltr" className="font-zh text-xl font-bold text-[#1C1917] text-right">
                            {lesson.titleZh}
                          </p>
                          <h3 className="text-sm font-bold text-[#1C1917]">{lesson.titleAr}</h3>
                          <p className="text-xs text-[#57534E] leading-relaxed">{lesson.subtitleAr}</p>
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
                          <div className="flex flex-wrap gap-1.5">
                            {lesson.wordIds.slice(0, 4).map((wid) => {
                              const w = ALL_VOCAB_BY_ID[wid];
                              if (!w) return null;
                              return (
                                <button
                                  key={w.id}
                                  type="button"
                                  onClick={() => openWordById(w.id)}
                                  className="px-2 py-0.5 rounded bg-white border border-[#E7E0D5] hover:border-[#1D4ED8] text-xs cursor-pointer"
                                >
                                  <ToneText text={w.hanzi} tones={w.tones} className="font-semibold" />
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <Link
                          href={`/learn/${lesson.id}`}
                          className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 ${
                            done ? 'bg-[#1D7A63] text-white' : 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
                          }`}
                        >
                          {done && <CheckCircle2 className="h-4 w-4" />}
                          <span>{done ? 'مراجعة الدرس' : `ابدأ اليوم ${lesson.dayNumber}`}</span>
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

      {/* TAB 2: Level 2 Storybook */}
      {tab === 'storybook' && (
        <LevelBookReader
          bookTitleAr="آفاق جديدة في الصين"
          bookTitleZh="中国生活新篇章"
          chapters={HSK2_STORYBOOK}
        />
      )}

      {/* TAB 3: Complete Official HSK 2 Syllabus (772 words / 300 chars / 82 grammar) */}
      {tab === 'syllabus' && (
        <OfficialSyllabusExplorer
          levelKey="2"
          grammarVideoId="lfZmDXl3KqU"
          grammarVideoTitle="شرح كل قواعد المستوى الثاني HSK 2 بالعربي"
          grammarVideoChannel="أساتذة مصريون متخصصون في اللغة الصينية"
        />
      )}

      {/* Compact Banner Linking to Global HSK 1–9 Roadmap */}
      <section className="paper-card p-5 bg-[#FAF7F2] border border-[#E7E0D5] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-[#1C1917]">تريد استكشاف المستويات التالية (HSK 3 حتى HSK 9)؟</h2>
          <p className="text-xs text-[#57534E]">
            افتح الخريطة العامة المستقلة للاطلاع على كامل المعايير العالمية (11,092 كلمة · 3,000 رمز · 573 قاعدة).
          </p>
        </div>
        <Link
          href="/roadmap"
          className="px-5 py-2.5 rounded-xl bg-[#1C1917] text-white text-xs font-bold inline-flex items-center justify-center gap-2 shrink-0 hover:bg-[#3A2F2A]"
        >
          <Compass className="h-4 w-4" />
          <span>استعرض الخريطة العامة</span>
          <ArrowLeft className="h-3.5 w-3.5" />
        </Link>
      </section>
    </div>
  );
}
