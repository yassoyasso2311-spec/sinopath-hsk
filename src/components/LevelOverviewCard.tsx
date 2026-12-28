'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  GraduationCap,
  Info,
  Target,
} from 'lucide-react';
import { HSK_LEVEL_BY_KEY } from '@/data/hsk-roadmap';
import { useLearning } from '@/lib/store';

export interface LevelProgressMetrics {
  wordsDone: number;
  wordsTotal: number;
  charsDone: number;
  charsTotal: number;
  grammarDone: number;
  grammarTotal: number;
  lessonsDone: number;
  lessonsTotal: number;
  chaptersDone: number;
  chaptersTotal: number;
  examPassed: boolean;
}

interface LevelOverviewCardProps {
  levelKey: string;
  levelNumberLabel: string;
  metrics: LevelProgressMetrics;
  primaryCta?: React.ReactNode;
}

export function LevelOverviewCard({
  levelKey,
  levelNumberLabel,
  metrics,
  primaryCta,
}: LevelOverviewCardProps) {
  const { data, hydrated, toggleManualObjective } = useLearning();
  const [showStandardNote, setShowStandardNote] = useState(false);

  const info = HSK_LEVEL_BY_KEY[levelKey];
  if (!info) return null;

  const objectives = [
    {
      id: `${levelKey}-words`,
      label: `حفظ الكلمات الرسمية للمستوى (${info.newWords.toLocaleString('en-US')} كلمة${info.cumWords !== info.newWords ? ` · تراكمي ${info.cumWords.toLocaleString('en-US')}` : ''})`,
      autoMet: metrics.wordsDone >= metrics.wordsTotal && metrics.wordsTotal > 0,
      progress: `${metrics.wordsDone} / ${metrics.wordsTotal}`,
      pct: Math.min(100, Math.round((metrics.wordsDone / Math.max(1, metrics.wordsTotal)) * 100)),
    },
    {
      id: `${levelKey}-chars`,
      label: `إتقان الرموز الصينية (${info.newChars.toLocaleString('en-US')} رمز${info.cumChars !== info.newChars ? ` · تراكمي ${info.cumChars.toLocaleString('en-US')}` : ''})`,
      autoMet: metrics.charsDone >= metrics.charsTotal && metrics.charsTotal > 0,
      progress: `${metrics.charsDone} / ${metrics.charsTotal}`,
      pct: Math.min(100, Math.round((metrics.charsDone / Math.max(1, metrics.charsTotal)) * 100)),
    },
    {
      id: `${levelKey}-grammar`,
      label: `إتقان القواعد النحوية الرسمية (${info.newGrammar} قاعدة + التدريبات)`,
      autoMet: metrics.grammarDone >= metrics.grammarTotal && metrics.grammarTotal > 0,
      progress: `${metrics.grammarDone} / ${metrics.grammarTotal}`,
      pct: Math.min(100, Math.round((metrics.grammarDone / Math.max(1, metrics.grammarTotal)) * 100)),
    },
    {
      id: `${levelKey}-lessons`,
      label: 'إتمام الدروس اليومية والجمل التطبيقية والاستماع الأصلي',
      autoMet: metrics.lessonsDone >= metrics.lessonsTotal && metrics.lessonsTotal > 0,
      progress: `${metrics.lessonsDone} / ${metrics.lessonsTotal}`,
      pct: Math.min(100, Math.round((metrics.lessonsDone / Math.max(1, metrics.lessonsTotal)) * 100)),
    },
    {
      id: `${levelKey}-book`,
      label: 'إجراء الحوارات وقراءة فصول كتاب المستوى المتدرّج',
      autoMet: metrics.chaptersDone >= metrics.chaptersTotal && metrics.chaptersTotal > 0,
      progress: `${metrics.chaptersDone} / ${metrics.chaptersTotal}`,
      pct: Math.min(100, Math.round((metrics.chaptersDone / Math.max(1, metrics.chaptersTotal)) * 100)),
    },
    {
      id: `${levelKey}-exam`,
      label: `اجتياز الاختبار الشامل لمستوى ${info.band}`,
      autoMet: metrics.examPassed,
      progress: metrics.examPassed ? 'تم الاجتياز' : 'لم يُجتز بعد',
      pct: metrics.examPassed ? 100 : 0,
    },
  ];

  const achievedCount = objectives.filter((obj) => {
    const manual = hydrated ? Boolean(data.manualObjectives[obj.id]) : false;
    return obj.autoMet || manual;
  }).length;

  return (
    <section className="paper-card p-5 sm:p-6 bg-white space-y-5">
      {/* Header Definition */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 border-b border-[#E7E0D5] pb-5">
        <div className="space-y-2.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span
              className="px-2.5 py-1 rounded-lg text-white"
              style={{ backgroundColor: info.accentColor }}
            >
              {levelNumberLabel}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#E8F4F0] text-[#1D7A63]">
              {info.stageAr} · CEFR {info.cefr}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E]">
              معيار GF0025-2021 العالمي
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1917] flex items-center gap-2.5 flex-wrap">
            <span>{info.band} — {info.titleAr}</span>
          </h1>

          <p className="text-sm text-[#57534E] leading-relaxed">{info.definitionAr}</p>

          <div className="flex flex-wrap gap-2 pt-1">
            {info.skillsAr.map((skill, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E7E0D5] text-[#1C1917]"
              >
                <GraduationCap className="h-3.5 w-3.5 text-[#1D7A63] shrink-0" />
                <span>{skill}</span>
              </span>
            ))}
          </div>

          {primaryCta && <div className="pt-2 flex flex-wrap gap-2.5">{primaryCta}</div>}
        </div>

        {/* Summary KPI Box */}
        <div className="shrink-0 w-full lg:w-64 p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-3">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-[#1C1917] inline-flex items-center gap-1.5">
              <Target className="h-4 w-4 text-[#C83E2B]" />
              <span>أهداف المستوى المحققة</span>
            </span>
            <span className="text-[#1D7A63]" suppressHydrationWarning>
              {achievedCount} / {objectives.length}
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-[#E7E0D5] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#1D7A63] transition-all duration-500"
              style={{ width: `${Math.round((achievedCount / objectives.length) * 100)}%` }}
            />
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
            <div className="p-2 rounded-xl bg-white border border-[#E7E0D5]">
              <p className="font-bold text-[#1C1917]">{info.newWords.toLocaleString('en-US')}</p>
              <p className="text-[#78716C]">كلمة</p>
            </div>
            <div className="p-2 rounded-xl bg-white border border-[#E7E0D5]">
              <p className="font-bold text-[#1C1917]">{info.newChars.toLocaleString('en-US')}</p>
              <p className="text-[#78716C]">رمز</p>
            </div>
            <div className="p-2 rounded-xl bg-white border border-[#E7E0D5]">
              <p className="font-bold text-[#C83E2B]">{info.newGrammar}</p>
              <p className="text-[#78716C]">قاعدة</p>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive 6-Point Objectives Checklist with ✓ */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#1C1917]">
            قائمة أهداف {info.band} المطلوب تحقيقها (علّم بـ ✓ على ما أنجزته)
          </h2>
          <button
            type="button"
            onClick={() => setShowStandardNote((v) => !v)}
            className="text-xs font-semibold text-[#1D4ED8] inline-flex items-center gap-1 hover:underline cursor-pointer"
          >
            <Info className="h-3.5 w-3.5" />
            <span>مقارنة مع دليل امتحان CTI 2025/2026</span>
            {showStandardNote ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>

        {showStandardNote && (
          <div className="p-3.5 rounded-xl bg-[#EFF6FF] border border-[#1D4ED8]/20 text-xs text-[#1E3A8A] leading-relaxed">
            <strong>ملاحظة علمية دقيقة:</strong> يعتمد موقع <strong>داو سينو DaoSino</strong> على المعيار الوطني الرسمي الشامل{' '}
            <strong dir="ltr">GF0025-2021</strong> ({info.cumWords.toLocaleString('en-US')} كلمة تراكمية ·{' '}
            {info.cumChars.toLocaleString('en-US')} رمز · {info.cumGrammar} نقطة قواعد) لأنه الأشمل للمناهج، بينما
            يحدد دليل الامتحان التطبيقي الحديث (<span dir="ltr">CTI 2025/2026</span>) حدًا أدنى تراكميًا قدره{' '}
            <strong>{info.ctiCumWords.toLocaleString('en-US')}</strong> كلمة و{' '}
            <strong>{info.ctiCumChars.toLocaleString('en-US')}</strong> رمزًا و{' '}
            <strong>{info.ctiCumGrammar}</strong> بندًا نحويًا — أي أن إتقان منهجنا يغطي متطلبات الامتحان العالمي بالكامل!
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {objectives.map((obj) => {
            const manualChecked = hydrated ? Boolean(data.manualObjectives[obj.id]) : false;
            const checked = obj.autoMet || manualChecked;
            return (
              <button
                key={obj.id}
                type="button"
                onClick={() => toggleManualObjective(obj.id)}
                className={`p-3.5 rounded-2xl border text-right transition-all cursor-pointer flex items-start gap-3 ${
                  checked
                    ? 'bg-[#E8F4F0]/75 border-[#1D7A63]/35'
                    : 'bg-[#FAF7F2] border-[#E7E0D5] hover:border-[#C83E2B]'
                }`}
              >
                <span className="mt-0.5 shrink-0">
                  {checked ? (
                    <CheckCircle2 className="h-5 w-5 text-[#1D7A63]" />
                  ) : (
                    <Circle className="h-5 w-5 text-[#78716C]" />
                  )}
                </span>
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`text-xs sm:text-sm font-bold leading-snug ${
                        checked ? 'text-[#1D7A63]' : 'text-[#1C1917]'
                      }`}
                    >
                      {obj.label}
                    </span>
                    <span className="text-[11px] font-bold text-[#57534E] shrink-0" suppressHydrationWarning>
                      {obj.progress}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${checked && obj.pct < 100 ? 100 : obj.pct}%`,
                        backgroundColor: checked ? '#1D7A63' : info.accentColor,
                      }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
