'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Handshake,
  MapPin,
  Play,
  Sun,
  Users,
  Utensils,
} from 'lucide-react';
import { HSK1_UNITS } from '@/data/lessons';
import { HSK1_DAILY_LESSONS, ALL_VOCAB_BY_ID } from '@/data/catalog';
import { useLearning } from '@/lib/store';
import { usePlecoPopup } from '@/components/PlecoPopup';
import { ToneText } from '@/components/ToneText';
import { PartTabsBar } from '@/components/PartTabsBar';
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
  { key: 'speaking', label: 'تحدث' },
  { key: 'writing', label: 'كتابة' },
  { key: 'grammar', label: 'قواعد' },
  { key: 'exam', label: 'امتحان' },
];

export default function Hsk1DailyPlanPage() {
  const { data, hydrated } = useLearning();
  const { openWordById } = usePlecoPopup();

  const completedDays = useMemo(() => {
    if (!hydrated) return 0;
    return HSK1_DAILY_LESSONS.filter((l) => data.lessonProgress[l.id]?.completed).length;
  }, [data.lessonProgress, hydrated]);

  const hsk1HoursLogged = useMemo(() => {
    if (!hydrated) return '0.0';
    const mins = data.studySessions
      .filter((s) => s.hskLevel === 1)
      .reduce((acc, s) => acc + s.durationMinutes, 0);
    return (mins / 60).toFixed(1);
  }, [data.studySessions, hydrated]);

  const nextLesson = useMemo(() => {
    if (!hydrated) return HSK1_DAILY_LESSONS[0];
    return (
      HSK1_DAILY_LESSONS.find((l) => !data.lessonProgress[l.id]?.completed) ??
      HSK1_DAILY_LESSONS[0]
    );
  }, [data.lessonProgress, hydrated]);

  const progressPct = Math.round((completedDays / HSK1_DAILY_LESSONS.length) * 100);

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <PartTabsBar active="hsk1" />

      {/* HSK 1 Header Summary */}
      <section className="paper-card p-6 bg-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-bold text-[#1D7A63]">
            <span className="h-2 w-2 rounded-full bg-[#1D7A63]" />
            <span>الجزء الثاني · خطة HSK 1 المقسّمة على 18 يوماً</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1917]">
            المستوى الأول HSK 1 (النظام الجديد 3.0)
          </h1>
          <p className="text-sm text-[#57534E] leading-relaxed">
            كل يوم يضم درساً متكاملاً من <strong>6 مراحل منظمة</strong>: الكلمات ← الجمل بنطق صيني أصلي ← التحدث (تسجيل صوت أو فيديو مع مقارنة وتقييم) ← الكتابة بالحركات ← القواعد ← المراجعة والامتحان النهائي.
          </p>
          <div className="pt-1 flex flex-wrap gap-2.5">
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
        </div>

        <div className="shrink-0 w-full lg:w-64 p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-3">
          <div className="flex items-center justify-between text-sm font-bold">
            <span className="text-[#1C1917]">إنجاز الأيام</span>
            <span className="text-[#C83E2B]" suppressHydrationWarning>{progressPct}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-[#E7E0D5] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#C83E2B] transition-all duration-500"
              style={{ width: `${Math.max(progressPct, completedDays > 0 ? 5 : 0)}%` }}
            />
          </div>
          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="p-2.5 rounded-xl bg-white border border-[#E7E0D5]">
              <p className="text-lg font-bold text-[#1C1917]" suppressHydrationWarning>
                {completedDays} / {HSK1_DAILY_LESSONS.length}
              </p>
              <p className="text-[11px] text-[#78716C]">يوم مكتمل</p>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-[#E7E0D5]">
              <p className="text-lg font-bold text-[#1D7A63]" suppressHydrationWarning>
                {hsk1HoursLogged} س
              </p>
              <p className="text-[11px] text-[#78716C]">من {hydrated ? data.profile.targetHsk1Hours : 60} س</p>
            </div>
          </div>
        </div>
      </section>

      {/* 6 Units × 3 Days = 18 Structured Days */}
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

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                            ~{lesson.estimatedMinutes ?? 35} دقيقة
                          </span>
                        </div>

                        <div>
                          <p dir="ltr" className="font-zh text-xl font-bold text-[#1C1917] text-right">
                            {lesson.titleZh}
                          </p>
                          <h3 className="text-sm font-bold text-[#1C1917] mt-0.5">{lesson.titleAr}</h3>
                          <p className="text-xs text-[#57534E] mt-1 leading-relaxed">{lesson.subtitleAr}</p>
                        </div>

                        {/* 6-Stage Mini Progress Chips */}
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
    </div>
  );
}
