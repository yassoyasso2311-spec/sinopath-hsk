'use client';

import React, { Suspense, use, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  Loader2,
  MessageSquare,
  MessagesSquare,
  Mic,
  PenTool,
  Sparkles,
  Turtle,
  Volume2,
} from 'lucide-react';
import {
  ALL_LESSONS,
  ALL_LESSON_BY_ID,
  ALL_VOCAB_BY_ID,
} from '@/data/catalog';
import { CHARACTER_BY_CHAR } from '@/data/characters';
import {
  buildHigherLessonData,
  fetchSyllabusPayload,
  parseHigherLessonId,
  type BuiltHigherLessonResult,
  type SyllabusChar,
} from '@/lib/syllabus-lesson-builder';
import { speakChinese } from '@/lib/audio';
import { useLearning } from '@/lib/store';
import { useFocus } from '@/lib/focus';
import { usePlecoPopup } from '@/components/PlecoPopup';
import { ToneText } from '@/components/ToneText';
import { HanziStrokePad } from '@/components/HanziStrokePad';
import { SpeakingStudio } from '@/components/SpeakingStudio';
import { GrammarStageStudio } from '@/components/GrammarStageStudio';
import { DialogueStageStudio } from '@/components/DialogueStageStudio';
import { ComprehensiveReviewAndExam } from '@/components/ComprehensiveReviewAndExam';
import { PracticeRecorderButton } from '@/components/PracticeRecorderModal';
import type { Lesson, LessonStageKey, SentenceExample, VocabWord } from '@/types/learning';

const STAGES: {
  key: LessonStageKey;
  num: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: 'words', num: '١', label: 'الكلمات', icon: Bookmark },
  { key: 'sentences', num: '٢', label: 'الجمل', icon: MessageSquare },
  { key: 'grammar', num: '٣', label: 'القواعد', icon: BookOpen },
  { key: 'writing', num: '٤', label: 'الكتابة', icon: PenTool },
  { key: 'speaking', num: '٥', label: 'التحدث', icon: Mic },
  { key: 'dialogue', num: '٦', label: 'الحوار', icon: MessagesSquare },
  { key: 'exam', num: '٧', label: 'المراجعة والامتحان', icon: ClipboardCheck },
];

const BATCH_SIZE = 10;
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
function toArabicNum(n: number): string {
  return String(n).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)] ?? d);
}

interface LessonPlayerViewProps {
  lesson: Lesson;
  lessonWords: VocabWord[];
  featuredSentences: SentenceExample[];
  charMetaMap: Record<string, SyllabusChar>;
  nextLesson: Lesson | null;
  backHref: string;
}

function LessonPlayerView({
  lesson,
  lessonWords,
  featuredSentences,
  charMetaMap,
  nextLesson,
  backHref,
}: LessonPlayerViewProps) {
  const {
    data,
    hydrated,
    markLessonStageComplete,
    toggleSavedWord,
    toggleSavedSentence,
    recordStrokePractice,
  } = useLearning();
  const { bindLessonContext } = useFocus();
  const { openWord } = usePlecoPopup();

  useEffect(() => {
    const hskLevel = lesson.hskLevel ?? 1;
    const day = lesson.dayNumber ?? lesson.order;
    const band = lesson.levelKey === '7-9' ? 'HSK 7–9' : `HSK ${hskLevel}`;
    queueMicrotask(() => {
      bindLessonContext(
        {
          label: `${band} · اليوم ${day}: ${lesson.titleAr}`,
          hskLevel,
          lessonId: lesson.id,
        },
        true
      );
    });
  }, [lesson, bindLessonContext]);

  const [activeStage, setActiveStage] = useState<LessonStageKey>('words');
  const [showPinyin, setShowPinyin] = useState(true);
  const [showArabic, setShowArabic] = useState(true);
  const [selectedChar, setSelectedChar] = useState<string>('');
  const [wordBatchIndex, setWordBatchIndex] = useState<number | 'all'>(0);
  const [interactedWords, setInteractedWords] = useState<string[]>([]);
  const [interactedSentences, setInteractedSentences] = useState<string[]>([]);
  const [drawnChars, setDrawnChars] = useState<string[]>([]);

  const totalBatches = Math.ceil(lessonWords.length / BATCH_SIZE);
  const useBatches = lessonWords.length > 12;

  const displayedWords = useMemo(() => {
    if (!useBatches || wordBatchIndex === 'all') return lessonWords;
    const safeIdx = Math.min(wordBatchIndex, Math.max(0, totalBatches - 1));
    const start = safeIdx * BATCH_SIZE;
    return lessonWords.slice(start, start + BATCH_SIZE);
  }, [lessonWords, useBatches, wordBatchIndex, totalBatches]);

  const uniqueChars = useMemo(() => {
    const set = new Set<string>();
    lessonWords.forEach((w) => {
      for (const ch of Array.from(w.hanzi)) {
        if (/[\u4e00-\u9fff]/.test(ch)) set.add(ch);
      }
    });
    return Array.from(set).slice(0, 20);
  }, [lessonWords]);

  const wordsTarget = Math.min(3, Math.max(1, lessonWords.length));
  const sentencesTarget = Math.min(2, Math.max(1, lessonWords.length + featuredSentences.length));
  const writingTarget = Math.min(2, Math.max(1, uniqueChars.length));

  const drawnUniqueCount = useMemo(() => {
    const set = new Set<string>(drawnChars);
    if (hydrated) {
      uniqueChars.forEach((ch) => {
        if (data.characterMastery[ch]?.strokeAttempts) set.add(ch);
      });
    }
    return uniqueChars.filter((ch) => set.has(ch)).length;
  }, [drawnChars, uniqueChars, hydrated, data.characterMastery]);

  const trackWordInteraction = (wordId: string) => {
    setInteractedWords((prev) => {
      if (prev.includes(wordId)) return prev;
      const next = [...prev, wordId];
      if (next.length >= wordsTarget) markLessonStageComplete(lesson.id, 'words');
      return next;
    });
  };

  const trackSentenceInteraction = (key: string) => {
    setInteractedSentences((prev) => {
      if (prev.includes(key)) return prev;
      const next = [...prev, key];
      if (next.length >= sentencesTarget) markLessonStageComplete(lesson.id, 'sentences');
      return next;
    });
  };

  const handleCharacterQuizComplete = (ch: string, perfect: boolean) => {
    recordStrokePractice(ch, perfect);
    setDrawnChars((prev) => {
      const next = prev.includes(ch) ? prev : [...prev, ch];
      const countSet = new Set<string>(next);
      uniqueChars.forEach((c) => {
        if (data.characterMastery[c]?.strokeAttempts) countSet.add(c);
      });
      const count = uniqueChars.filter((c) => countSet.has(c)).length;
      if (count >= writingTarget) markLessonStageComplete(lesson.id, 'writing');
      return next;
    });
  };

  const activeChar =
    selectedChar && uniqueChars.includes(selectedChar)
      ? selectedChar
      : uniqueChars[0] ?? '好';

  const speakingPhrases = useMemo(() => {
    const list: { hanzi: string; pinyin: string; arabic: string }[] = [];
    const seen = new Set<string>();
    featuredSentences.forEach((ex) => {
      if (list.length < 6 && !seen.has(ex.hanzi)) {
        seen.add(ex.hanzi);
        list.push(ex);
      }
    });
    lesson.grammarNote.examples.forEach((ex) => {
      if (list.length < 6 && !seen.has(ex.hanzi)) {
        seen.add(ex.hanzi);
        list.push(ex);
      }
    });
    lesson.dialogue?.lines.forEach((line) => {
      if (list.length < 6 && !seen.has(line.hanzi)) {
        seen.add(line.hanzi);
        list.push({ hanzi: line.hanzi, pinyin: line.pinyin, arabic: line.arabic });
      }
    });
    lessonWords.forEach((w) => {
      if (list.length < 6 && !seen.has(w.example.hanzi)) {
        seen.add(w.example.hanzi);
        list.push(w.example);
      }
    });
    return list;
  }, [lesson, lessonWords, featuredSentences]);

  const completedStages = hydrated ? (data.lessonStages[lesson.id] ?? []) : [];
  const lessonDone = hydrated && Boolean(data.lessonProgress[lesson.id]?.completed);
  const bandLabel = lesson.levelKey === '7-9' ? 'HSK 7–9' : `HSK ${lesson.hskLevel ?? 1}`;

  const goToStage = (stage: LessonStageKey, completeCurrent?: LessonStageKey) => {
    if (completeCurrent) {
      markLessonStageComplete(lesson.id, completeCurrent);
    }
    setActiveStage(stage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const charMeta = CHARACTER_BY_CHAR[activeChar];
  const syllabusCharMeta = charMetaMap[activeChar];

  const renderBatchSwitcher = (compact = false) => {
    if (!useBatches) return null;
    return (
      <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#F3EDE3] border border-[#E7E0D5]">
        {Array.from({ length: totalBatches }, (_, idx) => {
          const start = idx * BATCH_SIZE + 1;
          const end = Math.min((idx + 1) * BATCH_SIZE, lessonWords.length);
          const active = wordBatchIndex === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setWordBatchIndex(idx)}
              className={`${compact ? 'px-2.5 py-1' : 'px-3 py-1.5'} rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                active ? 'bg-white text-[#C83E2B] shadow-xs' : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {compact
                ? `الدفعة ${toArabicNum(idx + 1)}`
                : `الدفعة ${toArabicNum(idx + 1)} (${toArabicNum(start)}–${toArabicNum(end)})`}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setWordBatchIndex('all')}
          className={`${compact ? 'px-2.5 py-1' : 'px-3 py-1.5'} rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
            wordBatchIndex === 'all' ? 'bg-white text-[#1D7A63] shadow-xs' : 'text-[#57534E] hover:text-[#1C1917]'
          }`}
        >
          {compact ? 'الكل' : `عرض الكل (${lessonWords.length})`}
        </button>
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href={backHref}
            className="h-10 w-10 rounded-xl bg-white border border-[#E7E0D5] flex items-center justify-center text-[#57534E] hover:bg-[#F3EDE3] transition-colors shrink-0"
            aria-label="العودة لقائمة الأيام"
          >
            <ArrowRight className="h-5 w-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#C83E2B] flex-wrap">
              <span>{bandLabel}</span>
              <span>·</span>
              <span>اليوم {lesson.dayNumber ?? lesson.order}</span>
              <span>·</span>
              <span className="text-[#78716C]">~{lesson.estimatedMinutes ?? 40} دقيقة</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#1C1917] flex items-center gap-2 flex-wrap">
              <span>{lesson.titleAr}</span>
              <span dir="ltr" className="font-zh text-lg text-[#57534E] font-semibold">
                {lesson.titleZh}
              </span>
            </h1>
          </div>
        </div>

        <span
          className="px-3 py-1 rounded-full bg-[#E8F4F0] text-[#1D7A63] text-xs font-bold"
          suppressHydrationWarning
        >
          {lessonDone ? '✓ يوم مكتمل' : `المراحل: ${completedStages.length}/7`}
        </span>
      </div>

      {/* 7-Stage Interactive Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {STAGES.map((st) => {
          const Icon = st.icon;
          const isCurrent = activeStage === st.key;
          const isDone = lessonDone || completedStages.includes(st.key);
          return (
            <button
              key={st.key}
              type="button"
              onClick={() => goToStage(st.key)}
              className={`p-2.5 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1 ${
                isCurrent
                  ? 'bg-[#C83E2B] text-white border-[#C83E2B] shadow-sm'
                  : isDone
                  ? 'bg-[#E8F4F0]/80 text-[#1D7A63] border-[#1D7A63]/30'
                  : 'bg-white text-[#57534E] border-[#E7E0D5] hover:border-[#C83E2B]'
              }`}
            >
              <div className="flex items-center gap-1">
                {isDone && !isCurrent ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <Icon className="h-3.5 w-3.5" />
                )}
                <span className="text-[10px] font-bold">{st.num}</span>
              </div>
              <span className="text-[11px] font-bold leading-tight">{st.label}</span>
            </button>
          );
        })}
      </div>

      {/* STAGE 1: الكلمات */}
      {activeStage === 'words' && (
        <section className="paper-card p-5 sm:p-6 bg-white space-y-5">
          <div className="border-b border-[#E7E0D5] pb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#1C1917]">١. كلمات الدرس ({lessonWords.length} كلمة)</h2>
              <p className="text-xs text-[#57534E] mt-1">
                استمع للنطق الصيني الأصلي (طبيعي أو بطيء)، أو سجّل صوتك/فيديو لتقييم نطق كل كلمة على حدة.
              </p>
            </div>
            {renderBatchSwitcher(false)}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {displayedWords.map((w) => {
              const saved = data.savedWords.includes(w.id);
              return (
                <div
                  key={w.id}
                  className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] hover:border-[#C83E2B] transition-colors space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        trackWordInteraction(w.id);
                        openWord(w);
                      }}
                      className="text-right cursor-pointer min-w-0"
                    >
                      <ToneText text={w.hanzi} tones={w.tones} className="text-3xl font-bold" />
                      <p dir="ltr" className="text-xs font-bold text-[#78716C] text-right mt-1">{w.pinyin}</p>
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          trackWordInteraction(w.id);
                          speakChinese(w.hanzi, { fallbackTones: w.tones });
                        }}
                        className="h-9 w-9 rounded-xl bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center hover:bg-[#C83E2B] hover:text-white cursor-pointer"
                        title="نطق أصلي طبيعي"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          trackWordInteraction(w.id);
                          speakChinese(w.hanzi, { slow: true, fallbackTones: w.tones });
                        }}
                        className="h-9 w-9 rounded-xl bg-white border border-[#E7E0D5] text-[#57534E] flex items-center justify-center hover:bg-[#F3EDE3] cursor-pointer"
                        title="نطق أصلي بطيء"
                      >
                        <Turtle className="h-4 w-4" />
                      </button>
                      <PracticeRecorderButton
                        lessonId={lesson.id}
                        hanzi={w.hanzi}
                        pinyin={w.pinyin}
                        arabic={w.arabic}
                        tones={w.tones}
                        kind="word"
                        onOpen={() => trackWordInteraction(w.id)}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          trackWordInteraction(w.id);
                          toggleSavedWord(w.id);
                        }}
                        className={`h-9 w-9 rounded-xl flex items-center justify-center border cursor-pointer ${
                          saved
                            ? 'bg-[#E8F4F0] text-[#1D7A63] border-[#1D7A63]/30'
                            : 'bg-white text-[#78716C] border-[#E7E0D5]'
                        }`}
                        title="حفظ للمراجعة SRS"
                      >
                        {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#E7E0D5]/70">
                    <span className="text-sm font-bold text-[#1C1917]">{w.arabic}</span>
                    {w.measureWord ? (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#FBF2E6] text-[#B45309] shrink-0">
                        أداة عد: <span className="font-zh">{w.measureWord.hanzi}</span>
                      </span>
                    ) : w.pos ? (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white border border-[#E7E0D5] text-[#78716C] shrink-0">
                        {w.pos}
                      </span>
                    ) : null}
                  </div>
                  {w.radicalNote && (
                    <p className="text-[11px] text-[#1D7A63]">{w.radicalNote}</p>
                  )}
                </div>
              );
            })}
          </div>

          {useBatches && typeof wordBatchIndex === 'number' && wordBatchIndex < totalBatches - 1 && (
            <button
              type="button"
              onClick={() => setWordBatchIndex(wordBatchIndex + 1)}
              className="w-full py-3 px-6 rounded-xl bg-[#E8F4F0] border border-[#1D7A63]/30 text-[#1D7A63] font-bold text-sm hover:bg-[#1D7A63] hover:text-white transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                متابعة للدفعة التالية ({toArabicNum((wordBatchIndex + 1) * BATCH_SIZE + 1)}–
                {toArabicNum(Math.min((wordBatchIndex + 2) * BATCH_SIZE, lessonWords.length))})
              </span>
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => goToStage('sentences')}
            className="w-full py-3.5 px-6 rounded-xl bg-[#C83E2B] text-white font-bold text-sm hover:bg-[#A63020] inline-flex items-center justify-center gap-2 cursor-pointer seal-shadow"
          >
            <span>
              {completedStages.includes('words') || lessonDone
                ? 'تم إتمام الكلمات ✓ — التالي: الجمل التطبيقية'
                : `استكمل ${wordsTarget} كلمات لتوثيق المرحلة (${interactedWords.length}/${wordsTarget}) أو انتقل للجمل`}
            </span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </section>
      )}

      {/* STAGE 2: الجمل */}
      {activeStage === 'sentences' && (
        <section className="paper-card p-5 sm:p-6 bg-white space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E0D5] pb-4">
            <div>
              <h2 className="text-lg font-bold text-[#1C1917]">٢. الكلمات داخل جمل طبيعية</h2>
              <p className="text-xs text-[#57534E] mt-1">
                استمع لكل جملة، أو سجّل صوتك/فيديو لتقييم نطقك، أو احفظها في بطاقاتك الذكية.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {renderBatchSwitcher(true)}
              <button
                type="button"
                onClick={() => {
                  setShowPinyin((v) => !v);
                  if (lessonWords[0]) trackSentenceInteraction(lessonWords[0].id);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1 cursor-pointer ${
                  showPinyin ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-[#FAF7F2] text-[#57534E] border-[#E7E0D5]'
                }`}
              >
                {showPinyin ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                <span>Pinyin</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowArabic((v) => !v);
                  if (lessonWords[0]) trackSentenceInteraction(lessonWords[0].id);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1 cursor-pointer ${
                  showArabic ? 'bg-[#1D7A63] text-white border-[#1D7A63]' : 'bg-[#FAF7F2] text-[#57534E] border-[#E7E0D5]'
                }`}
              >
                {showArabic ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                <span>العربية</span>
              </button>
            </div>
          </div>

          {/* Highlighted Unit Model Sentences (for HSK 3–9) */}
          {featuredSentences.length > 0 && (
            <div className="p-4 sm:p-5 rounded-2xl bg-[#E8F4F0]/55 border border-[#1D7A63]/25 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#1D7A63]">
                <Sparkles className="h-4 w-4" />
                <span>الجمل النموذجية للوحدة ({featuredSentences.length} جمل أساسية)</span>
              </div>
              <div className="space-y-2.5">
                {featuredSentences.map((sent, idx) => {
                  const sentId = `${lesson.id}-feat-${idx}`;
                  const isSentSaved = hydrated && data.savedSentences.some((s) => s.id === sentId);
                  return (
                    <div
                      key={sentId}
                      className="p-3.5 rounded-2xl bg-white border border-[#1D7A63]/20 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1 min-w-0">
                        <p dir="ltr" className="font-zh text-lg sm:text-xl font-bold text-[#1C1917] text-right">
                          {sent.hanzi}
                        </p>
                        {showPinyin && (
                          <p dir="ltr" className="text-xs font-semibold text-[#78716C] text-right">
                            {sent.pinyin}
                          </p>
                        )}
                        {showArabic && <p className="text-sm text-[#57534E] pt-0.5">{sent.arabic}</p>}
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            trackSentenceInteraction(sentId);
                            speakChinese(sent.hanzi);
                          }}
                          className="h-9 w-9 rounded-xl bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center hover:bg-[#C83E2B] hover:text-white cursor-pointer"
                          title="استماع طبيعي"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            trackSentenceInteraction(sentId);
                            speakChinese(sent.hanzi, { slow: true });
                          }}
                          className="h-9 w-9 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E] flex items-center justify-center hover:bg-[#F3EDE3] cursor-pointer"
                          title="استماع بطيء"
                        >
                          <Turtle className="h-4 w-4" />
                        </button>
                        <PracticeRecorderButton
                          lessonId={lesson.id}
                          hanzi={sent.hanzi}
                          pinyin={sent.pinyin}
                          arabic={sent.arabic}
                          kind="sentence"
                          onOpen={() => trackSentenceInteraction(sentId)}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            trackSentenceInteraction(sentId);
                            toggleSavedSentence({
                              id: sentId,
                              hanzi: sent.hanzi,
                              pinyin: sent.pinyin,
                              arabic: sent.arabic,
                              sourceAr: `${bandLabel} · اليوم ${lesson.dayNumber ?? lesson.order}`,
                              hskLevel: lesson.hskLevel ?? 1,
                            });
                          }}
                          className={`h-9 w-9 rounded-xl border flex items-center justify-center cursor-pointer transition-colors ${
                            isSentSaved
                              ? 'bg-[#E8F4F0] text-[#1D7A63] border-[#1D7A63]/35'
                              : 'bg-white text-[#78716C] border-[#E7E0D5] hover:border-[#1D7A63]'
                          }`}
                          aria-label="حفظ الجملة للبطاقات"
                          title={isSentSaved ? 'محفوظة في البطاقات الذكية' : 'حفظ الجملة للبطاقات الذكية'}
                        >
                          {isSentSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-3">
            {displayedWords.map((w) => {
              const sentId = `${lesson.id}-${w.id}`;
              const isSentSaved = hydrated && data.savedSentences.some((s) => s.id === sentId);
              return (
                <div key={w.id} className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] flex items-start justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <span className="text-[11px] font-bold text-[#C83E2B]">
                      جملة كلمة: <span className="font-zh">{w.hanzi}</span> ({w.arabic})
                    </span>
                    <p dir="ltr" className="font-zh text-xl sm:text-2xl font-bold text-[#1C1917] text-right">
                      {w.example.hanzi}
                    </p>
                    {showPinyin && (
                      <p dir="ltr" className="text-xs font-semibold text-[#78716C] text-right">
                        {w.example.pinyin}
                      </p>
                    )}
                    {showArabic && <p className="text-sm text-[#57534E] pt-0.5">{w.example.arabic}</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        trackSentenceInteraction(w.id);
                        speakChinese(w.example.hanzi);
                      }}
                      className="h-9 w-9 rounded-xl bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center hover:bg-[#C83E2B] hover:text-white cursor-pointer"
                      title="استماع طبيعي"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        trackSentenceInteraction(w.id);
                        speakChinese(w.example.hanzi, { slow: true });
                      }}
                      className="h-9 w-9 rounded-xl bg-white border border-[#E7E0D5] text-[#57534E] flex items-center justify-center hover:bg-[#F3EDE3] cursor-pointer"
                      title="استماع بطيء"
                    >
                      <Turtle className="h-4 w-4" />
                    </button>
                    <PracticeRecorderButton
                      lessonId={lesson.id}
                      hanzi={w.example.hanzi}
                      pinyin={w.example.pinyin}
                      arabic={w.example.arabic}
                      kind="sentence"
                      onOpen={() => trackSentenceInteraction(w.id)}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        trackSentenceInteraction(w.id);
                        toggleSavedSentence({
                          id: sentId,
                          hanzi: w.example.hanzi,
                          pinyin: w.example.pinyin,
                          arabic: w.example.arabic,
                          sourceAr: `${bandLabel} · اليوم ${lesson.dayNumber ?? lesson.order}`,
                          hskLevel: lesson.hskLevel ?? 1,
                        });
                      }}
                      className={`h-9 w-9 rounded-xl border flex items-center justify-center cursor-pointer transition-colors ${
                        isSentSaved
                          ? 'bg-[#E8F4F0] text-[#1D7A63] border-[#1D7A63]/35'
                          : 'bg-white text-[#78716C] border-[#E7E0D5] hover:border-[#1D7A63]'
                      }`}
                      aria-label="حفظ الجملة للبطاقات"
                      title={isSentSaved ? 'محفوظة في البطاقات الذكية' : 'حفظ الجملة للبطاقات الذكية'}
                    >
                      {isSentSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => goToStage('grammar')}
            className="w-full py-3.5 px-6 rounded-xl bg-[#C83E2B] text-white font-bold text-sm hover:bg-[#A63020] inline-flex items-center justify-center gap-2 cursor-pointer seal-shadow"
          >
            <span>
              {completedStages.includes('sentences') || lessonDone
                ? 'تم إتمام الجمل ✓ — التالي: القواعد'
                : `استمع لجملتين لتوثيق المرحلة (${interactedSentences.length}/${sentencesTarget}) أو انتقل للقواعد`}
            </span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </section>
      )}

      {/* STAGE 3: القواعد بالفيديو العربي والشرح التفاعلي والتدريبات */}
      {activeStage === 'grammar' && (
        <section className="paper-card p-5 sm:p-6 bg-white space-y-5">
          <div className="border-b border-[#E7E0D5] pb-4">
            <h2 className="text-lg font-bold text-[#1C1917]">٣. القواعد بالفيديو العربي والتدريبات التفاعلية</h2>
            <p className="text-xs text-[#57534E] mt-1">
              افهم القاعدة بعمق عبر الشرح العربي والفيديو المصوّر، وتدرّب على جميع أنماط الأسئلة للتمكّن منها.
            </p>
          </div>

          <GrammarStageStudio
            lesson={lesson}
            onCompleteStage={() => markLessonStageComplete(lesson.id, 'grammar')}
          />

          <button
            type="button"
            onClick={() => goToStage('writing')}
            className="w-full py-3.5 px-6 rounded-xl bg-[#C83E2B] text-white font-bold text-sm hover:bg-[#A63020] inline-flex items-center justify-center gap-2 cursor-pointer seal-shadow"
          >
            <span>
              {completedStages.includes('grammar') || lessonDone
                ? 'تم إتمام القواعد ✓ — التالي: الكتابة'
                : 'تصفّح الكتابة (أجب عن 3 تدريبات صحيحة أولاً لتوثيق القواعد)'}
            </span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </section>
      )}

      {/* STAGE 4: الكتابة بالحركات */}
      {activeStage === 'writing' && (
        <section className="paper-card p-5 sm:p-6 bg-white space-y-5">
          <div className="border-b border-[#E7E0D5] pb-4">
            <h2 className="text-lg font-bold text-[#1C1917]">٤. تعليم وكتابة رموز الدرس بالحركات ({uniqueChars.length} رمزًا)</h2>
            <p className="text-xs text-[#57534E] mt-1">
              اختر أي رمز من كلمات الدرس لمشاهدة ترتيب الحركات أو التدرب بالرسم المباشر ووضع الذاكرة.
            </p>
          </div>

          <div
            className={`p-3.5 rounded-xl border text-xs font-bold flex flex-wrap items-center justify-between gap-2 ${
              drawnUniqueCount >= writingTarget
                ? 'bg-[#E8F4F0]/75 border-[#1D7A63]/35 text-[#1D7A63]'
                : 'bg-[#FBF2E6]/75 border-[#D9822B]/30 text-[#B45309]'
            }`}
          >
            <span>
              {drawnUniqueCount >= writingTarget
                ? `ممتاز! أكملت رسم ${drawnUniqueCount} / ${writingTarget} رموز وتم توثيق مرحلة الكتابة ✓`
                : `أكملت رسم ${drawnUniqueCount} / ${writingTarget} رموز في وضع التدرب بالرسم لإتمام مرحلة الكتابة`}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {uniqueChars.map((ch) => {
              const meta = CHARACTER_BY_CHAR[ch];
              const isDrawn = drawnChars.includes(ch) || (hydrated && Boolean(data.characterMastery[ch]?.strokeAttempts));
              return (
                <button
                  key={ch}
                  type="button"
                  onClick={() => setSelectedChar(ch)}
                  className={`relative h-12 w-12 rounded-xl border font-zh text-2xl font-bold cursor-pointer transition-all ${
                    activeChar === ch
                      ? 'bg-[#C83E2B] text-white border-[#C83E2B] shadow-sm'
                      : isDrawn
                      ? 'bg-[#E8F4F0] text-[#1D7A63] border-[#1D7A63]/40'
                      : 'bg-[#FAF7F2] text-[#1C1917] border-[#E7E0D5] hover:border-[#C83E2B]'
                  }`}
                >
                  {ch}
                  {meta?.writingRequired && (
                    <span
                      className={`h-2 w-2 rounded-full absolute top-1 left-1 ${
                        activeChar === ch ? 'bg-white' : 'bg-[#1D7A63]'
                      }`}
                      title="مطلوب للكتابة في الاختبار"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center pt-2">
            <div className="md:col-span-6 flex justify-center">
              <HanziStrokePad
                char={activeChar}
                size={240}
                onQuizComplete={(perfect) => handleCharacterQuizComplete(activeChar, perfect)}
              />
            </div>
            <div className="md:col-span-6 p-5 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="font-zh text-4xl font-bold text-[#C83E2B]">{activeChar}</span>
                  {charMeta?.writingRequired && (
                    <span className="px-2.5 py-1 rounded-lg bg-[#E8F4F0] text-[#1D7A63] text-[11px] font-bold">
                      مطلوب للكتابة
                    </span>
                  )}
                  {!charMeta && syllabusCharMeta?.writingLevel && (
                    <span className="px-2.5 py-1 rounded-lg bg-[#E8F4F0] text-[#1D7A63] text-[11px] font-bold">
                      مستوى الكتابة: HSK {syllabusCharMeta.writingLevel}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => speakChinese(activeChar, { slow: true })}
                  className="p-2.5 rounded-xl bg-white border border-[#E7E0D5] text-[#C83E2B] cursor-pointer"
                  aria-label="نطق الرمز"
                >
                  <Volume2 className="h-5 w-5" />
                </button>
              </div>
              {charMeta ? (
                <>
                  <p dir="ltr" className="text-sm font-bold text-[#78716C] text-right">
                    {charMeta.pinyin} · {charMeta.strokes} حركات
                  </p>
                  <p className="text-lg font-bold text-[#1C1917]">{charMeta.arabic}</p>
                  <p className="text-xs font-semibold text-[#1D7A63]">
                    الجذر: {charMeta.radicalNameAr} ({charMeta.radical})
                  </p>
                  <p className="text-sm text-[#57534E] leading-relaxed">{charMeta.mnemonicAr}</p>
                </>
              ) : syllabusCharMeta ? (
                <div className="space-y-2.5">
                  <p className="text-sm font-bold text-[#78716C]">
                    عدد الحركات الرسمي: {syllabusCharMeta.strokes} حركات
                    {syllabusCharMeta.traditional && syllabusCharMeta.traditional !== syllabusCharMeta.char
                      ? ` · التقليدي: ${syllabusCharMeta.traditional}`
                      : ''}
                  </p>
                  {syllabusCharMeta.examples && (
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-[#1D7A63]">كلمات وتراكيب شائعة (GF0025-2021):</p>
                      <p dir="ltr" className="font-zh text-sm font-semibold text-[#1C1917] text-right bg-white px-3 py-2 rounded-xl border border-[#E7E0D5]">
                        {syllabusCharMeta.examples}
                      </p>
                    </div>
                  )}
                  <p className="text-xs text-[#57534E] leading-relaxed">
                    تذكّر القواعد الذهبية للكتابة: من الأعلى إلى الأسفل، ومن اليسار إلى اليمين، والأفقي قبل العمودي.
                  </p>
                </div>
              ) : (
                <p className="text-sm text-[#57534E]">
                  تذكّر القواعد الذهبية للكتابة: من الأعلى إلى الأسفل، ومن اليسار إلى اليمين، والأفقي قبل العمودي.
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => goToStage('speaking')}
            className="w-full py-3.5 px-6 rounded-xl bg-[#C83E2B] text-white font-bold text-sm hover:bg-[#A63020] inline-flex items-center justify-center gap-2 cursor-pointer seal-shadow"
          >
            <span>
              {completedStages.includes('writing') || lessonDone
                ? 'تم إتمام الكتابة ✓ — التالي: استوديو التحدث'
                : 'تصفّح استوديو التحدث (أكمل رسم رمزين أولاً لتوثيق الكتابة)'}
            </span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </section>
      )}

      {/* STAGE 5: التحدث */}
      {activeStage === 'speaking' && (
        <section className="paper-card p-5 sm:p-6 bg-white space-y-5">
          <div className="border-b border-[#E7E0D5] pb-4">
            <h2 className="text-lg font-bold text-[#1C1917]">٥. استوديو التحدث والمقارنة الصوتية</h2>
            <p className="text-xs text-[#57534E] mt-1">
              سجّل صوتك أو فيديو للمقارنة مع المتحدث الأصلي، أو جرّب التقييم الآلي المباشر للنطق في تبويب مستقل.
            </p>
          </div>

          <SpeakingStudio
            lessonId={lesson.id}
            phrases={speakingPhrases}
            onCompleteStage={() => markLessonStageComplete(lesson.id, 'speaking')}
          />

          <button
            type="button"
            onClick={() => goToStage('dialogue')}
            className="w-full py-3.5 px-6 rounded-xl bg-[#C83E2B] text-white font-bold text-sm hover:bg-[#A63020] inline-flex items-center justify-center gap-2 cursor-pointer seal-shadow"
          >
            <span>
              {completedStages.includes('speaking') || lessonDone
                ? 'تم إتمام التحدث ✓ — التالي: الحوار التطبيقي'
                : 'تصفّح الحوار التطبيقي (سجّل وحفظ محاولة نطق أولاً لتوثيق التحدث)'}
            </span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </section>
      )}

      {/* STAGE 6: الحوار التطبيقي */}
      {activeStage === 'dialogue' && (
        <section className="paper-card p-5 sm:p-6 bg-white space-y-5">
          <div className="border-b border-[#E7E0D5] pb-4">
            <h2 className="text-lg font-bold text-[#1C1917]">٦. الحوار التطبيقي اليومي</h2>
            <p className="text-xs text-[#57534E] mt-1">
              استمع للحوار كاملاً ثم فعّل وضع «تمثيل الدور» لترد بصوتك كما لو كنت في موقف حقيقي بالصين.
            </p>
          </div>

          {lesson.dialogue && (
            <DialogueStageStudio
              lessonId={lesson.id}
              dialogue={lesson.dialogue}
              onCompleteStage={() => markLessonStageComplete(lesson.id, 'dialogue')}
            />
          )}

          <button
            type="button"
            onClick={() => goToStage('exam')}
            className="w-full py-3.5 px-6 rounded-xl bg-[#C83E2B] text-white font-bold text-sm hover:bg-[#A63020] inline-flex items-center justify-center gap-2 cursor-pointer seal-shadow"
          >
            <span>
              {completedStages.includes('dialogue') || lessonDone
                ? `تم إتمام الحوار ✓ — التالي: المراجعة والامتحان (${lesson.exercises.length} أسئلة)`
                : `الانتقال للمراجعة والامتحان (${lesson.exercises.length} أسئلة)`}
            </span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </section>
      )}

      {/* STAGE 7: المراجعة الشاملة والامتحان */}
      {activeStage === 'exam' && (
        <section className="paper-card p-5 sm:p-6 bg-white space-y-5">
          <div className="border-b border-[#E7E0D5] pb-4">
            <h2 className="text-lg font-bold text-[#1C1917]">٧. المراجعة الشاملة والامتحان النهائي للدرس</h2>
            <p className="text-xs text-[#57534E] mt-1">
              راجع الكلمات والجمل والرموز والقواعد، ثم خض الامتحان الشامل واحصل على تقرير تفصيلي لكل سؤال.
            </p>
          </div>

          <ComprehensiveReviewAndExam
            lesson={lesson}
            lessonWords={lessonWords}
            uniqueChars={uniqueChars}
            nextLesson={nextLesson}
          />
        </section>
      )}
    </div>
  );
}

function HigherLessonLoader({ lessonId }: { lessonId: string }) {
  const parsed = useMemo(() => parseHigherLessonId(lessonId), [lessonId]);
  const [built, setBuilt] = useState<BuiltHigherLessonResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!parsed) return;
    let active = true;
    queueMicrotask(() => {
      if (active) {
        setBuilt(null);
        setError(null);
      }
    });
    fetchSyllabusPayload(parsed.levelKey)
      .then((payload) => {
        if (!active) return;
        const result = buildHigherLessonData(lessonId, payload);
        if (!result) {
          setError('تعذّر بناء محتوى هذا الدرس.');
          return;
        }
        setBuilt(result);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'تعذّر تحميل بيانات الدرس');
      });
    return () => {
      active = false;
    };
  }, [lessonId, parsed]);

  if (!parsed) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#1C1917]">الدرس غير موجود</h1>
        <p className="text-sm text-[#57534E]">عد إلى خطة المستوى أو الخريطة العامة واختر أحد الأيام.</p>
        <Link
          href="/roadmap"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C83E2B] text-white text-sm font-semibold"
        >
          <ArrowRight className="h-4 w-4" />
          <span>العودة للخريطة العامة</span>
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <h1 className="text-xl font-bold text-[#C83E2B]">{error}</h1>
        <Link
          href={`/levels/${parsed.levelKey}`}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1C1917] text-white text-sm font-semibold"
        >
          <ArrowRight className="h-4 w-4" />
          <span>العودة لصفحة المستوى</span>
        </Link>
      </div>
    );
  }

  if (!built) {
    return (
      <div className="max-w-xl mx-auto py-20 text-center space-y-3">
        <Loader2 className="h-8 w-8 animate-spin text-[#C83E2B] mx-auto" />
        <p className="text-sm font-bold text-[#1C1917]">
          جارٍ تجهيز درس HSK {parsed.levelKey} · اليوم {parsed.dayNumber}...
        </p>
        <p className="text-xs text-[#78716C]">
          يتم تحميل المفردات الرسمية والقواعد والتمارين التفاعلية وفق معيار GF0025-2021.
        </p>
      </div>
    );
  }

  return (
    <LessonPlayerView
      key={built.lesson.id}
      lesson={built.lesson}
      lessonWords={built.lessonWords}
      featuredSentences={built.featuredSentences}
      charMetaMap={built.charMetaMap}
      nextLesson={built.nextLesson}
      backHref={built.backHref}
    />
  );
}

function LessonPlayerInner({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = use(params);
  const staticLesson = ALL_LESSON_BY_ID[lessonId];

  const staticWords = useMemo(
    () => (staticLesson ? staticLesson.wordIds.map((id) => ALL_VOCAB_BY_ID[id]).filter(Boolean) : []),
    [staticLesson]
  );

  const staticNext = useMemo(() => {
    if (!staticLesson) return null;
    const idx = ALL_LESSONS.findIndex((l) => l.id === staticLesson.id);
    if (idx < 0 || idx >= ALL_LESSONS.length - 1) return null;
    const candidate = ALL_LESSONS[idx + 1];
    return candidate.hskLevel === staticLesson.hskLevel ? candidate : null;
  }, [staticLesson]);

  if (staticLesson) {
    return (
      <LessonPlayerView
        key={staticLesson.id}
        lesson={staticLesson}
        lessonWords={staticWords}
        featuredSentences={[]}
        charMetaMap={{}}
        nextLesson={staticNext}
        backHref={staticLesson.hskLevel === 2 ? '/hsk2' : '/hsk1'}
      />
    );
  }

  return <HigherLessonLoader lessonId={lessonId} />;
}

export default function LessonPage({ params }: { params: Promise<{ lessonId: string }> }) {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-[#78716C]">جارٍ تحميل الدرس...</div>}>
      <LessonPlayerInner params={params} />
    </Suspense>
  );
}
