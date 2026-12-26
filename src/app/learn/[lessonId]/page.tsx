'use client';

import React, { Suspense, use, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Turtle,
  Volume2,
  XCircle,
} from 'lucide-react';
import { LESSON_BY_ID, HSK1_LESSONS } from '@/data/lessons';
import { VOCAB_BY_ID } from '@/data/hsk1-vocab';
import { playErrorBump, playSuccessChime, speakChinese } from '@/lib/audio';
import { useLearning } from '@/lib/store';
import { usePlecoPopup } from '@/components/PlecoPopup';
import { ToneText } from '@/components/ToneText';
import { HanziStrokePad } from '@/components/HanziStrokePad';

function LessonPlayerInner({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = use(params);
  const lesson = LESSON_BY_ID[lessonId];
  const { completeLesson } = useLearning();
  const { openWordById } = usePlecoPopup();

  // Step: -1 = Taleek grammar briefing, 0..N-1 = exercises, N = celebration summary
  const [step, setStep] = useState(-1);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [builtTiles, setBuiltTiles] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [correctCount, setCorrectCount] = useState(0);
  const [strokePassed, setStrokePassed] = useState(false);

  const nextLesson = useMemo(() => {
    if (!lesson) return null;
    const idx = HSK1_LESSONS.findIndex((l) => l.id === lesson.id);
    return idx >= 0 && idx < HSK1_LESSONS.length - 1 ? HSK1_LESSONS[idx + 1] : null;
  }, [lesson]);

  if (!lesson) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#1C1917]">الدرس غير موجود</h1>
        <p className="text-sm text-[#57534E]">عد إلى المسار الرئيسي واختر أحد دروس المستوى الأول.</p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C83E2B] text-white text-sm font-semibold"
        >
          <ArrowRight className="h-4 w-4" />
          <span>العودة لمسار التعلم</span>
        </Link>
      </div>
    );
  }

  const totalExercises = lesson.exercises.length;
  const isIntro = step === -1;
  const isSummary = step >= totalExercises;
  const currentExercise = !isIntro && !isSummary ? lesson.exercises[step] : null;
  const lessonWords = lesson.wordIds.map((id) => VOCAB_BY_ID[id]).filter(Boolean);
  const progressPct = isIntro ? 8 : isSummary ? 100 : Math.round(((step + 1) / totalExercises) * 100);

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
      const target = (currentExercise.correctOrder ?? []).join('');
      const attempt = builtTiles.join('');
      isCorrect = attempt === target;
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

  const handleNext = () => {
    const nextStep = step + 1;
    resetQuestionState();
    setStep(nextStep);
    if (nextStep >= totalExercises) {
      const finalScore = Math.max(
        60,
        Math.round((correctCount / Math.max(1, totalExercises)) * 100)
      );
      completeLesson(lesson.id, finalScore, lesson.xpReward);
    }
  };

  const handleAddTile = (tile: string) => {
    if (feedback !== 'idle') return;
    setBuiltTiles((prev) => [...prev, tile]);
  };

  const handleRemoveTile = (idx: number) => {
    if (feedback !== 'idle') return;
    setBuiltTiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const availableTiles = currentExercise?.tiles
    ? currentExercise.tiles.filter((tile) => {
        const usedCount = builtTiles.filter((t) => t === tile).length;
        const totalCount = currentExercise.tiles!.filter((t) => t === tile).length;
        return usedCount < totalCount;
      })
    : [];

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Top Progress Bar */}
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="h-10 w-10 rounded-xl bg-white border border-[#E7E0D5] flex items-center justify-center text-[#57534E] hover:bg-[#F3EDE3] transition-colors shrink-0"
          aria-label="العودة للمسار"
        >
          <ArrowRight className="h-5 w-5" />
        </Link>

        <div className="flex-1">
          <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
            <span className="text-[#1C1917]">{lesson.titleAr}</span>
            <span className="text-[#78716C]">
              {isIntro ? 'شرح الدرس' : isSummary ? 'مكتمل!' : `تمرين ${step + 1} من ${totalExercises}`}
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-[#E7E0D5] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#1D7A63] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Step -1: Taleek Grammar & Vocabulary Briefing */}
      {isIntro && (
        <div className="paper-card p-6 sm:p-8 bg-white space-y-6">
          <div className="border-b border-[#E7E0D5] pb-5">
            <p className="text-xs font-semibold text-[#C83E2B]">الوحدة {lesson.unitId} · الدرس {lesson.order}</p>
            <div className="flex flex-wrap items-baseline justify-between gap-2 mt-1">
              <h1 className="text-2xl font-bold text-[#1C1917]">{lesson.titleAr}</h1>
              <span dir="ltr" className="font-zh text-3xl font-bold text-[#C83E2B]">{lesson.titleZh}</span>
            </div>
            <p className="text-sm text-[#57534E] mt-2">{lesson.subtitleAr}</p>
          </div>

          {/* Grammar Card (Taleek Style) */}
          <div className="p-5 rounded-2xl bg-[#E8F4F0]/70 border border-[#1D7A63]/20 space-y-3">
            <h2 className="text-base font-bold text-[#1D7A63]">قاعدة الدرس المبسطة · {lesson.grammarNote.titleAr}</h2>
            <div
              dir="ltr"
              className="px-4 py-2.5 rounded-xl bg-white border border-[#1D7A63]/20 text-sm font-bold text-[#1C1917] text-center"
            >
              {lesson.grammarNote.pattern}
            </div>
            <p className="text-sm text-[#1C1917]/90 leading-relaxed">{lesson.grammarNote.explanationAr}</p>
            <div className="space-y-2 pt-1">
              {lesson.grammarNote.examples.map((ex, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white border border-[#E7E0D5]"
                >
                  <div>
                    <p dir="ltr" className="font-zh text-base font-bold text-[#1C1917] text-right">{ex.hanzi}</p>
                    <p dir="ltr" className="text-xs text-[#78716C] text-right">{ex.pinyin}</p>
                    <p className="text-xs text-[#57534E] mt-0.5">{ex.arabic}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakChinese(ex.hanzi)}
                    className="h-9 w-9 rounded-lg bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center shrink-0 hover:bg-[#C83E2B] hover:text-white transition-colors cursor-pointer"
                    aria-label="استماع"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Key Words */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#1C1917]">
              كلمات الدرس ({lessonWords.length}) — اضغط على أي كلمة للشرح الفوري
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {lessonWords.map((w) => (
                <div
                  key={w.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] hover:border-[#C83E2B] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => openWordById(w.id)}
                    className="flex items-center gap-3 text-right cursor-pointer flex-1"
                  >
                    <ToneText text={w.hanzi} tones={w.tones} className="text-2xl font-bold" />
                    <div>
                      <p dir="ltr" className="text-xs font-semibold text-[#78716C] text-right">{w.pinyin}</p>
                      <p className="text-sm font-semibold text-[#1C1917]">{w.arabic}</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakChinese(w.hanzi, { fallbackTones: w.tones })}
                    className="p-2 rounded-lg text-[#57534E] hover:bg-white hover:text-[#C83E2B] cursor-pointer"
                    aria-label={`نطق ${w.hanzi}`}
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStep(0)}
            className="w-full py-3.5 px-6 rounded-xl bg-[#C83E2B] text-white font-bold text-base hover:bg-[#A63020] transition-colors seal-shadow inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>ابدأ التمارين التفاعلية ({totalExercises})</span>
            <ArrowLeft className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Active Exercise */}
      {currentExercise && (
        <div className="paper-card p-6 sm:p-8 bg-white space-y-6">
          <div className="flex items-center justify-between gap-3">
            <span className="px-3 py-1 rounded-lg bg-[#F3EDE3] text-xs font-bold text-[#57534E]">
              {currentExercise.type === 'listen_choice' && 'استماع وفهم'}
              {currentExercise.type === 'meaning_match' && 'معاني ورموز'}
              {currentExercise.type === 'tone_pick' && 'تمييز النغمة'}
              {currentExercise.type === 'sentence_builder' && 'بناء الجملة · ChineseSkill'}
              {currentExercise.type === 'stroke_check' && 'كتابة بالحركات · Skritter'}
            </span>
          </div>

          <h2 className="text-xl font-bold text-[#1C1917] leading-snug">{currentExercise.promptAr}</h2>

          {/* Audio Play Controls */}
          {currentExercise.audioText && (
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5]">
              <button
                type="button"
                onClick={() => speakChinese(currentExercise.audioText!)}
                className="px-5 py-3 rounded-xl bg-[#C83E2B] text-white font-semibold text-sm inline-flex items-center gap-2 hover:bg-[#A63020] cursor-pointer"
              >
                <Volume2 className="h-5 w-5" />
                <span>تشغيل الصوت</span>
              </button>
              <button
                type="button"
                onClick={() => speakChinese(currentExercise.audioText!, { slow: true })}
                className="px-4 py-3 rounded-xl bg-white border border-[#E7E0D5] text-[#57534E] font-semibold text-sm inline-flex items-center gap-2 hover:bg-[#F3EDE3] cursor-pointer"
              >
                <Turtle className="h-4 w-4" />
                <span>بطيء</span>
              </button>
              {currentExercise.pinyinHint && (
                <span dir="ltr" className="mr-auto text-sm font-semibold text-[#78716C]">
                  {currentExercise.pinyinHint}
                </span>
              )}
            </div>
          )}

          {/* Multiple Choice Options */}
          {currentExercise.options && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentExercise.options.map((opt) => {
                const isSelected = selectedOption === opt.id;
                const isRight = opt.id === currentExercise.correctOptionId;
                let classes = 'bg-[#FAF7F2] border-[#E7E0D5] text-[#1C1917] hover:border-[#C83E2B]';
                if (feedback === 'idle' && isSelected) {
                  classes = 'bg-[#FBECE9] border-[#C83E2B] text-[#1C1917] ring-2 ring-[#C83E2B]/20';
                } else if (feedback !== 'idle') {
                  if (isRight) classes = 'bg-[#E8F4F0] border-[#1D7A63] text-[#1D7A63]';
                  else if (isSelected && !isRight) classes = 'bg-[#FBECE9] border-[#C83E2B] text-[#C83E2B]';
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={feedback !== 'idle'}
                    onClick={() => setSelectedOption(opt.id)}
                    className={`p-4 rounded-2xl border-2 text-right transition-all cursor-pointer disabled:cursor-default ${classes}`}
                  >
                    <p className="text-lg font-bold font-zh">{opt.label}</p>
                    {opt.sub && <p dir="ltr" className="text-xs text-[#78716C] text-right mt-1">{opt.sub}</p>}
                  </button>
                );
              })}
            </div>
          )}

          {/* Sentence Builder (ChineseSkill) */}
          {currentExercise.type === 'sentence_builder' && (
            <div className="space-y-4">
              <div
                dir="ltr"
                className="min-h-[76px] p-4 rounded-2xl bg-[#FAF7F2] border-2 border-dashed border-[#D6CBB9] flex flex-wrap items-center justify-center gap-2"
              >
                {builtTiles.length === 0 ? (
                  <span className="text-sm text-[#78716C]">اضغط على البطاقات بالأسفل لترتيب الجملة هنا</span>
                ) : (
                  builtTiles.map((tile, i) => (
                    <button
                      key={`${tile}-${i}`}
                      type="button"
                      onClick={() => handleRemoveTile(i)}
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
                    onClick={() => handleAddTile(tile)}
                    className="px-5 py-2.5 rounded-xl bg-white border border-[#E7E0D5] text-[#1C1917] font-zh text-xl font-bold hover:border-[#C83E2B] hover:bg-[#FBECE9]/50 transition-all shadow-sm cursor-pointer"
                  >
                    {tile}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Embedded Skritter Stroke Check */}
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

          {/* Feedback Banner */}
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
                <p className="font-bold">{feedback === 'correct' ? 'إجابة ممتازة!' : 'إجابة قريبة — إليك التوضيح:'}</p>
                <p className="text-[#1C1917] mt-0.5">{currentExercise.explanationAr}</p>
              </div>
            </div>
          )}

          {/* Action Footer */}
          <div className="pt-2">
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
                className="w-full py-3.5 px-6 rounded-xl bg-[#C83E2B] text-white font-bold text-base hover:bg-[#A63020] disabled:bg-[#E7E0D5] disabled:text-[#78716C] transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                تحقّق من الإجابة
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="w-full py-3.5 px-6 rounded-xl bg-[#1D7A63] text-white font-bold text-base hover:bg-[#166250] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{step + 1 >= totalExercises ? 'إنهاء الدرس وحصد النقاط' : 'التمرين التالي'}</span>
                <ArrowLeft className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Summary Celebration */}
      {isSummary && (
        <div className="paper-card p-8 bg-white text-center space-y-5">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-[#FBF2E6] text-[#D9822B] flex items-center justify-center">
            <Award className="h-9 w-9" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#1C1917]">أحسنت! أتممت درس «{lesson.titleAr}»</h1>
            <p className="text-sm text-[#57534E] mt-1">تم حفظ تقدمك ونقاط خبرتك تلقائياً.</p>
          </div>
          <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
            <div className="p-4 rounded-2xl bg-[#E8F4F0] border border-[#1D7A63]/20">
              <p className="text-2xl font-bold text-[#1D7A63]">
                {Math.max(60, Math.round((correctCount / Math.max(1, totalExercises)) * 100))}%
              </p>
              <p className="text-xs text-[#57534E] mt-0.5">دقة الإجابات</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#FBF2E6] border border-[#D9822B]/20">
              <p className="text-2xl font-bold text-[#B45309] inline-flex items-center gap-1">
                <Sparkles className="h-5 w-5" />+{lesson.xpReward}
              </p>
              <p className="text-xs text-[#57534E] mt-0.5">نقطة خبرة XP</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {nextLesson && (
              <Link
                href={`/learn/${nextLesson.id}`}
                className="px-6 py-3 rounded-xl bg-[#C83E2B] text-white font-bold text-sm hover:bg-[#A63020] inline-flex items-center gap-2 seal-shadow"
              >
                <span>الدرس التالي: {nextLesson.titleAr}</span>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            )}
            <button
              type="button"
              onClick={() => {
                setStep(-1);
                setCorrectCount(0);
                resetQuestionState();
              }}
              className="px-5 py-3 rounded-xl bg-[#F3EDE3] text-[#1C1917] font-semibold text-sm hover:bg-[#E7E0D5] inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>إعادة الدرس</span>
            </button>
            <Link
              href="/"
              className="px-5 py-3 rounded-xl bg-white border border-[#E7E0D5] text-[#57534E] font-semibold text-sm hover:bg-[#FAF7F2]"
            >
              العودة للمسار
            </Link>
          </div>
        </div>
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
