'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Compass,
  Info,
  Layers,
  Sparkles,
} from 'lucide-react';
import { HSK_OFFICIAL_LEVELS } from '@/data/hsk-roadmap';
import { HSK1_DAILY_LESSONS, HSK2_DAILY_LESSONS } from '@/data/catalog';
import { HIGHER_LEVEL_LESSON_IDS_BY_KEY, type HigherLevelKey } from '@/data/higher-levels';
import { useLearning } from '@/lib/store';
import { PartTabsBar } from '@/components/PartTabsBar';

const STAGES = [
  {
    id: 'elementary' as const,
    titleAr: 'المرحلة الابتدائية (HSK 1–3)',
    descGfAr: 'التأسيس الصوتي والكتابي والتواصل اليومي المستقل — 2,245 كلمة و900 رمز و211 قاعدة.',
    descCtiAr: 'التأسيس الصوتي والكتابي والتواصل اليومي المستقل — 1,000 كلمة و655 رمزاً و244 قاعدة (دليل CTI).',
  },
  {
    id: 'intermediate' as const,
    titleAr: 'المرحلة المتوسطة (HSK 4–6)',
    descGfAr: 'الدراسة الجامعية والعمل المهني وفهم الإعلام الصيني — حتى 5,456 كلمة و1,800 رمز و425 قاعدة.',
    descCtiAr: 'الدراسة الجامعية والعمل المهني وفهم الإعلام الصيني — حتى 5,400 كلمة و1,940 رمزاً و470 قاعدة (دليل CTI).',
  },
  {
    id: 'advanced' as const,
    titleAr: 'المرحلة المتقدمة (HSK 7–9)',
    descGfAr: 'الإتقان الأكاديمي والترجمة التحريرية والفورية — 11,092 كلمة و3,000 رمز و573 قاعدة.',
    descCtiAr: 'الإتقان الأكاديمي والترجمة التحريرية والفورية — 11,000 كلمة و3,088 رمزاً و593 قاعدة (دليل CTI).',
  },
];

export default function GlobalRoadmapPage() {
  const { data, hydrated } = useLearning();
  const [standardMode, setStandardMode] = useState<'gf2021' | 'cti2025'>('gf2021');

  const hsk1Done = useMemo(
    () => (hydrated ? HSK1_DAILY_LESSONS.filter((l) => data.lessonProgress[l.id]?.completed).length : 0),
    [data.lessonProgress, hydrated]
  );
  const hsk2Done = useMemo(
    () => (hydrated ? HSK2_DAILY_LESSONS.filter((l) => data.lessonProgress[l.id]?.completed).length : 0),
    [data.lessonProgress, hydrated]
  );
  const higherProgressByKey = useMemo(() => {
    const out: Record<HigherLevelKey, number> = { '3': 0, '4': 0, '5': 0, '6': 0, '7-9': 0 };
    if (!hydrated) return out;
    (Object.keys(HIGHER_LEVEL_LESSON_IDS_BY_KEY) as HigherLevelKey[]).forEach((k) => {
      const ids = HIGHER_LEVEL_LESSON_IDS_BY_KEY[k];
      const done = ids.filter((id) => data.lessonProgress[id]?.completed).length;
      out[k] = ids.length > 0 ? Math.round((done / ids.length) * 100) : 0;
    });
    return out;
  }, [data.lessonProgress, hydrated]);

  const totalHoursLogged = useMemo(() => {
    if (!hydrated) return 0;
    return Math.round((data.studySessions.reduce((a, b) => a + b.durationMinutes, 0) / 60) * 10) / 10;
  }, [data.studySessions, hydrated]);

  const totalWordsTarget = standardMode === 'gf2021' ? 11092 : 11000;
  const totalCharsTarget = standardMode === 'gf2021' ? 3000 : 3088;
  const totalGrammarTarget = standardMode === 'gf2021' ? 573 : 593;

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <PartTabsBar active="roadmap" />

      {/* Hero Header */}
      <section className="paper-card p-6 bg-white space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1D7A63]">
              <Compass className="h-4 w-4" />
              <span>مسار مستقل خارج المستويات · النظام العالمي HSK 3.0</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1917]">
              الخريطة العامة لتعلّم اللغة الصينية (HSK 1 حتى HSK 9)
            </h1>
            <p className="text-sm text-[#57534E] leading-relaxed">
              تمنحك هذه الخريطة رؤية شاملة للرحلة الكاملة من الصفر وحتى الطلاقة الأكاديمية والترجمة. تتّبع جميع المستويات في <strong>داو سينو DaoSino</strong> نفس الهيكل الموحّد: تعريف المستوى وأهدافه بعلامة (✓) ← دروس يومية من 7 مراحل (كلمات، جمل، قواعد بالفيديو والتدريبات، كتابة، تحدث، حوار، مراجعة وامتحان شامل) ← كتاب قراءة متدرّج.
            </p>
          </div>

          <div className="shrink-0 p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-2.5 min-w-[230px]">
            <p className="text-xs font-bold text-[#78716C]">إجمالي المرجع المختار:</p>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2 rounded-xl bg-white border border-[#E7E0D5]">
                <p className="text-sm font-bold text-[#C83E2B]">{totalWordsTarget.toLocaleString('en-US')}</p>
                <p className="text-[10px] text-[#78716C]">كلمة</p>
              </div>
              <div className="p-2 rounded-xl bg-white border border-[#E7E0D5]">
                <p className="text-sm font-bold text-[#1D4ED8]">{totalCharsTarget.toLocaleString('en-US')}</p>
                <p className="text-[10px] text-[#78716C]">رمز</p>
              </div>
              <div className="p-2 rounded-xl bg-white border border-[#E7E0D5]">
                <p className="text-sm font-bold text-[#1D7A63]">{totalGrammarTarget}</p>
                <p className="text-[10px] text-[#78716C]">قاعدة</p>
              </div>
            </div>
            <p className="text-[11px] text-[#57534E] text-center" suppressHydrationWarning>
              ساعاتك المسجلة: <strong className="text-[#1D7A63]">{totalHoursLogged} س</strong> من 1,000 س
            </p>
          </div>
        </div>

        {/* Standard Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E7E0D5]">
          <div className="inline-flex p-1 rounded-xl bg-[#F3EDE3] border border-[#E7E0D5]">
            <button
              type="button"
              onClick={() => setStandardMode('gf2021')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                standardMode === 'gf2021' ? 'bg-[#1C1917] text-white' : 'text-[#57534E]'
              }`}
            >
              معيار GF0025-2021 الشامل (المعتمد هنا)
            </button>
            <button
              type="button"
              onClick={() => setStandardMode('cti2025')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                standardMode === 'cti2025' ? 'bg-[#1D4ED8] text-white' : 'text-[#57534E]'
              }`}
            >
              دليل الامتحان CTI 2025/2026
            </button>
          </div>

          <p className="text-xs text-[#57534E] inline-flex items-center gap-1.5">
            <Info className="h-3.5 w-3.5 text-[#1D4ED8]" />
            <span>
              {standardMode === 'gf2021'
                ? 'يشمل 500 كلمة و300 رمز و48 قاعدة في HSK 1 (الأوسع والأشمل).'
                : 'الحد الأدنى لدليل الاختبار الحديث الصادر نوفمبر 2025 / المطبّق في 2026.'}
            </span>
          </p>
        </div>
      </section>

      {/* 3 Stages × All 9 Levels */}
      <div className="space-y-6">
        {STAGES.map((stage) => {
          const levels = HSK_OFFICIAL_LEVELS.filter((l) => l.stage === stage.id);
          return (
            <section key={stage.id} className="paper-card p-5 sm:p-6 bg-white space-y-4">
              <div className="border-b border-[#E7E0D5] pb-3">
                <h2 className="text-lg font-bold text-[#1C1917]">{stage.titleAr}</h2>
                <p className="text-xs text-[#78716C] mt-0.5">
                  {standardMode === 'gf2021' ? stage.descGfAr : stage.descCtiAr}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {levels.map((lvl) => {
                  const displayWords = standardMode === 'gf2021' ? lvl.cumWords : lvl.ctiCumWords;
                  const displayChars = standardMode === 'gf2021' ? lvl.cumChars : lvl.ctiCumChars;
                  const displayGrammar = standardMode === 'gf2021' ? lvl.cumGrammar : lvl.ctiCumGrammar;
                  const levelProgress =
                    lvl.key === '1'
                      ? Math.round((hsk1Done / HSK1_DAILY_LESSONS.length) * 100)
                      : lvl.key === '2'
                      ? Math.round((hsk2Done / HSK2_DAILY_LESSONS.length) * 100)
                      : higherProgressByKey[lvl.key as HigherLevelKey] ?? 0;

                  return (
                    <div
                      key={lvl.key}
                      className="rounded-2xl p-4 border border-[#E7E0D5] bg-[#FAF7F2] hover:bg-white hover:border-[#C83E2B] transition-all flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="px-2.5 py-1 rounded-lg text-white text-xs font-bold"
                            style={{ backgroundColor: lvl.accentColor }}
                          >
                            {lvl.band}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              lvl.status === 'full'
                                ? 'bg-[#E8F4F0] text-[#1D7A63]'
                                : lvl.status === 'starter'
                                ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                                : 'bg-white border border-[#E7E0D5] text-[#57534E]'
                            }`}
                          >
                            {lvl.status === 'full'
                              ? `منهج كامل ${lvl.estimatedDays} يوماً`
                              : lvl.status === 'starter'
                              ? '12 يوماً + القائمة الكاملة'
                              : 'المنهج الرسمي الكامل'}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-base font-bold text-[#1C1917]">{lvl.titleAr}</h3>
                          <p className="text-[11px] font-semibold text-[#78716C]">CEFR {lvl.cefr} · هدف {lvl.targetHours} ساعة تراكمية</p>
                          <p className="text-xs text-[#57534E] mt-1.5 leading-relaxed line-clamp-3">
                            {lvl.definitionAr}
                          </p>
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E7E0D5] text-center text-[11px]">
                          <div className="p-2 rounded-xl bg-white border border-[#E7E0D5]">
                            <p className="font-bold text-[#1C1917]">{displayWords.toLocaleString('en-US')}</p>
                            <p className="text-[#78716C]">كلمة تراكمية</p>
                          </div>
                          <div className="p-2 rounded-xl bg-white border border-[#E7E0D5]">
                            <p className="font-bold text-[#1C1917]">{displayChars.toLocaleString('en-US')}</p>
                            <p className="text-[#78716C]">رمز تراكمي</p>
                          </div>
                          <div className="p-2 rounded-xl bg-white border border-[#E7E0D5]">
                            <p className="font-bold text-[#1D7A63]">{displayGrammar}</p>
                            <p className="text-[#78716C]">قاعدة</p>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-bold">
                            <span className="text-[#57534E]">تقدمك الحالي</span>
                            <span className="text-[#1D7A63]" suppressHydrationWarning>{levelProgress}%</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-[#E7E0D5] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#1D7A63]"
                              style={{ width: `${Math.max(levelProgress, 0)}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <Link
                        href={lvl.href}
                        className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-opacity hover:opacity-90"
                        style={{ backgroundColor: lvl.accentColor }}
                      >
                        {lvl.status === 'full' ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : lvl.status === 'starter' ? (
                          <Sparkles className="h-4 w-4" />
                        ) : (
                          <BookOpen className="h-4 w-4" />
                        )}
                        <span>
                          {lvl.status === 'full'
                            ? `ادخل إلى ${lvl.band} (${lvl.estimatedDays} يوماً)`
                            : lvl.status === 'starter'
                            ? `ادخل إلى ${lvl.band}`
                            : `استعرض منهج ${lvl.band} الرسمي`}
                        </span>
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

      {/* Unified Blueprint Explanation */}
      <section className="paper-card p-5 sm:p-6 bg-[#FAF7F2] border border-[#E7E0D5] space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[#1C1917]">
          <Layers className="h-4 w-4 text-[#C83E2B]" />
          <span>البنية الموحدة لجميع المستويات داخل داو سينو DaoSino (HSK 1 حتى HSK 9)</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 text-center text-xs font-bold">
          {[
            '١. الكلمات بالنطق الأصلي',
            '٢. الجمل التطبيقية',
            '٣. القواعد (فيديو + تدريبات)',
            '٤. الكتابة بالحركات',
            '٥. التحدث والمقارنة',
            '٦. الحوار التطبيقي',
            '٧. المراجعة والامتحان الشامل',
          ].map((label) => (
            <div key={label} className="p-3 rounded-xl bg-white border border-[#E7E0D5] text-[#1C1917]">
              {label}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
