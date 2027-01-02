'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  MessageSquare,
  PenTool,
  RotateCcw,
  Sparkles,
  Turtle,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { ExerciseType, Lesson, LessonExercise, VocabWord } from '@/types/learning';
import { CHARACTER_BY_CHAR } from '@/data/characters';
import { HSK1_OFFICIAL_GRAMMAR } from '@/data/hsk1-grammar-official';
import { playErrorBump, playSuccessChime, speakChinese } from '@/lib/audio';
import { useLearning } from '@/lib/store';
import { translateGrammarGroupAr } from '@/lib/syllabus-lesson-builder';
import { ToneText } from '@/components/ToneText';
import { HanziStrokePad } from '@/components/HanziStrokePad';

interface ComprehensiveReviewAndExamProps {
  lesson: Lesson;
  lessonWords: VocabWord[];
  uniqueChars: string[];
  nextLesson: Lesson | null;
}

interface AnswerRecord {
  exercise: LessonExercise;
  chosenLabel: string;
  correctLabel: string;
  isCorrect: boolean;
}

const EXERCISE_BADGE: Record<ExerciseType, string> = {
  listen_choice: 'استماع وفهم',
  meaning_match: 'مفردات ومعانٍ',
  grammar_choice: 'قواعد نحوية',
  reading_choice: 'قراءة وفهم حوار',
  sentence_builder: 'بناء الجملة',
  tone_pick: 'تمييز النغمات',
  stroke_check: 'كتابة بالحركات',
};

export function ComprehensiveReviewAndExam({
  lesson,
  lessonWords,
  uniqueChars,
  nextLesson,
}: ComprehensiveReviewAndExamProps) {
  const { completeLesson } = useLearning();

  const [mainTab, setMainTab] = useState<'review' | 'exam'>('review');
  const [reviewSubTab, setReviewSubTab] = useState<'cards' | 'sentences' | 'chars' | 'grammar'>('cards');
  const [flippedWords, setFlippedWords] = useState<Record<string, boolean>>({});
  const [knownWords, setKnownWords] = useState<Record<string, boolean>>({});
  const [showReviewArabic, setShowReviewArabic] = useState(true);

  // Exam state
  const [examStarted, setExamStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [builtTiles, setBuiltTiles] = useState<string[]>([]);
  const [strokePassed, setStrokePassed] = useState(false);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [examFinished, setExamFinished] = useState(false);

  const officialPoints = useMemo(() => {
    const nos = lesson.grammarNote.officialNos ?? [];
    return HSK1_OFFICIAL_GRAMMAR.filter((g) => nos.includes(g.officialNo));
  }, [lesson.grammarNote.officialNos]);

  const totalExercises = lesson.exercises.length;
  const currentExercise = examStarted && !examFinished ? lesson.exercises[step] : null;
  const knownCount = useMemo(
    () => lessonWords.filter((w) => knownWords[w.id]).length,
    [lessonWords, knownWords]
  );

  const resetQuestionState = () => {
    setSelectedOption(null);
    setBuiltTiles([]);
    setStrokePassed(false);
    setFeedback('idle');
  };

  const startExam = () => {
    setMainTab('exam');
    setExamStarted(true);
    setExamFinished(false);
    setStep(0);
    setRecords([]);
    resetQuestionState();
  };

  const handleCheckAnswer = () => {
    if (!currentExercise) return;
    let isCorrect = false;
    let chosenLabel = '';
    let correctLabel = '';

    if (currentExercise.type === 'sentence_builder') {
      chosenLabel = builtTiles.join('');
      correctLabel = (currentExercise.correctOrder ?? []).join('');
      isCorrect = chosenLabel === correctLabel;
    } else if (currentExercise.type === 'stroke_check') {
      chosenLabel = strokePassed ? `رسم الرمز ${currentExercise.targetChar}` : 'لم يُكمل الرسم';
      correctLabel = `رسم الرمز ${currentExercise.targetChar} بالترتيب الصحيح`;
      isCorrect = strokePassed;
    } else {
      const chosenObj = currentExercise.options?.find((o) => o.id === selectedOption);
      const rightObj = currentExercise.options?.find((o) => o.id === currentExercise.correctOptionId);
      chosenLabel = chosenObj?.label ?? '—';
      correctLabel = rightObj?.label ?? '—';
      isCorrect = selectedOption === currentExercise.correctOptionId;
    }

    if (isCorrect) playSuccessChime();
    else playErrorBump();

    setFeedback(isCorrect ? 'correct' : 'wrong');
    setRecords((prev) => [
      ...prev,
      { exercise: currentExercise, chosenLabel, correctLabel, isCorrect },
    ]);
  };

  const handleNextQuestion = () => {
    const nextStep = step + 1;
    resetQuestionState();
    if (nextStep >= totalExercises) {
      const correctTotal = records.filter((r) => r.isCorrect).length;
      const score = Math.round((correctTotal / Math.max(1, totalExercises)) * 100);
      setExamFinished(true);
      completeLesson(lesson.id, Math.max(score, 0), lesson.xpReward, lesson.estimatedMinutes ?? 35);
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

  const finalCorrect = records.filter((r) => r.isCorrect).length;
  const finalScore = Math.round((finalCorrect / Math.max(1, totalExercises)) * 100);

  const domainStats = useMemo(() => {
    const map: Partial<Record<ExerciseType, { right: number; total: number }>> = {};
    records.forEach((r) => {
      const entry = map[r.exercise.type] ?? { right: 0, total: 0 };
      entry.total += 1;
      if (r.isCorrect) entry.right += 1;
      map[r.exercise.type] = entry;
    });
    return Object.entries(map) as [ExerciseType, { right: number; total: number }][];
  }, [records]);

  return (
    <div className="space-y-6">
      {/* Main 2-Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E0D5] pb-4">
        <div className="inline-flex p-1 rounded-xl bg-[#F3EDE3] border border-[#E7E0D5]">
          <button
            type="button"
            onClick={() => setMainTab('review')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              mainTab === 'review' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'
            }`}
          >
            <BookOpen className="h-4 w-4 text-[#1D7A63]" />
            <span>المراجعة الشاملة للدرس</span>
          </button>
          <button
            type="button"
            onClick={() => setMainTab('exam')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              mainTab === 'exam' ? 'bg-white text-[#C83E2B] shadow-sm' : 'text-[#57534E]'
            }`}
          >
            <ClipboardCheck className="h-4 w-4 text-[#C83E2B]" />
            <span>الامتحان الشامل ({totalExercises} أسئلة)</span>
          </button>
        </div>

        {mainTab === 'review' && (
          <span className="text-xs font-bold text-[#1D7A63]">
            أتقنت {knownCount} / {lessonWords.length} كلمة
          </span>
        )}
      </div>

      {/* TAB 1: COMPREHENSIVE 4-PART REVIEW */}
      {mainTab === 'review' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'cards' as const, label: `بطاقات الكلمات (${lessonWords.length})`, icon: Sparkles },
              { key: 'sentences' as const, label: 'الجمل والحوار', icon: MessageSquare },
              { key: 'chars' as const, label: `خريطة الرموز (${uniqueChars.length})`, icon: PenTool },
              { key: 'grammar' as const, label: 'ملخص القواعد والأخطاء', icon: BookOpen },
            ].map((st) => {
              const Icon = st.icon;
              return (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => setReviewSubTab(st.key)}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    reviewSubTab === st.key
                      ? 'bg-[#1C1917] text-white border-[#1C1917]'
                      : 'bg-[#FAF7F2] text-[#57534E] border-[#E7E0D5] hover:border-[#C83E2B]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{st.label}</span>
                </button>
              );
            })}
          </div>

          {/* Sub-tab 1: Flip Cards */}
          {reviewSubTab === 'cards' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {lessonWords.map((w) => {
                const flipped = Boolean(flippedWords[w.id]);
                const known = Boolean(knownWords[w.id]);
                return (
                  <div
                    key={w.id}
                    className={`p-4 rounded-2xl border space-y-3 transition-all ${
                      known ? 'bg-[#E8F4F0]/55 border-[#1D7A63]/35' : 'bg-[#FAF7F2] border-[#E7E0D5]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setFlippedWords((prev) => ({ ...prev, [w.id]: !prev[w.id] }))
                      }
                      className="w-full text-center py-3 cursor-pointer space-y-1"
                    >
                      <ToneText text={w.hanzi} tones={w.tones} className="text-3xl font-bold block" />
                      {flipped ? (
                        <>
                          <p dir="ltr" className="text-xs font-bold text-[#C83E2B]">{w.pinyin}</p>
                          <p className="text-sm font-bold text-[#1C1917]">{w.arabic}</p>
                        </>
                      ) : (
                        <p className="text-[11px] text-[#78716C] pt-1">اضغط لكشف النطق والمعنى</p>
                      )}
                    </button>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E7E0D5]/80">
                      <button
                        type="button"
                        onClick={() => speakChinese(w.hanzi, { fallbackTones: w.tones })}
                        className="h-8 w-8 rounded-lg bg-white border border-[#E7E0D5] text-[#C83E2B] flex items-center justify-center cursor-pointer"
                        aria-label="نطق الكلمة"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setKnownWords((prev) => ({ ...prev, [w.id]: true }))}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                            known ? 'bg-[#1D7A63] text-white' : 'bg-white border border-[#E7E0D5] text-[#1D7A63]'
                          }`}
                        >
                          أعرفها ✓
                        </button>
                        <button
                          type="button"
                          onClick={() => setKnownWords((prev) => ({ ...prev, [w.id]: false }))}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white border border-[#E7E0D5] text-[#78716C] cursor-pointer"
                        >
                          راجعها
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Sub-tab 2: Sentences & Dialogue */}
          {reviewSubTab === 'sentences' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowReviewArabic((v) => !v)}
                  className="px-3 py-1.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-xs font-bold text-[#57534E] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {showReviewArabic ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  <span>{showReviewArabic ? 'إخفاء الترجمة لاختبار نفسك' : 'إظهار الترجمة العربية'}</span>
                </button>
              </div>

              {lesson.dialogue && (
                <div className="p-4 rounded-2xl bg-[#E8F4F0]/55 border border-[#1D7A63]/25 space-y-2">
                  <p className="text-xs font-bold text-[#1D7A63]">حوار الدرس: {lesson.dialogue.titleAr}</p>
                  {lesson.dialogue.lines.map((l, i) => (
                    <div key={i} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-[#E7E0D5]">
                      <div>
                        <p dir="ltr" className="font-zh font-bold text-[#1C1917] text-right">{l.hanzi}</p>
                        {showReviewArabic && <p className="text-xs text-[#57534E]">{l.arabic}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => speakChinese(l.hanzi)}
                        className="h-8 w-8 rounded-lg bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center shrink-0 cursor-pointer"
                        aria-label="نطق"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                {lessonWords.slice(0, 12).map((w) => (
                  <div key={w.id} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5]">
                    <div>
                      <p dir="ltr" className="font-zh font-bold text-[#1C1917] text-right">{w.example.hanzi}</p>
                      <p dir="ltr" className="text-[11px] text-[#78716C] text-right">{w.example.pinyin}</p>
                      {showReviewArabic && <p className="text-xs text-[#57534E]">{w.example.arabic}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => speakChinese(w.example.hanzi)}
                      className="h-8 w-8 rounded-lg bg-white border border-[#E7E0D5] text-[#C83E2B] flex items-center justify-center shrink-0 cursor-pointer"
                      aria-label="نطق"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sub-tab 3: Character Stroke Map */}
          {reviewSubTab === 'chars' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
              {uniqueChars.map((ch) => {
                const meta = CHARACTER_BY_CHAR[ch];
                return (
                  <div key={ch} className="p-3 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] text-center space-y-1">
                    <span className="font-zh text-3xl font-bold text-[#1C1917] block">{ch}</span>
                    {meta ? (
                      <>
                        <p dir="ltr" className="text-[11px] font-bold text-[#C83E2B]">{meta.pinyin}</p>
                        <p className="text-[11px] font-semibold text-[#1C1917] truncate">{meta.arabic.split('/')[0]}</p>
                        <p className="text-[10px] text-[#78716C]">{meta.strokes} حركات · {meta.radical}</p>
                        {meta.writingRequired && (
                          <span className="inline-block px-1.5 py-0.5 rounded bg-[#E8F4F0] text-[#1D7A63] text-[9px] font-bold">
                            مطلوب للكتابة
                          </span>
                        )}
                      </>
                    ) : (
                      <p className="text-[10px] text-[#78716C]">رمز أساسي</p>
                    )}
                    <button
                      type="button"
                      onClick={() => speakChinese(ch, { slow: true })}
                      className="mt-1 px-2 py-1 rounded-lg bg-white border border-[#E7E0D5] text-[#C83E2B] inline-flex items-center gap-1 text-[10px] font-bold cursor-pointer"
                    >
                      <Volume2 className="h-3 w-3" />
                      <span>نطق</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Sub-tab 4: Grammar Cheat Sheet */}
          {reviewSubTab === 'grammar' && (
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-[#E8F4F0]/65 border border-[#1D7A63]/25 space-y-2">
                <p className="text-xs font-bold text-[#1D7A63]">القاعدة المحورية: {lesson.grammarNote.titleAr}</p>
                <p dir="ltr" className="font-zh text-base font-bold text-[#1C1917] text-center bg-white rounded-xl p-2.5 border border-[#1D7A63]/25">
                  {lesson.grammarNote.pattern}
                </p>
                <p className="text-xs text-[#57534E] leading-relaxed">{lesson.grammarNote.explanationAr}</p>
              </div>
              {officialPoints.map((pt) => (
                <div key={pt.officialNo} className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-1.5 text-xs">
                  <p className="font-bold text-[#1C1917]">#{pt.officialNo} · {pt.titleAr}</p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <span className="text-[#C83E2B] font-zh">❌ {pt.mistakeWrong}</span>
                    <span className="text-[#1D7A63] font-zh font-bold">✅ {pt.mistakeRight}</span>
                  </div>
                  <p className="text-[#57534E]">{pt.mistakeNoteAr}</p>
                </div>
              ))}
              {lesson.officialSyllabusGrammar && lesson.officialSyllabusGrammar.length > 0 && (
                <div className="space-y-2 pt-1">
                  <p className="text-xs font-bold text-[#1D7A63]">
                    القواعد الرسمية لهذا اليوم (GF0025-2021 · {lesson.officialSyllabusGrammar.length}):
                  </p>
                  {lesson.officialSyllabusGrammar.map((g, idx) => (
                    <div
                      key={`${g.no}-${idx}`}
                      className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1 min-w-0">
                        <p className="font-bold text-[#1C1917]">
                          #{g.no} · {translateGrammarGroupAr(g.group, g.category)}
                        </p>
                        {g.details && (
                          <p dir="ltr" className="font-zh text-sm font-bold text-[#C83E2B] text-right">
                            {g.details}
                          </p>
                        )}
                        {g.content && (
                          <p dir="ltr" className="font-zh text-[#57534E] text-right">{g.content}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => speakChinese(g.details || g.content || g.category)}
                        className="h-8 w-8 rounded-lg bg-white border border-[#E7E0D5] text-[#C83E2B] flex items-center justify-center shrink-0 cursor-pointer"
                        aria-label="نطق القاعدة"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={startExam}
            className="w-full py-3.5 px-6 rounded-xl bg-[#C83E2B] text-white font-bold text-base hover:bg-[#A63020] seal-shadow inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <ClipboardCheck className="h-5 w-5" />
            <span>أنهيت المراجعة — ابدأ الامتحان الشامل ({totalExercises} أسئلة)</span>
          </button>
        </div>
      )}

      {/* TAB 2: COMPREHENSIVE EXAM */}
      {mainTab === 'exam' && (
        <div className="space-y-5">
          {!examStarted && !examFinished && (
            <div className="p-6 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] text-center space-y-4">
              <ClipboardCheck className="h-10 w-10 text-[#C83E2B] mx-auto" />
              <div className="space-y-1 max-w-lg mx-auto">
                <h3 className="text-xl font-bold text-[#1C1917]">الامتحان الشامل لليوم {lesson.dayNumber ?? lesson.order}</h3>
                <p className="text-sm text-[#57534E]">
                  يغطي جميع المهارات في {totalExercises} أسئلة: الاستماع، المفردات، القواعد النحوية، قراءة الحوار، بناء الجملة، تمييز النغمات، والكتابة بالحركات.
                </p>
              </div>
              <button
                type="button"
                onClick={startExam}
                className="px-8 py-3.5 rounded-xl bg-[#C83E2B] text-white font-bold text-base hover:bg-[#A63020] seal-shadow cursor-pointer"
              >
                ابدأ الامتحان الآن
              </button>
            </div>
          )}

          {currentExercise && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                <span className="px-3 py-1 rounded-lg bg-[#F3EDE3] text-[#57534E]">
                  {EXERCISE_BADGE[currentExercise.type]}
                </span>
                <span className="text-[#78716C]">سؤال {step + 1} من {totalExercises}</span>
              </div>

              <div className="h-2 rounded-full bg-[#E7E0D5] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#C83E2B] transition-all"
                  style={{ width: `${((step + 1) / Math.max(1, totalExercises)) * 100}%` }}
                />
              </div>

              <h3 className="text-lg sm:text-xl font-bold text-[#1C1917] leading-snug">
                {currentExercise.promptAr}
              </h3>

              {currentExercise.passageZh && (
                <div
                  dir="ltr"
                  className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-1 text-right"
                >
                  <p className="font-zh text-xl font-bold text-[#1C1917] whitespace-pre-line">
                    {currentExercise.passageZh}
                  </p>
                  {currentExercise.pinyinHint && (
                    <p className="text-xs text-[#78716C]">{currentExercise.pinyinHint}</p>
                  )}
                </div>
              )}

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
                      cls = 'bg-[#FBECE9] border-[#C83E2B] ring-2 ring-[#C83E2B]/20';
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
                        <p className="text-base sm:text-lg font-bold font-zh">{opt.label}</p>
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
                  <span>{step + 1 >= totalExercises ? 'عرض التقرير النهائي وحصد النقاط' : 'السؤال التالي'}</span>
                  <ArrowLeft className="h-5 w-5" />
                </button>
              )}
            </div>
          )}

          {/* Exam Completed Report with Question-by-Question Review Breakdown */}
          {examFinished && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] text-center space-y-3">
                <Award className="h-14 w-14 text-[#D9822B] mx-auto" />
                <h3 className="text-2xl font-bold text-[#1C1917]">
                  أتممت اليوم {lesson.dayNumber ?? lesson.order} بنجاح!
                </h3>
                <p className="text-sm text-[#57534E]">
                  حصلت على <strong>{finalCorrect} من {totalExercises}</strong> ({finalScore}%) · +{lesson.xpReward} XP
                </p>

                {/* Domain Bars */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-3 text-right">
                  {domainStats.map(([type, st]) => {
                    const pct = Math.round((st.right / Math.max(1, st.total)) * 100);
                    return (
                      <div key={type} className="p-3 rounded-xl bg-white border border-[#E7E0D5] space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-[#1C1917]">{EXERCISE_BADGE[type]}</span>
                          <span className={pct >= 70 ? 'text-[#1D7A63]' : 'text-[#C83E2B]'}>
                            {st.right}/{st.total} ({pct}%)
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#E7E0D5] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${pct >= 70 ? 'bg-[#1D7A63]' : 'bg-[#C83E2B]'}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Full Question-by-Question Review Breakdown */}
              <div className="space-y-2.5">
                <h4 className="text-sm font-bold text-[#1C1917]">مراجعة تفصيلية لكل سؤال في الامتحان:</h4>
                {records.map((rec, i) => (
                  <div
                    key={`${rec.exercise.id}-${i}`}
                    className={`p-3.5 rounded-xl border text-xs space-y-1 ${
                      rec.isCorrect
                        ? 'bg-[#E8F4F0]/45 border-[#1D7A63]/30'
                        : 'bg-[#FBECE9]/45 border-[#C83E2B]/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-bold">
                      <span className="text-[#1C1917]">
                        س{i + 1} · {EXERCISE_BADGE[rec.exercise.type]}
                      </span>
                      <span className={rec.isCorrect ? 'text-[#1D7A63]' : 'text-[#C83E2B]'}>
                        {rec.isCorrect ? '✓ صحيح' : '✗ يحتاج مراجعة'}
                      </span>
                    </div>
                    <p className="font-semibold text-[#1C1917]">{rec.exercise.promptAr}</p>
                    <p className="text-[#57534E]">
                      إجابتك: <span className="font-zh font-bold text-[#1C1917]">{rec.chosenLabel}</span>
                      {!rec.isCorrect && (
                        <>
                          {' '}· الصواب: <span className="font-zh font-bold text-[#1D7A63]">{rec.correctLabel}</span>
                        </>
                      )}
                    </p>
                    <p className="text-[#57534E]">{rec.exercise.explanationAr}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={startExam}
                  className="px-5 py-3 rounded-xl bg-white border border-[#E7E0D5] text-sm font-bold text-[#1C1917] inline-flex items-center gap-2 hover:bg-[#FAF7F2] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>إعادة الامتحان</span>
                </button>
                {nextLesson ? (
                  <Link
                    href={`/learn/${nextLesson.id}`}
                    className="px-6 py-3 rounded-xl bg-[#C83E2B] text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-[#A63020] seal-shadow"
                  >
                    <span>الانتقال لليوم {nextLesson.dayNumber}: {nextLesson.titleAr}</span>
                    <ArrowLeft className="h-4 w-4" />
                  </Link>
                ) : (
                  <Link
                    href={lesson.hskLevel === 2 ? '/hsk2' : '/hsk1'}
                    className="px-6 py-3 rounded-xl bg-[#1D7A63] text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-[#166250]"
                  >
                    <span>العودة لخطة المستوى</span>
                    <ArrowLeft className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
