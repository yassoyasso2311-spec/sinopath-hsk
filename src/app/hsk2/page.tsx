'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  Compass,
  Lock,
  Sparkles,
} from 'lucide-react';
import { HSK2_LESSONS, HSK2_UNITS, HSK_EXTENDED_ROADMAP } from '@/data/hsk2';
import { ALL_VOCAB_BY_ID } from '@/data/catalog';
import { useLearning } from '@/lib/store';
import { usePlecoPopup } from '@/components/PlecoPopup';
import { ToneText } from '@/components/ToneText';
import { PartTabsBar } from '@/components/PartTabsBar';

const UNIT_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Compass,
  Sparkles,
};

export default function Hsk2AndRoadmapPage() {
  const { data, hydrated } = useLearning();
  const { openWordById } = usePlecoPopup();

  const completedHsk2 = useMemo(() => {
    if (!hydrated) return 0;
    return HSK2_LESSONS.filter((l) => data.lessonProgress[l.id]?.completed).length;
  }, [data.lessonProgress, hydrated]);

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <PartTabsBar active="hsk2" />

      {/* HSK 2 Intro Banner */}
      <section className="paper-card p-6 bg-white flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-bold text-[#1D4ED8]">
            الجزء الثالث · المستوى الثاني HSK 2 وخريطة المستويات (HSK 3–9)
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1917]">
            المستوى الثاني HSK 2 (بداية تفاعلية من 6 أيام)
          </h1>
          <p className="text-sm text-[#57534E] leading-relaxed">
            بنفس نظام الـ 6 مراحل الكاملة (كلمات، جمل بنطق أصلي، تحدث صوت/فيديو، كتابة، قواعد، وامتحان) — ابدأ مباشرة في HSK 2 أو استعرض متطلبات المستويات التالية حتى HSK 9.
          </p>
        </div>

        <div className="shrink-0 p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] text-center min-w-[200px]">
          <p className="text-2xl font-bold text-[#1D4ED8]" suppressHydrationWarning>
            {completedHsk2} / {HSK2_LESSONS.length}
          </p>
          <p className="text-xs text-[#57534E] mt-0.5">أيام HSK 2 المكتملة</p>
          <p className="text-[11px] text-[#78716C] mt-1">1,272 كلمة تراكمية · 120 ساعة</p>
        </div>
      </section>

      {/* Playable HSK 2 Starter Units (6 Days) */}
      <div className="space-y-6">
        {HSK2_UNITS.map((unit) => {
          const Icon = UNIT_ICONS[unit.iconName] ?? Compass;
          const unitLessons = HSK2_LESSONS.filter((l) => l.unitId === unit.id);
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

      {/* Extended HSK 3-9 Roadmap */}
      <section className="paper-card p-5 sm:p-6 bg-white space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[#1C1917]">خريطة المستويات القادمة (HSK 3.0 الرسمي)</h2>
          <p className="text-xs text-[#78716C] mt-0.5">
            أعداد الكلمات والرموز والساعات المستهدفة لإتمام الكورس الكامل.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {HSK_EXTENDED_ROADMAP.map((lvl) => (
            <div
              key={lvl.level}
              className={`p-4 rounded-2xl border ${
                lvl.status === 'starter'
                  ? 'bg-[#E8F4F0]/55 border-[#1D7A63]/30'
                  : 'bg-[#FAF7F2] border-[#E7E0D5]'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-bold text-[#1C1917]">{lvl.band}</span>
                {lvl.status === 'starter' ? (
                  <span className="px-2 py-0.5 rounded bg-[#1D7A63] text-white text-[10px] font-bold">مفتوح</span>
                ) : (
                  <Lock className="h-3.5 w-3.5 text-[#78716C]" />
                )}
              </div>
              <p className="text-xs font-semibold text-[#57534E]">{lvl.titleAr}</p>
              <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-[#E7E0D5] text-center text-[11px]">
                <div>
                  <p className="font-bold text-[#1C1917]">{lvl.totalWords.toLocaleString('en-US')}</p>
                  <p className="text-[#78716C]">كلمة</p>
                </div>
                <div>
                  <p className="font-bold text-[#1C1917]">{lvl.chars.toLocaleString('en-US')}</p>
                  <p className="text-[#78716C]">رمز</p>
                </div>
                <div>
                  <p className="font-bold text-[#D9822B]">{lvl.targetHours} س</p>
                  <p className="text-[#78716C]">هدف</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
