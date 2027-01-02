'use client';

import React, { Suspense, use, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Compass,
  Globe,
  GraduationCap,
  Play,
  Sparkles,
  Users,
} from 'lucide-react';
import { HSK_LEVEL_BY_KEY } from '@/data/hsk-roadmap';
import {
  getHigherLevelBlueprints,
  HIGHER_LEVEL_CONFIGS,
  HIGHER_LEVEL_KEYS,
  type HigherLevelKey,
} from '@/data/higher-levels';
import { HIGHER_STORYBOOKS } from '@/data/storybooks-higher';
import { VERIFIED_ARABIC_VIDEOS } from '@/data/lessons-enrichment';
import {
  fetchSyllabusPayload,
  sliceBalanced,
  sliceLevelWordsForDay,
  toHigherVocabWord,
  type SyllabusPayload,
} from '@/lib/syllabus-lesson-builder';
import { useLearning } from '@/lib/store';
import { usePlecoPopup } from '@/components/PlecoPopup';
import { ToneText } from '@/components/ToneText';
import { PartTabsBar } from '@/components/PartTabsBar';
import { LevelOverviewCard } from '@/components/LevelOverviewCard';
import { LevelBookReader } from '@/components/LevelBookReader';
import { OfficialSyllabusExplorer } from '@/components/OfficialSyllabusExplorer';
import type { LessonStageKey } from '@/types/learning';

const VALID_LEVELS = new Set(['2', '3', '4', '5', '6', '7-9']);

const UNIT_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Compass,
  Briefcase,
  Globe,
  Sparkles,
  BookOpen,
  Users,
  Award,
  GraduationCap,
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

function LevelSwitcherStrip({ current }: { current: HigherLevelKey }) {
  return (
    <div className="overflow-x-auto pb-1">
      <div className="inline-flex p-1 rounded-2xl bg-[#F3EDE3] border border-[#E7E0D5] gap-1 min-w-max">
        {HIGHER_LEVEL_KEYS.map((k) => {
          const cfg = HIGHER_LEVEL_CONFIGS[k];
          const isActive = k === current;
          return (
            <Link
              key={k}
              href={`/levels/${k}`}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
                isActive
                  ? 'text-white shadow-sm'
                  : 'text-[#57534E] hover:text-[#1C1917] hover:bg-white/60'
              }`}
              style={isActive ? { backgroundColor: cfg.accentColor } : undefined}
            >
              {cfg.bandAr}
              <span className={`mr-1.5 text-[10px] font-semibold ${isActive ? 'text-white/85' : 'text-[#78716C]'}`}>
                ({cfg.totalDays} ي)
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function HigherLevelExperience({ levelKey }: { levelKey: HigherLevelKey }) {
  const { data, hydrated } = useLearning();
  const { openWord } = usePlecoPopup();
  const info = HSK_LEVEL_BY_KEY[levelKey];
  const config = HIGHER_LEVEL_CONFIGS[levelKey];
  const storybook = HIGHER_STORYBOOKS[levelKey];
  const blueprints = useMemo(() => getHigherLevelBlueprints(levelKey), [levelKey]);

  const [tab, setTab] = useState<'lessons' | 'storybook' | 'syllabus'>('lessons');
  const [expandedUnits, setExpandedUnits] = useState<Record<number, boolean>>({});
  const [payload, setPayload] = useState<SyllabusPayload | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) {
        setLoadError(null);
        setPayload(null);
      }
    });
    fetchSyllabusPayload(levelKey)
      .then((res) => {
        if (active) setPayload(res);
      })
      .catch((err) => {
        if (active) setLoadError(err instanceof Error ? err.message : 'تعذّر تحميل بيانات المستوى');
      });
    return () => {
      active = false;
    };
  }, [levelKey]);

  const charExamplesByChar = useMemo(() => {
    const map = new Map<string, string>();
    payload?.chars.forEach((c) => {
      if (c.char && c.examples) map.set(c.char, c.examples);
    });
    return map;
  }, [payload]);

  const metrics = useMemo(() => {
    const completedBlueprints = hydrated
      ? blueprints.filter((bp) => Boolean(data.lessonProgress[bp.id]?.completed))
      : [];
    const lessonsDone = completedBlueprints.length;

    const wordsTotal = payload?.words.length ?? info.newWords;
    const charsTotal = payload?.chars.length ?? info.newChars;
    const grammarTotal = payload?.grammar.length ?? info.newGrammar;

    let wordsDone = 0;
    let grammarDone = 0;
    let charsDone = 0;

    if (hydrated && payload) {
      const doneWordsSet = new Set<string>();
      const doneGrammarSet = new Set<string>();
      completedBlueprints.forEach((bp) => {
        sliceLevelWordsForDay(payload.words, bp.dayNumber, config.totalDays).forEach((w) =>
          doneWordsSet.add(w.id)
        );
        sliceBalanced(payload.grammar, bp.dayNumber, config.totalDays).forEach((g) =>
          doneGrammarSet.add(`${g.no}-${g.details}`)
        );
      });
      wordsDone = doneWordsSet.size;
      grammarDone = doneGrammarSet.size;
      charsDone = payload.chars.filter((c) => Boolean(data.characterMastery[c.char]?.strokeAttempts)).length;
    } else if (hydrated && lessonsDone > 0) {
      wordsDone = Math.round((lessonsDone / config.totalDays) * wordsTotal);
      grammarDone = Math.round((lessonsDone / config.totalDays) * grammarTotal);
    }

    const chaptersDone = hydrated
      ? storybook.chapters.filter((ch) => data.completedChapters.includes(ch.id)).length
      : 0;

    return {
      wordsDone,
      wordsTotal,
      charsDone,
      charsTotal,
      grammarDone,
      grammarTotal,
      lessonsDone,
      lessonsTotal: config.totalDays,
      chaptersDone,
      chaptersTotal: storybook.chapters.length,
      examPassed: hydrated && data.examAttempts.some((a) => a.hskLevel === config.hskLevel && a.passed),
    };
  }, [
    hydrated,
    blueprints,
    data.lessonProgress,
    data.characterMastery,
    data.completedChapters,
    data.examAttempts,
    payload,
    info.newWords,
    info.newChars,
    info.newGrammar,
    config.totalDays,
    config.hskLevel,
    storybook.chapters,
  ]);

  const nextLesson = useMemo(() => {
    if (!hydrated) return blueprints[0];
    return blueprints.find((bp) => !data.lessonProgress[bp.id]?.completed) ?? blueprints[0];
  }, [blueprints, data.lessonProgress, hydrated]);

  const primaryVideo = VERIFIED_ARABIC_VIDEOS[config.units[0].videoKey];

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <PartTabsBar active="other" />

      <LevelSwitcherStrip current={levelKey} />

      <LevelOverviewCard
        levelKey={levelKey}
        levelNumberLabel={levelKey === '7-9' ? 'المستويات ٧–٩' : `المستوى ${levelKey}`}
        metrics={metrics}
        primaryCta={
          <div className="flex flex-wrap gap-2.5">
            <Link
              href={`/learn/${nextLesson.id}`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-white font-bold text-sm hover:opacity-95 transition-opacity"
              style={{ backgroundColor: config.accentColor }}
            >
              <Play className="h-4 w-4 fill-current" />
              <span>ابدأ اليوم {nextLesson.dayNumber}: {nextLesson.titleAr}</span>
            </Link>
            <Link
              href={`/exam?level=${levelKey}`}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[#1C1917] font-bold text-xs sm:text-sm hover:bg-[#F3EDE3]"
            >
              <ClipboardCheck className="h-4 w-4" style={{ color: config.accentColor }} />
              <span>الاختبار الشامل لـ {info.band}</span>
            </Link>
          </div>
        }
      />

      {loadError && (
        <div className="p-4 rounded-2xl bg-[#FBECE9] border border-[#C83E2B]/30 text-sm text-[#C83E2B] font-semibold">
          {loadError} — يمكنك متابعة تصفح الدروس مباشرة أو إعادة المحاولة لاحقاً.
        </div>
      )}

      {/* 3-Tab Switcher matching /hsk2 */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-[#F3EDE3] border border-[#E7E0D5]">
        <button
          type="button"
          onClick={() => setTab('lessons')}
          className={`flex-1 min-w-[190px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all ${
            tab === 'lessons' ? 'bg-white shadow-sm' : 'text-[#57534E] hover:text-[#1C1917]'
          }`}
          style={tab === 'lessons' ? { color: config.accentColor } : undefined}
        >
          <Calendar className="h-4 w-4" />
          <span>الدروس اليومية ({config.totalDays} يوماً · {config.units.length} وحدات)</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('storybook')}
          className={`flex-1 min-w-[180px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all ${
            tab === 'storybook' ? 'bg-white text-[#1D7A63] shadow-sm' : 'text-[#57534E] hover:text-[#1C1917]'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>كتاب المستوى ({storybook.chapters.length} فصول)</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('syllabus')}
          className={`flex-1 min-w-[200px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all ${
            tab === 'syllabus' ? 'bg-white text-[#C83E2B] shadow-sm' : 'text-[#57534E] hover:text-[#1C1917]'
          }`}
        >
          <Compass className="h-4 w-4" />
          <span>
            القائمة الرسمية الشاملة (GF0025-2021)
          </span>
        </button>
      </div>

      {/* TAB 1: Thematic Units & Playable Daily Lessons */}
      {tab === 'lessons' && (
        <div className="space-y-6">
          {config.units.map((unit) => {
            const Icon = UNIT_ICONS[unit.iconName] ?? Compass;
            const unitLessons = blueprints.filter((bp) => bp.unitId === unit.id);
            const hasMany = unitLessons.length > 12;
            const isExpanded = Boolean(expandedUnits[unit.id]);
            const visibleLessons = hasMany && !isExpanded ? unitLessons.slice(0, 9) : unitLessons;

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
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-[#78716C]">
                          {info.band} · الوحدة {unit.id}
                        </span>
                        <span
                          dir="ltr"
                          className="font-zh text-xs font-semibold text-[#57534E] bg-[#F3EDE3] px-2 py-0.5 rounded-md"
                        >
                          {unit.titleZh}
                        </span>
                        <span className="text-[11px] font-semibold text-[#78716C]">
                          ({unitLessons.length} أيام)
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

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {visibleLessons.map((bp) => {
                    const done = hydrated && Boolean(data.lessonProgress[bp.id]?.completed);
                    const stagesDone = hydrated ? (data.lessonStages[bp.id] ?? []) : [];
                    const dayWords = payload
                      ? sliceLevelWordsForDay(payload.words, bp.dayNumber, config.totalDays)
                      : [];
                    const previewWords = dayWords.slice(0, 4);

                    return (
                      <div
                        key={bp.id}
                        className={`rounded-2xl p-4 border flex flex-col justify-between gap-4 transition-colors ${
                          done
                            ? 'bg-[#E8F4F0]/55 border-[#1D7A63]/30'
                            : 'bg-[#FAF7F2] border-[#E7E0D5] hover:bg-white hover:border-[#C83E2B]'
                        }`}
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="px-2.5 py-0.5 rounded-lg text-white text-[11px] font-bold"
                              style={{ backgroundColor: done ? '#1D7A63' : unit.color }}
                            >
                              {info.band} · اليوم {bp.dayNumber}
                            </span>
                            <span className="text-[11px] text-[#78716C]">
                              ~{bp.estimatedMinutes} دقيقة{dayWords.length > 0 ? ` · ${dayWords.length} كلمة` : ''}
                            </span>
                          </div>
                          <p dir="ltr" className="font-zh text-xl font-bold text-[#1C1917] text-right">
                            {bp.titleZh}
                          </p>
                          <h3 className="text-sm font-bold text-[#1C1917]">{bp.titleAr}</h3>
                          <p className="text-xs text-[#57534E] leading-relaxed">{bp.subtitleAr}</p>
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
                          {previewWords.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {previewWords.map((sw, wi) => {
                                const vocab = toHigherVocabWord(
                                  sw,
                                  config.hskLevel,
                                  unit.id,
                                  unit.featuredSentences,
                                  wi,
                                  charExamplesByChar
                                );
                                return (
                                  <button
                                    key={sw.id}
                                    type="button"
                                    onClick={() => openWord(vocab)}
                                    className="px-2 py-0.5 rounded bg-white border border-[#E7E0D5] hover:border-[#C83E2B] text-xs cursor-pointer"
                                    title={vocab.arabic}
                                  >
                                    <ToneText text={vocab.hanzi} tones={vocab.tones} className="font-semibold" />
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        <Link
                          href={`/learn/${bp.id}`}
                          className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 hover:opacity-95 transition-opacity"
                          style={{ backgroundColor: done ? '#1D7A63' : unit.color }}
                        >
                          {done && <CheckCircle2 className="h-4 w-4" />}
                          <span>{done ? 'مراجعة الدرس' : `ابدأ اليوم ${bp.dayNumber}`}</span>
                          <ArrowLeft className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    );
                  })}
                </div>

                {hasMany && (
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedUnits((prev) => ({ ...prev, [unit.id]: !isExpanded }))
                    }
                    className="w-full py-3 px-5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-xs sm:text-sm font-bold text-[#1C1917] hover:bg-[#F3EDE3] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp className="h-4 w-4" />
                        <span>إظهار أول 9 أيام فقط من هذه الوحدة</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-4 w-4" />
                        <span>عرض كل {unitLessons.length} يوماً في هذه الوحدة</span>
                      </>
                    )}
                  </button>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* TAB 2: Level Graded Storybook */}
      {tab === 'storybook' && (
        <LevelBookReader
          bookTitleAr={storybook.titleAr}
          bookTitleZh={storybook.titleZh}
          chapters={storybook.chapters}
        />
      )}

      {/* TAB 3: Full Official GF0025-2021 Syllabus Explorer */}
      {tab === 'syllabus' && (
        <OfficialSyllabusExplorer
          levelKey={levelKey}
          grammarVideoId={primaryVideo?.youtubeId}
          grammarVideoTitle={primaryVideo?.titleAr}
          grammarVideoChannel={primaryVideo?.channelAr}
        />
      )}
    </div>
  );
}

function UnifiedLevelInner({ params }: { params: Promise<{ level: string }> }) {
  const { level } = use(params);
  const key = VALID_LEVELS.has(level) ? (level as '2' | HigherLevelKey) : null;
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

  // HSK 2 already has its dedicated interactive daily-lessons experience at /hsk2
  if (key === '2') {
    return (
      <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
        <PartTabsBar active="hsk2" />
        <LevelOverviewCard
          levelKey="2"
          levelNumberLabel="المستوى ٢"
          metrics={{
            wordsDone: 0,
            wordsTotal: info.newWords,
            charsDone: 0,
            charsTotal: info.newChars,
            grammarDone: 0,
            grammarTotal: info.newGrammar,
            lessonsDone: 0,
            lessonsTotal: 12,
            chaptersDone: 0,
            chaptersTotal: 3,
            examPassed: false,
          }}
          primaryCta={
            <Link
              href="/hsk2"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1D4ED8] text-white text-sm font-bold hover:bg-[#1E40AF]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>افتح الدروس التفاعلية الكاملة لـ HSK 2</span>
            </Link>
          }
        />
        <OfficialSyllabusExplorer
          levelKey="2"
          grammarVideoId="lfZmDXl3KqU"
          grammarVideoTitle="شرح جميع قواعد HSK 2 بالعربي"
          grammarVideoChannel="أساتذة مصريون متخصصون في اللغة الصينية"
        />
      </div>
    );
  }

  return <HigherLevelExperience levelKey={key} />;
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
