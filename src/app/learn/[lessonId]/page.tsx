'use client';

import React, { Suspense, use, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  MessageSquare,
  Mic,
  PenTool,
  RotateCcw,
  Sparkles,
  Turtle,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  ALL_LESSONS,
  ALL_LESSON_BY_ID,
  ALL_VOCAB_BY_ID,
} from '@/data/catalog';
import { CHARACTER_BY_CHAR } from '@/data/characters';
import { playErrorBump, playSuccessChime, speakChinese } from '@/lib/audio';
import { useLearning } from '@/lib/store';
import { usePlecoPopup } from '@/components/PlecoPopup';
import { ToneText } from '@/components/ToneText';
import { HanziStrokePad } from '@/components/HanziStrokePad';
import { SpeakingStudio } from '@/components/SpeakingStudio';
import type { LessonStageKey } from '@/types/learning';

const STAGES: { key: LessonStageKey; num: string; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'words', num: '١', label: 'الكلمات', icon: Bookmark },
  { key: 'sentences', num: '٢', label: 'الجمل', icon: MessageSquare },
  { key: 'speaking', num: '٣', label: 'التحدث', icon: Mic },
  { key: 'writing', num: '٤', label: 'الكتابة', icon: PenTool },
  { key: 'grammar', num: '٥', label: 'القواعد', icon: BookOpen },
  { key: 'exam', num: '٦', label: 'المراجعة والامتحان', icon: ClipboardCheck },
];

function LessonPlayerInner({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = use(params);
  const lesson = ALL_LESSON_BY_ID[lessonId];
  const { data, hydrated, completeLesson, markLessonStageComplete, toggleSavedWord } = useLearning();
  const { openWordById } = usePlecoPopup();

  const [activeStage, setActiveStage] = useState<LessonStageKey>('words');
  const [showPinyin, setShowPinyin] = useState(true);
  const [showArabic, setShowArabic] = useState(true);

  // Writing stage selected character
  const lessonWords = useMemo(
    () => (lesson ? lesson.wordIds.map((id) => ALL_VOCAB_BY_ID[id]).filter(Boolean) : []),
    [lesson]
  );

  const uniqueChars = useMemo(() => {
    const set = new Set<string>();
    lessonWords.forEach((w) => {
      for (const ch of Array.from(w.hanzi)) {
        if (/[\u4e00-\u9fff]/.test(ch)) set.add(ch);
      }
    });
    return Array.from(set).slice(0, 12);
  }, [lessonWords]);

  const [selectedChar, setSelectedChar] = useState<string>('');
  const activeChar = selectedChar && uniqueChars.includes(selectedChar)
    ? selectedChar
    : uniqueChars[0] ?? '好';

  // Lesson exam state (stage 6)
  const [examStarted, setExamStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [builtTiles, setBuiltTiles] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [correctCount, setCorrectCount] = useState(0);
  const [strokePassed, setStrokePassed] = useState(false);
  const [examFinished, setExamFinished] = useState(false);

  const nextLesson = useMemo(() => {
    if (!lesson) return null;
    const idx = ALL_LESSONS.findIndex((l) => l.id === lesson.id);
    if (idx < 0 || idx >= ALL_LESSONS.length - 1) return null;
    const candidate = ALL_LESSONS[idx + 1];
    return candidate.hskLevel === lesson.hskLevel ? candidate : null;
  }, [lesson]);

  const speakingPhrases = useMemo(() => {
    if (!lesson) return [];
    const list: { hanzi: string; pinyin: string; arabic: string }[] = [];
    const seen = new Set<string>();
    lesson.grammarNote.examples.forEach((ex) => {
      if (!seen.has(ex.hanzi)) {
        seen.add(ex.hanzi);
        list.push(ex);
      }
    });
    lessonWords.forEach((w) => {
      if (list.length < 5 && !seen.has(w.example.hanzi)) {
        seen.add(w.example.hanzi);
        list.push(w.example);
      }
    });
    return list;
  }, [lesson, lessonWords]);

  if (!lesson) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#1C1917]">الدرس غير موجود</h1>
        <p className="text-sm text-[#57534E]">عد إلى خطة المستوى الأول واختر أحد الأيام.</p>
        <Link
          href="/hsk1"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C83E2B] text-white text-sm font-semibold"
        >
          <ArrowRight className="h-4 w-4" />
          <span>العودة لخطة HSK 1</span>
        </Link>
      </div>
    );
  }

  const backHref = lesson.hskLevel === 2 ? '/hsk2' : '/hsk1';
  const completedStages = hydrated ? (data.lessonStages[lesson.id] ?? []) : [];
  const lessonDone = hydrated && Boolean(data.lessonProgress[lesson.id]?.completed);

  const totalExercises = lesson.exercises.length;
  const currentExercise = examStarted && !examFinished ? lesson.exercises[step] : null;

  const goToStage = (stage: LessonStageKey, completeCurrent?: LessonStageKey) => {
    if (completeCurrent) {
      markLessonStageComplete(lesson.id, completeCurrent);
    }
    setActiveStage(stage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetQuestionState = () => {
    setSelectedOption(null);
    setBuiltTiles([]);
    setFeedback('idle');
    setStrokePassed(false);
  };

  const handleCheckAnswer = () => {
    if (!currentExercise) return;
    let isCorrect = false;
    if (currentExercise.type === 'sentence_builder') {
      isCorrect = builtTiles.join('') === (currentExercise.correctOrder ?? []).join('');
    } else if (currentExercise.type === 'stroke_check') {
      isCorrect = strokePassed;
    } else {
      isCorrect = selectedOption === currentExercise.correctOptionId;
    }

    if (isCorrect) {
      playSuccessChime();
      setFeedback('correct');
      setCorrectCount((c) => c + 1);
    } else {
      playErrorBump();
      setFeedback('wrong');
    }
  };

  const handleNextQuestion = () => {
    const nextStep = step + 1;
    resetQuestionState();
    if (nextStep >= totalExercises) {
      const finalScore = Math.max(
        60,
        Math.round((correctCount / Math.max(1, totalExercises)) * 100)
      );
      setExamFinished(true);
      completeLesson(lesson.id, finalScore, lesson.xpReward, lesson.estimatedMinutes ?? 25);
    } else {
      setStep(nextStep);
    }
  };

  const availableTiles = currentExercise?.tiles
    ? currentExercise.tiles.filter((tile) => {
        const usedCount = builtTiles.filter((t) => t === tile).length;
        const totalCount = currentExercise.tiles!.filter((t) => t === tile).length;
        return usedCount < totalCount;
      })
    : [];

  const charMeta = CHARACTER_BY_CHAR[activeChar];

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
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
            <div className="flex items-center gap-2 text-xs font-bold text-[#C83E2B]">
              <span>HSK {lesson.hskLevel ?? 1}</span>
              <span>·</span>
              <span>اليوم {lesson.dayNumber ?? lesson.order}</span>
              <span>·</span>
              <span className="text-[#78716C]">~{lesson.estimatedMinutes ?? 35} دقيقة</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#1C1917] flex items-center gap-2">
              <span>{lesson.titleAr}</span>
              <span dir="ltr" className="font-zh text-lg text-[#57534E] font-semibold">
                {lesson.titleZh}
              </span>
            </h1>
          </div>
        </div>

        <span className="px-3 py-1 rounded-full bg-[#E8F4F0] text-[#1D7A63] text-xs font-bold">
          {lessonDone ? '✓ يوم مكتمل' : `المراحل: ${completedStages.length}/6`}
        </span>
      </div>

      {/* 6-Stage Interactive Stepper */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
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

      {/* STAGE 1: الكلمات (Vocabulary + Native Audio) */}
      {activeStage === 'words' && (
        <section className="paper-card p-5 sm:p-6 bg-white space-y-5">
          <div className="border-b border-[#E7E0D5] pb-4">
            <h2 className="text-lg font-bold text-[#1C1917]">١. كلمات الدرس ({lessonWords.length} كلمة)</h2>
            <p className="text-xs text-[#57534E] mt-1">
              استمع للنطق الصيني الأصلي (طبيعي أو بطيء)، واحفظ الكلمات الأساسية قبل الانتقال إلى الجمل.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {lessonWords.map((w) => {
              const saved = data.savedWords.includes(w.id);
              return (
                <div
                  key={w.id}
                  className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] hover:border-[#C83E2B] transition-colors space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => openWordById(w.id)}
                      className="text-right cursor-pointer"
                    >
                      <ToneText text={w.hanzi} tones={w.tones} className="text-3xl font-bold" />
                      <p dir="ltr" className="text-xs font-bold text-[#78716C] text-right mt-1">{w.pinyin}</p>
                    </button>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => speakChinese(w.hanzi, { fallbackTones: w.tones })}
                        className="h-9 w-9 rounded-xl bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center hover:bg-[#C83E2B] hover:text-white cursor-pointer"
                        title="نطق أصلي طبيعي"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => speakChinese(w.hanzi, { slow: true, fallbackTones: w.tones })}
                        className="h-9 w-9 rounded-xl bg-white border border-[#E7E0D5] text-[#57534E] flex items-center justify-center hover:bg-[#F3EDE3] cursor-pointer"
                        title="نطق أصلي بطيء"
                      >
                        <Turtle className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSavedWord(w.id)}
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
                    {w.measureWord && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#FBF2E6] text-[#B45309]">
                        أداة عد: <span className="font-zh">{w.measureWord.hanzi}</span>
                      </span>
                    )}
                  </div>
                  {w.radicalNote && (
                    <p className="text-[11px] text-[#1D7A63]">{w.radicalNote}</p>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => goToStage('sentences', 'words')}
            className="w-full py-3.5 px-6 rounded-xl bg-[#C83E2B] text-white font-bold text-sm hover:bg-[#A63020] inline-flex items-center justify-center gap-2 cursor-pointer seal-shadow"
          >
            <span>حفظت الكلمات — التالي: الجمل بنطق أصلي</span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </section>
      )}

      {/* STAGE 2: الجمل (Words in Sentences + Native Audio) */}
      {activeStage === 'sentences' && (
        <section className="paper-card p-5 sm:p-6 bg-white space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E0D5] pb-4">
            <div>
              <h2 className="text-lg font-bold text-[#1C1917]">٢. الكلمات داخل جمل طبيعية</h2>
              <p className="text-xs text-[#57534E] mt-1">
                استمع لكل جملة بنطق متحدث أصلي واختبر نفسك بإخفاء Pinyin والترجمة العربية.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowPinyin((v) => !v)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1 cursor-pointer ${
                  showPinyin ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-[#FAF7F2] text-[#57534E] border-[#E7E0D5]'
                }`}
              >
                {showPinyin ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                <span>Pinyin</span>
              </button>
              <button
                type="button"
                onClick={() => setShowArabic((v) => !v)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1 cursor-pointer ${
                  showArabic ? 'bg-[#1D7A63] text-white border-[#1D7A63]' : 'bg-[#FAF7F2] text-[#57534E] border-[#E7E0D5]'
                }`}
              >
                {showArabic ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                <span>العربية</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {lessonWords.map((w) => (
              <div key={w.id} className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] flex items-start justify-between gap-4">
                <div className="space-y-1">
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

                <div className="flex flex-col gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => speakChinese(w.example.hanzi)}
                    className="h-9 w-9 rounded-xl bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center hover:bg-[#C83E2B] hover:text-white cursor-pointer"
                    title="استماع طبيعي"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => speakChinese(w.example.hanzi, { slow: true })}
                    className="h-9 w-9 rounded-xl bg-white border border-[#E7E0D5] text-[#57534E] flex items-center justify-center hover:bg-[#F3EDE3] cursor-pointer"
                    title="استماع بطيء"
                  >
                    <Turtle className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => goToStage('speaking', 'sentences')}
            className="w-full py-3.5 px-6 rounded-xl bg-[#C83E2B] text-white font-bold text-sm hover:bg-[#A63020] inline-flex items-center justify-center gap-2 cursor-pointer seal-shadow"
          >
            <span>التالي: استوديو التحدث (صوت / فيديو)</span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </section>
      )}

      {/* STAGE 3: التحدث (Audio/Video Recorder + Native Comparison + Score) */}
      {activeStage === 'speaking' && (
        <section className="paper-card p-5 sm:p-6 bg-white space-y-5">
          <div className="border-b border-[#E7E0D5] pb-4">
            <h2 className="text-lg font-bold text-[#1C1917]">٣. استوديو التحدث والمقارنة الصوتية</h2>
            <p className="text-xs text-[#57534E] mt-1">
              سجّل صوتك أو فيديو، راجعه وقارنه مباشرة بالمقطع الأصلي، واحفظ تقييمك للنطق.
            </p>
          </div>

          <SpeakingStudio
            lessonId={lesson.id}
            phrases={speakingPhrases}
            onCompleteStage={() => markLessonStageComplete(lesson.id, 'speaking')}
          />

          <button
            type="button"
            onClick={() => goToStage('writing', 'speaking')}
            className="w-full py-3.5 px-6 rounded-xl bg-[#C83E2B] text-white font-bold text-sm hover:bg-[#A63020] inline-flex items-center justify-center gap-2 cursor-pointer seal-shadow"
          >
            <span>التالي: تعلّم كتابة الرموز بالحركات</span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </section>
      )}

      {/* STAGE 4: الكتابة (Writing Studio — HanziStrokePad) */}
      {activeStage === 'writing' && (
        <section className="paper-card p-5 sm:p-6 bg-white space-y-5">
          <div className="border-b border-[#E7E0D5] pb-4">
            <h2 className="text-lg font-bold text-[#1C1917]">٤. تعليم وكتابة رموز الدرس بالحركات</h2>
            <p className="text-xs text-[#57534E] mt-1">
              اختر أي رمز من كلمات الدرس لمشاهدة ترتيب الحركات أو التدرب بالرسم المباشر.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {uniqueChars.map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setSelectedChar(ch)}
                className={`h-12 w-12 rounded-xl border font-zh text-2xl font-bold cursor-pointer transition-all ${
                  activeChar === ch
                    ? 'bg-[#C83E2B] text-white border-[#C83E2B] shadow-sm'
                    : 'bg-[#FAF7F2] text-[#1C1917] border-[#E7E0D5] hover:border-[#C83E2B]'
                }`}
              >
                {ch}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center pt-2">
            <div className="md:col-span-6 flex justify-center">
              <HanziStrokePad char={activeChar} size={240} />
            </div>
            <div className="md:col-span-6 p-5 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-zh text-4xl font-bold text-[#C83E2B]">{activeChar}</span>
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
              ) : (
                <p className="text-sm text-[#57534E]">
                  تذكّر القواعد الذهبية للكتابة: من الأعلى إلى الأسفل، ومن اليسار إلى اليمين، والأفقي قبل العمودي.
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => goToStage('grammar', 'writing')}
            className="w-full py-3.5 px-6 rounded-xl bg-[#C83E2B] text-white font-bold text-sm hover:bg-[#A63020] inline-flex items-center justify-center gap-2 cursor-pointer seal-shadow"
          >
            <span>التالي: قواعد الدرس المبسّطة</span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </section>
      )}

      {/* STAGE 5: القواعد (Grammar) */}
      {activeStage === 'grammar' && (
        <section className="paper-card p-5 sm:p-6 bg-white space-y-5">
          <div className="border-b border-[#E7E0D5] pb-4">
            <h2 className="text-lg font-bold text-[#1C1917]">٥. القواعد المبسطة · {lesson.grammarNote.titleAr}</h2>
          </div>

          <div className="p-5 rounded-2xl bg-[#E8F4F0]/70 border border-[#1D7A63]/20 space-y-4">
            <div
              dir="ltr"
              className="px-4 py-3 rounded-xl bg-white border border-[#1D7A63]/25 text-base font-bold text-[#1C1917] text-center"
            >
              {lesson.grammarNote.pattern}
            </div>
            <p className="text-sm sm:text-base text-[#1C1917]/90 leading-relaxed">
              {lesson.grammarNote.explanationAr}
            </p>
            <div className="space-y-2.5 pt-1">
              {lesson.grammarNote.examples.map((ex, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-white border border-[#E7E0D5]"
                >
                  <div>
                    <p dir="ltr" className="font-zh text-lg font-bold text-[#1C1917] text-right">{ex.hanzi}</p>
                    <p dir="ltr" className="text-xs text-[#78716C] text-right">{ex.pinyin}</p>
                    <p className="text-sm text-[#57534E] mt-0.5">{ex.arabic}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakChinese(ex.hanzi)}
                    className="h-9 w-9 rounded-xl bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center shrink-0 hover:bg-[#C83E2B] hover:text-white cursor-pointer"
                    aria-label="استماع"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => goToStage('exam', 'grammar')}
            className="w-full py-3.5 px-6 rounded-xl bg-[#C83E2B] text-white font-bold text-sm hover:bg-[#A63020] inline-flex items-center justify-center gap-2 cursor-pointer seal-shadow"
          >
            <span>التالي: المراجعة النهائية وامتحان الدرس</span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </section>
      )}

      {/* STAGE 6: المراجعة والامتحان النهائي للدرس */}
      {activeStage === 'exam' && (
        <section className="paper-card p-5 sm:p-6 bg-white space-y-6">
          {!examStarted && !examFinished && (
            <div className="space-y-5">
              <div className="border-b border-[#E7E0D5] pb-4">
                <h2 className="text-lg font-bold text-[#1C1917]">٦. المراجعة النهائية وامتحان الدرس</h2>
                <p className="text-xs text-[#57534E] mt-1">
                  راجع الكلمات والقاعدة بسرعة ثم أجب عن امتحان اليوم المكوّن من {totalExercises} أسئلة لحصد النقاط وفتح اليوم التالي.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-3">
                <p className="text-xs font-bold text-[#78716C]">ملخص سريع قبل الامتحان:</p>
                <div className="flex flex-wrap gap-2">
                  {lessonWords.map((w) => (
                    <span
                      key={w.id}
                      className="px-2.5 py-1 rounded-lg bg-white border border-[#E7E0D5] text-xs inline-flex items-center gap-1.5"
                    >
                      <ToneText text={w.hanzi} tones={w.tones} className="font-bold" />
                      <span className="text-[#57534E]">{w.arabic.split('/')[0]}</span>
                    </span>
                  ))}
                </div>
                <p className="text-xs text-[#1D7A63] font-semibold">
                  القاعدة الأساسية: <span dir="ltr">{lesson.grammarNote.pattern}</span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setExamStarted(true);
                  setStep(0);
                  setCorrectCount(0);
                  resetQuestionState();
                }}
                className="w-full py-3.5 px-6 rounded-xl bg-[#C83E2B] text-white font-bold text-base hover:bg-[#A63020] seal-shadow inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ClipboardCheck className="h-5 w-5" />
                <span>ابدأ امتحان الدرس الآن ({totalExercises} أسئلة)</span>
              </button>
            </div>
          )}

          {currentExercise && (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="px-3 py-1 rounded-lg bg-[#F3EDE3] text-[#57534E]">
                  {currentExercise.type === 'listen_choice' && 'استماع وفهم'}
                  {currentExercise.type === 'meaning_match' && 'معاني ورموز'}
                  {currentExercise.type === 'tone_pick' && 'تمييز النغمة'}
                  {currentExercise.type === 'sentence_builder' && 'بناء الجملة'}
                  {currentExercise.type === 'stroke_check' && 'اختبار الكتابة بالحركات'}
                </span>
                <span className="text-[#78716C]">سؤال {step + 1} من {totalExercises}</span>
              </div>

              <h3 className="text-xl font-bold text-[#1C1917] leading-snug">{currentExercise.promptAr}</h3>

              {currentExercise.audioText && (
                <div className="flex items-center gap-3 p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5]">
                  <button
                    type="button"
                    onClick={() => speakChinese(currentExercise.audioText!)}
                    className="px-5 py-2.5 rounded-xl bg-[#C83E2B] text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Volume2 className="h-5 w-5" />
                    <span>تشغيل الصوت الأصلي</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakChinese(currentExercise.audioText!, { slow: true })}
                    className="px-4 py-2.5 rounded-xl bg-white border border-[#E7E0D5] text-[#57534E] font-semibold text-sm inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Turtle className="h-4 w-4" />
                    <span>بطيء</span>
                  </button>
                </div>
              )}

              {currentExercise.options && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentExercise.options.map((opt) => {
                    const isSelected = selectedOption === opt.id;
                    const isRight = opt.id === currentExercise.correctOptionId;
                    let cls = 'bg-[#FAF7F2] border-[#E7E0D5] text-[#1C1917] hover:border-[#C83E2B]';
                    if (feedback === 'idle' && isSelected) {
                      cls = 'bg-[#FBECE9] border-[#C83E2B] text-[#1C1917] ring-2 ring-[#C83E2B]/20';
                    } else if (feedback !== 'idle') {
                      if (isRight) cls = 'bg-[#E8F4F0] border-[#1D7A63] text-[#1D7A63]';
                      else if (isSelected && !isRight) cls = 'bg-[#FBECE9] border-[#C83E2B] text-[#C83E2B]';
                    }
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={feedback !== 'idle'}
                        onClick={() => setSelectedOption(opt.id)}
                        className={`p-4 rounded-2xl border-2 text-right transition-all cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <p className="text-lg font-bold font-zh">{opt.label}</p>
                        {opt.sub && <p dir="ltr" className="text-xs text-[#78716C] text-right mt-1">{opt.sub}</p>}
                      </button>
                    );
                  })}
                </div>
              )}

              {currentExercise.type === 'sentence_builder' && (
                <div className="space-y-4">
                  <div
                    dir="ltr"
                    className="min-h-[72px] p-4 rounded-2xl bg-[#FAF7F2] border-2 border-dashed border-[#D6CBB9] flex flex-wrap items-center justify-center gap-2"
                  >
                    {builtTiles.length === 0 ? (
                      <span className="text-sm text-[#78716C]">اضغط على البطاقات بالأسفل لترتيب الجملة هنا</span>
                    ) : (
                      builtTiles.map((tile, i) => (
                        <button
                          key={`${tile}-${i}`}
                          type="button"
                          onClick={() => feedback === 'idle' && setBuiltTiles((prev) => prev.filter((_, idx) => idx !== i))}
                          className="px-4 py-2 rounded-xl bg-white border-2 border-[#C83E2B] text-[#1C1917] font-zh text-xl font-bold shadow-sm cursor-pointer"
                        >
                          {tile}
                        </button>
                      ))
                    )}
                  </div>
                  <div dir="ltr" className="flex flex-wrap items-center justify-center gap-2.5">
                    {availableTiles.map((tile, i) => (
                      <button
                        key={`${tile}-avail-${i}`}
                        type="button"
                        onClick={() => feedback === 'idle' && setBuiltTiles((prev) => [...prev, tile])}
                        className="px-5 py-2.5 rounded-xl bg-white border border-[#E7E0D5] text-[#1C1917] font-zh text-xl font-bold hover:border-[#C83E2B] shadow-sm cursor-pointer"
                      >
                        {tile}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {currentExercise.type === 'stroke_check' && currentExercise.targetChar && (
                <div className="flex flex-col items-center gap-3 py-2">
                  <HanziStrokePad
                    char={currentExercise.targetChar}
                    size={230}
                    initialMode="quiz"
                    onQuizComplete={() => {
                      setStrokePassed(true);
                      playSuccessChime();
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setStrokePassed(true)}
                    className="text-xs text-[#78716C] underline hover:text-[#1C1917] cursor-pointer"
                  >
                    {strokePassed ? '✓ تم إتقان الرسم بنجاح!' : 'شاهدت الترتيب وأرغب بالمتابعة'}
                  </button>
                </div>
              )}

              {feedback !== 'idle' && (
                <div
                  className={`p-4 rounded-2xl border flex items-start gap-3 ${
                    feedback === 'correct'
                      ? 'bg-[#E8F4F0] border-[#1D7A63]/30 text-[#1D7A63]'
                      : 'bg-[#FBECE9] border-[#C83E2B]/30 text-[#C83E2B]'
                  }`}
                >
                  {feedback === 'correct' ? (
                    <CheckCircle2 className="h-6 w-6 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="h-6 w-6 shrink-0 mt-0.5" />
                  )}
                  <div className="text-sm leading-relaxed">
                    <p className="font-bold">{feedback === 'correct' ? 'إجابة ممتازة!' : 'توضيح الإجابة:'}</p>
                    <p className="text-[#1C1917] mt-0.5">{currentExercise.explanationAr}</p>
                  </div>
                </div>
              )}

              {feedback === 'idle' ? (
                <button
                  type="button"
                  onClick={handleCheckAnswer}
                  disabled={
                    currentExercise.type === 'sentence_builder'
                      ? builtTiles.length === 0
                      : currentExercise.type === 'stroke_check'
                      ? !strokePassed
                      : !selectedOption
                  }
                  className="w-full py-3.5 px-6 rounded-xl bg-[#C83E2B] text-white font-bold text-base hover:bg-[#A63020] disabled:bg-[#E7E0D5] disabled:text-[#78716C] cursor-pointer disabled:cursor-not-allowed"
                >
                  تحقّق من الإجابة
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="w-full py-3.5 px-6 rounded-xl bg-[#1D7A63] text-white font-bold text-base hover:bg-[#166250] inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{step + 1 >= totalExercises ? 'إنهاء اليوم وحصد النقاط' : 'السؤال التالي'}</span>
                  <ArrowLeft className="h-5 w-5" />
                </button>
              )}
            </div>
          )}

          {examFinished && (
            <div className="py-6 text-center space-y-5">
              <div className="mx-auto h-16 w-16 rounded-2xl bg-[#FBF2E6] text-[#D9822B] flex items-center justify-center">
                <Award className="h-9 w-9" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-[#1C1917]">
                  أحسنت! أتممت اليوم {lesson.dayNumber}: «{lesson.titleAr}»
                </h3>
                <p className="text-sm text-[#57534E] mt-1">
                  تم حفظ التقدم وإضافة وقت المذاكرة في تقويم إنجازاتك تلقائياً.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
                <div className="p-4 rounded-2xl bg-[#E8F4F0] border border-[#1D7A63]/20">
                  <p className="text-2xl font-bold text-[#1D7A63]">
                    {Math.max(60, Math.round((correctCount / Math.max(1, totalExercises)) * 100))}%
                  </p>
                  <p className="text-xs text-[#57534E]">دقة الامتحان</p>
                </div>
                <div className="p-4 rounded-2xl bg-[#FBF2E6] border border-[#D9822B]/20">
                  <p className="text-2xl font-bold text-[#B45309] inline-flex items-center gap-1">
                    <Sparkles className="h-5 w-5" />+{lesson.xpReward}
                  </p>
                  <p className="text-xs text-[#57534E]">نقطة XP</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {nextLesson && (
                  <Link
                    href={`/learn/${nextLesson.id}`}
                    className="px-6 py-3 rounded-xl bg-[#C83E2B] text-white font-bold text-sm hover:bg-[#A63020] inline-flex items-center gap-2 seal-shadow"
                  >
                    <span>اليوم التالي ({nextLesson.dayNumber}): {nextLesson.titleAr}</span>
                    <ArrowLeft className="h-4 w-4" />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setExamStarted(false);
                    setExamFinished(false);
                    setStep(0);
                    setCorrectCount(0);
                    resetQuestionState();
                  }}
                  className="px-5 py-3 rounded-xl bg-[#F3EDE3] text-[#1C1917] font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>إعادة الامتحان</span>
                </button>
                <Link
                  href={backHref}
                  className="px-5 py-3 rounded-xl bg-white border border-[#E7E0D5] text-[#57534E] font-semibold text-sm"
                >
                  قائمة الأيام
                </Link>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default function LessonPlayerPage({ params }: { params: Promise<{ lessonId: string }> }) {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-[#78716C]">جارٍ تحميل الدرس...</div>}>
      <LessonPlayerInner params={params} />
    </Suspense>
  );
}
