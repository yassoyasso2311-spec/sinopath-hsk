'use client';

import React, { Suspense, use } from 'react';
import Link from 'next/link';
import { ArrowRight, Layers } from 'lucide-react';
import { HSK_LEVEL_BY_KEY } from '@/data/hsk-roadmap';
import { PartTabsBar } from '@/components/PartTabsBar';
import { LevelOverviewCard } from '@/components/LevelOverviewCard';
import { OfficialSyllabusExplorer } from '@/components/OfficialSyllabusExplorer';

const VALID_LEVELS = new Set(['2', '3', '4', '5', '6', '7-9']);

function UnifiedLevelInner({ params }: { params: Promise<{ level: string }> }) {
  const { level } = use(params);
  const key = VALID_LEVELS.has(level) ? (level as '2' | '3' | '4' | '5' | '6' | '7-9') : null;
  const info = key ? HSK_LEVEL_BY_KEY[key] : null;

  if (!key || !info) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#1C1917]">المستوى غير موجود</h1>
        <Link
          href="/roadmap"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C83E2B] text-white text-sm font-bold"
        >
          <ArrowRight className="h-4 w-4" />
          <span>العودة للخريطة العامة</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <PartTabsBar active="other" />

      <LevelOverviewCard
        levelKey={key}
        levelNumberLabel={key === '7-9' ? 'المستويات ٧–٩' : `المستوى ${key}`}
        metrics={{
          wordsDone: 0,
          wordsTotal: info.newWords,
          charsDone: 0,
          charsTotal: info.newChars,
          grammarDone: 0,
          grammarTotal: info.newGrammar,
          lessonsDone: 0,
          lessonsTotal: info.estimatedDays,
          chaptersDone: 0,
          chaptersTotal: 4,
          examPassed: false,
        }}
        primaryCta={
          <Link
            href="/roadmap"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-xs sm:text-sm font-bold text-[#1C1917] hover:bg-[#F3EDE3]"
          >
            <ArrowRight className="h-4 w-4" />
            <span>العودة للخريطة العامة (HSK 1–9)</span>
          </Link>
        }
      />

      {/* Uniform Planned Units Blueprint */}
      <section className="paper-card p-5 sm:p-6 bg-white space-y-4">
        <div className="flex items-center gap-2 border-b border-[#E7E0D5] pb-3">
          <Layers className="h-5 w-5 text-[#C83E2B]" />
          <div>
            <h2 className="text-lg font-bold text-[#1C1917]">
              خطة الوحدات والدروس المقترحة لمستوى {info.band} (بنفس نهج HSK 1)
            </h2>
            <p className="text-xs text-[#78716C]">
              كل درس يتبع الـ 7 مراحل الموحدة: الكلمات ← الجمل ← القواعد (فيديو + تدريبات) ← الكتابة ← التحدث ← الحوار ← المراجعة والامتحان الشامل.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {info.unitPreviewTitlesAr.map((unitTitle, idx) => (
            <div key={unitTitle} className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-1.5">
              <span className="text-[11px] font-bold text-[#1D7A63]">الوحدة {idx + 1}</span>
              <p className="text-sm font-bold text-[#1C1917]">{unitTitle}</p>
              <p className="text-[11px] text-[#78716C]">
                ~{Math.round(info.newWords / info.unitPreviewTitlesAr.length)} كلمة رسمية · ~{Math.round(info.newGrammar / info.unitPreviewTitlesAr.length)} قاعدة
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Full Official GF0025-2021 Dataset Explorer */}
      <OfficialSyllabusExplorer
        levelKey={key}
        grammarVideoId={key === '3' ? '8XhJY7cm-Oo' : key === '2' ? 'lfZmDXl3KqU' : undefined}
        grammarVideoTitle={
          key === '3'
            ? 'شرح جميع قواعد HSK 3 بالعربي'
            : key === '2'
            ? 'شرح جميع قواعد HSK 2 بالعربي'
            : undefined
        }
        grammarVideoChannel={key === '3' || key === '2' ? 'صيني عمرو النجار' : undefined}
      />
    </div>
  );
}

export default function UnifiedLevelPage({ params }: { params: Promise<{ level: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto p-10 text-center text-sm text-[#78716C]">
          جارٍ تحميل بيانات المستوى الرسمية...
        </div>
      }
    >
      <UnifiedLevelInner params={params} />
    </Suspense>
  );
}
