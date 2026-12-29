'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Play,
  RotateCcw,
  Turtle,
  Volume2,
  XCircle,
} from 'lucide-react';
import { HSK1_EXAM_QUESTIONS, HSK2_EXAM_QUESTIONS } from '@/data/exam';
import { speakChinese } from '@/lib/audio';
import { useLearning } from '@/lib/store';
import { useFocus } from '@/lib/focus';
import type { ExamSection } from '@/types/learning';

const SECTION_LABELS: Record<ExamSection, string> = {
  listening: 'الاستماع (Listening)',
  reading: 'القراءة (Reading)',
  writing: 'الرموز والكتابة (Writing)',
};

export default function ExamPage() {
  const { data, hydrated, recordExamAttempt } = useLearning();
  const { bindLessonContext } = useFocus();
  const [examLevel, setExamLevel] = useState<1 | 2>(1);
  const [phase, setPhase] = useState<'intro' | 'active' | 'result'>('intro');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  const questions = examLevel === 2 ? HSK2_EXAM_QUESTIONS : HSK1_EXAM_QUESTIONS;

  useEffect(() => {
    queueMicrotask(() => {
      bindLessonContext({ label: `اختبار HSK ${examLevel} الشامل`, hskLevel: examLevel }, false);
    });
  }, [bindLessonContext, examLevel]);

  useEffect(() => {
    if (phase !== 'active') return;
    const t = window.setInterval(() => setSecondsElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [phase]);

  const scores = useMemo(() => {
    const compute = (section: ExamSection) => {
      const qs = questions.filter((q) => q.section === section);
      const right = qs.filter((q) => answers[q.id] === q.correctOptionId).length;
      return Math.round((right / Math.max(1, qs.length)) * 100);
    };
    const listening = compute('listening');
    const reading = compute('reading');
    const writing = compute('writing');
    const total = listening + reading + writing;
    return { listening, reading, writing, total, passed: total >= 180 };
  }, [answers, questions]);

  const currentQuestion = questions[currentIdx];
  const answeredCount = Object.keys(answers).length;

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleSelectLevel = (lvl: 1 | 2) => {
    if (lvl === examLevel) return;
    setExamLevel(lvl);
    setPhase('intro');
    setAnswers({});
    setCurrentIdx(0);
    setSecondsElapsed(0);
  };

  const handleStart = () => {
    setAnswers({});
    setCurrentIdx(0);
    setSecondsElapsed(0);
    setPhase('active');
  };

  const handleSubmit = () => {
    recordExamAttempt({
      hskLevel: examLevel,
      listeningScore: scores.listening,
      readingScore: scores.reading,
      writingScore: scores.writing,
      totalScore: scores.total,
      passed: scores.passed,
      durationSeconds: secondsElapsed,
    });
    setPhase('result');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header + Level Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#C83E2B]">محاكاة النظام الجديد العالمي (HSK 3.0)</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1">
            محاكاة اختبار HSK {examLevel} الجديد
          </h1>
          <p className="text-sm text-[#57534E] mt-1">
            نموذج تدريبي من 3 أقسام (الاستماع، القراءة، والرموز والكتابة) بدرجة كلية 300 ودرجة النجاح 180.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#F3EDE3] border border-[#E7E0D5] self-start shrink-0">
          {([1, 2] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => handleSelectLevel(lvl)}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all cursor-pointer ${
                examLevel === lvl
                  ? lvl === 1
                    ? 'bg-[#C83E2B] text-white shadow-sm'
                    : 'bg-[#1D4ED8] text-white shadow-sm'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              HSK {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Phase 1: Intro */}
      {phase === 'intro' && (
        <div className="space-y-6">
          <div className="paper-card p-6 sm:p-8 bg-white space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {(['listening', 'reading', 'writing'] as ExamSection[]).map((sec) => (
                <div key={sec} className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] text-center">
                  <p className="text-xs font-bold text-[#78716C]">{SECTION_LABELS[sec]}</p>
                  <p className="text-2xl font-bold text-[#1C1917] mt-1">100 درجة</p>
                  <p className="text-xs text-[#57534E] mt-0.5">6 أسئلة متدرجة</p>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-[#E8F4F0]/70 border border-[#1D7A63]/20 text-sm text-[#1C1917]/90 leading-relaxed">
              {examLevel === 1 ? (
                <>
                  في نظام <strong>HSK 3.0 الجديد</strong> أُضيف تقييم الرموز الصينية وترتيب الحركات مبكراً منذ المستوى الأول. يتيح لك هذا الاختبار تجربة الأقسام الثلاثة مع شرح عربي مفصل لكل سؤال بعد التسليم.
                </>
              ) : (
                <>
                  يركّز اختبار <strong>HSK 2</strong> على التواصل اليومي والتراكيب الأساسية: التجارب السابقة (<span className="font-zh">过</span>)، الاستمرارية (<span className="font-zh">正在</span>)، المقارنة (<span className="font-zh">比</span>)، والربط (<span className="font-zh">因为...所以 / 虽然...但是</span>).
                </>
              )}
            </div>

            <button
              type="button"
              onClick={handleStart}
              className={`w-full sm:w-auto px-8 py-3.5 rounded-xl text-white font-bold text-base transition-colors inline-flex items-center justify-center gap-2 seal-shadow cursor-pointer ${
                examLevel === 1 ? 'bg-[#C83E2B] hover:bg-[#A63020]' : 'bg-[#1D4ED8] hover:bg-[#1E40AF]'
              }`}
            >
              <Play className="h-5 w-5 fill-current" />
              <span>ابدأ اختبار HSK {examLevel} الآن</span>
            </button>
          </div>

          {hydrated && data.examAttempts.length > 0 && (
            <div className="paper-card p-5 bg-white space-y-3">
              <h2 className="text-base font-bold text-[#1C1917]">سجل محاولاتك السابقة</h2>
              <div className="space-y-2">
                {data.examAttempts.slice(0, 6).map((att) => (
                  <div
                    key={att.id}
                    className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-sm"
                  >
                    <span className="font-bold text-[#1C1917]">HSK {att.hskLevel}</span>
                    <span className="text-xs text-[#57534E]">
                      استماع {att.listeningScore} · قراءة {att.readingScore} · كتابة {att.writingScore}
                    </span>
                    <span className={`font-bold ${att.passed ? 'text-[#1D7A63]' : 'text-[#C83E2B]'}`}>
                      {att.totalScore}/300 ({att.passed ? 'ناجح' : 'حاول مجدداً'})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Phase 2: Active Exam */}
      {phase === 'active' && currentQuestion && (
        <div className="space-y-5">
          {/* Status Bar */}
          <div className="paper-card p-4 bg-white flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-lg bg-[#FBECE9] text-[#C83E2B] text-xs font-bold">
                HSK {examLevel} · {SECTION_LABELS[currentQuestion.section]}
              </span>
              <span className="text-xs font-semibold text-[#78716C]">
                أجبت عن {answeredCount} من {questions.length}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span dir="ltr" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1C1917]">
                <Clock className="h-4 w-4 text-[#D9822B]" />
                {formatTime(secondsElapsed)}
              </span>
              <button
                type="button"
                onClick={handleSubmit}
                className="px-4 py-1.5 rounded-xl bg-[#1D7A63] text-white text-xs font-bold hover:bg-[#166250] cursor-pointer"
              >
                تسليم الاختبار
              </button>
            </div>
          </div>

          {/* Question Navigator Pills */}
          <div className="flex flex-wrap gap-1.5">
            {questions.map((q, idx) => {
              const isCurrent = idx === currentIdx;
              const isDone = Boolean(answers[q.id]);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-8 w-8 rounded-lg text-xs font-bold cursor-pointer border transition-all ${
                    isCurrent
                      ? 'bg-[#C83E2B] text-white border-[#C83E2B]'
                      : isDone
                      ? 'bg-[#E8F4F0] text-[#1D7A63] border-[#1D7A63]/30'
                      : 'bg-white text-[#57534E] border-[#E7E0D5]'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Question Card */}
          <div className="paper-card p-6 sm:p-8 bg-white space-y-6">
            <h2 className="text-xl font-bold text-[#1C1917]">
              سؤال {currentIdx + 1}: {currentQuestion.promptAr}
            </h2>

            {currentQuestion.audioText && (
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5]">
                <button
                  type="button"
                  onClick={() => speakChinese(currentQuestion.audioText!)}
                  className="px-5 py-2.5 rounded-xl bg-[#C83E2B] text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <Volume2 className="h-5 w-5" />
                  <span>استمع للسؤال</span>
                </button>
                <button
                  type="button"
                  onClick={() => speakChinese(currentQuestion.audioText!, { slow: true })}
                  className="px-4 py-2.5 rounded-xl bg-white border border-[#E7E0D5] text-[#57534E] text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Turtle className="h-4 w-4" />
                  <span>بطيء</span>
                </button>
              </div>
            )}

            {currentQuestion.passageZh && (
              <div className="p-5 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] text-center">
                <p dir="ltr" className="font-zh text-2xl sm:text-3xl font-bold text-[#1C1917] whitespace-pre-line">
                  {currentQuestion.passageZh}
                </p>
                {currentQuestion.passagePinyin && (
                  <p dir="ltr" className="text-sm text-[#78716C] mt-1.5">{currentQuestion.passagePinyin}</p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQuestion.options.map((opt) => {
                const picked = answers[currentQuestion.id] === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: opt.id }))
                    }
                    className={`p-4 rounded-2xl border-2 text-right transition-all cursor-pointer ${
                      picked
                        ? 'bg-[#FBECE9] border-[#C83E2B] text-[#1C1917]'
                        : 'bg-[#FAF7F2] border-[#E7E0D5] text-[#1C1917] hover:border-[#D6CBB9]'
                    }`}
                  >
                    <p className="text-base font-bold font-zh">{opt.label}</p>
                    {opt.sub && <p dir="ltr" className="text-xs text-[#78716C] text-right mt-0.5">{opt.sub}</p>}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-sm font-semibold text-[#57534E] disabled:opacity-40 cursor-pointer"
              >
                السابق
              </button>
              {currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => i + 1)}
                  className="px-6 py-2.5 rounded-xl bg-[#1C1917] text-white text-sm font-bold cursor-pointer"
                >
                  السؤال التالي
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="px-6 py-2.5 rounded-xl bg-[#1D7A63] text-white text-sm font-bold cursor-pointer inline-flex items-center gap-1.5"
                >
                  <ClipboardCheck className="h-4 w-4" />
                  <span>عرض النتيجة النهائية</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Phase 3: Results & Full Review */}
      {phase === 'result' && (
        <div className="space-y-6">
          <div className="paper-card p-6 sm:p-8 bg-white text-center space-y-5">
            <div
              className={`mx-auto h-16 w-16 rounded-2xl flex items-center justify-center ${
                scores.passed ? 'bg-[#E8F4F0] text-[#1D7A63]' : 'bg-[#FBECE9] text-[#C83E2B]'
              }`}
            >
              <Award className="h-9 w-9" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-[#1C1917]">
                {scores.passed
                  ? `مبروك! اجتزت اختبار HSK ${examLevel} التجريبي!`
                  : 'محاولة جيدة — استمر في المراجعة!'}
              </h2>
              <p className="text-4xl font-bold mt-2" style={{ color: scores.passed ? '#1D7A63' : '#C83E2B' }}>
                {scores.total} / 300
              </p>
              <p className="text-xs text-[#78716C] mt-1">
                درجة النجاح: 180 · الزمن: {formatTime(secondsElapsed)}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 max-w-lg mx-auto">
              {[
                { label: 'الاستماع', score: scores.listening },
                { label: 'القراءة', score: scores.reading },
                { label: 'الرموز والكتابة', score: scores.writing },
              ].map((s) => (
                <div key={s.label} className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5]">
                  <p className="text-xl font-bold text-[#1C1917]">{s.score}</p>
                  <p className="text-[11px] text-[#78716C] mt-0.5">{s.label} / 100</p>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleStart}
              className="px-6 py-3 rounded-xl bg-[#C83E2B] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>إعادة اختبار HSK {examLevel}</span>
            </button>
          </div>

          <div className="paper-card p-6 bg-white space-y-4">
            <h3 className="text-lg font-bold text-[#1C1917]">مراجعة الأسئلة والتفسيرات</h3>
            <div className="space-y-3">
              {questions.map((q, i) => {
                const userAns = answers[q.id];
                const isCorrect = userAns === q.correctOptionId;
                const rightOpt = q.options.find((o) => o.id === q.correctOptionId);
                return (
                  <div
                    key={q.id}
                    className={`p-4 rounded-2xl border ${
                      isCorrect ? 'bg-[#E8F4F0]/50 border-[#1D7A63]/25' : 'bg-[#FBECE9]/50 border-[#C83E2B]/25'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      {isCorrect ? (
                        <CheckCircle2 className="h-5 w-5 text-[#1D7A63] shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="h-5 w-5 text-[#C83E2B] shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-1 text-sm">
                        <p className="font-bold text-[#1C1917]">س{i + 1}: {q.promptAr}</p>
                        <p className="text-xs text-[#57534E]">
                          الإجابة الصحيحة: <strong className="font-zh text-[#1D7A63]">{rightOpt?.label}</strong>
                        </p>
                        <p className="text-xs text-[#57534E]">{q.explanationAr}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
