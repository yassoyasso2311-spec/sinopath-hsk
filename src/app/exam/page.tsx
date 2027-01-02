'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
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
import { HIGHER_EXAM_QUESTIONS } from '@/data/exam-higher';
import type { HigherLevelKey } from '@/data/higher-levels';
import { speakChinese } from '@/lib/audio';
import { useLearning } from '@/lib/store';
import { useFocus } from '@/lib/focus';
import type { ExamQuestion, ExamSection } from '@/types/learning';

type ExamLevelKey = '1' | '2' | HigherLevelKey;

const EXAM_LEVELS: {
  key: ExamLevelKey;
  numericLevel: number;
  label: string;
  accent: string;
  hoverAccent: string;
  summaryAr: string;
}[] = [
  {
    key: '1',
    numericLevel: 1,
    label: 'HSK 1',
    accent: '#C83E2B',
    hoverAccent: '#A63020',
    summaryAr:
      'في نظام HSK 3.0 الجديد أُضيف تقييم الرموز الصينية وترتيب الحركات مبكراً منذ المستوى الأول. يتيح لك هذا الاختبار تجربة الأقسام الثلاثة مع شرح عربي مفصل لكل سؤال بعد التسليم.',
  },
  {
    key: '2',
    numericLevel: 2,
    label: 'HSK 2',
    accent: '#1D4ED8',
    hoverAccent: '#1E40AF',
    summaryAr:
      'يركّز اختبار HSK 2 على التواصل اليومي والتراكيب الأساسية: التجارب السابقة (过)، الاستمرارية (正在)، المقارنة (比)، والربط (因为…所以 / 虽然…但是).',
  },
  {
    key: '3',
    numericLevel: 3,
    label: 'HSK 3',
    accent: '#1D7A63',
    hoverAccent: '#166250',
    summaryAr:
      'يقيّم اختبار HSK 3 قدرتك على الاستقلالية اللغوية واستخدام جملة 把، المبني للمجهول 被، التصاعد بـ 越来越، والجمل الشرطية (只有…才).',
  },
  {
    key: '4',
    numericLevel: 4,
    label: 'HSK 4',
    accent: '#D9822B',
    hoverAccent: '#B45309',
    summaryAr:
      'يركّز اختبار HSK 4 على التواصل المهني والاجتماعي: الروابط المتقدّمة (之所以…是因为، 无论…都، 不仅…而且، 尽管…但) والتمييز الدقيق للرموز المتشابهة.',
  },
  {
    key: '5',
    numericLevel: 5,
    label: 'HSK 5',
    accent: '#7E22CE',
    hoverAccent: '#6B21A8',
    summaryAr:
      'يختبر HSK 5 فهم لغة الاقتصاد والإعلام والتقارير: التراكيب الحجاجية (与其说…不如说، 从而، 固然…却) والتعابير الاصطلاحية الشائعة.',
  },
  {
    key: '6',
    numericLevel: 6,
    label: 'HSK 6',
    accent: '#0F766E',
    hoverAccent: '#115E59',
    summaryAr:
      'يقيس HSK 6 دقتك الأسلوبية واكتشاف أخطاء التراكيب (病句)، والأمثال الكلاسيكية (成语)، والصياغة الأكاديمية الراقية (唯有…方能، 绝非…而).',
  },
  {
    key: '7-9',
    numericLevel: 7,
    label: 'HSK 7–9',
    accent: '#1C1917',
    hoverAccent: '#3A2F2A',
    summaryAr:
      'يغطي اختبار HSK 7–9 الخطاب الدبلوماسي والفلسفة الكلاسيكية والاقتصاد الأخضر باستخدام أدوات اللغة العليا (鉴于، 抑或، 旨在، 殊不知).',
  },
];

const EXAM_LEVEL_MAP = Object.fromEntries(EXAM_LEVELS.map((l) => [l.key, l])) as Record<
  ExamLevelKey,
  (typeof EXAM_LEVELS)[number]
>;

const SECTION_LABELS: Record<ExamSection, string> = {
  listening: 'الاستماع (Listening)',
  reading: 'القراءة (Reading)',
  writing: 'الرموز والكتابة (Writing)',
};

function getQuestionsForLevel(key: ExamLevelKey): ExamQuestion[] {
  if (key === '1') return HSK1_EXAM_QUESTIONS;
  if (key === '2') return HSK2_EXAM_QUESTIONS;
  return HIGHER_EXAM_QUESTIONS[key];
}

function ExamPageInner() {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get('level');
  const initialLevel: ExamLevelKey =
    initialParam && initialParam in EXAM_LEVEL_MAP ? (initialParam as ExamLevelKey) : '1';

  const { data, hydrated, recordExamAttempt } = useLearning();
  const { bindLessonContext } = useFocus();
  const [examLevel, setExamLevel] = useState<ExamLevelKey>(initialLevel);
  const [phase, setPhase] = useState<'intro' | 'active' | 'result'>('intro');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  // Sync if URL ?level= changes during client navigation
  useEffect(() => {
    if (initialParam && initialParam in EXAM_LEVEL_MAP && initialParam !== examLevel) {
      queueMicrotask(() => {
        setExamLevel(initialParam as ExamLevelKey);
        setPhase('intro');
        setAnswers({});
        setCurrentIdx(0);
        setSecondsElapsed(0);
      });
    }
    // Only respond to search param updates
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialParam]);

  const activeMeta = EXAM_LEVEL_MAP[examLevel];
  const questions = useMemo(() => getQuestionsForLevel(examLevel), [examLevel]);

  useEffect(() => {
    queueMicrotask(() => {
      bindLessonContext(
        { label: `اختبار ${activeMeta.label} الشامل`, hskLevel: activeMeta.numericLevel },
        false
      );
    });
  }, [bindLessonContext, activeMeta.label, activeMeta.numericLevel]);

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

  const handleSelectLevel = (lvl: ExamLevelKey) => {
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
      hskLevel: activeMeta.numericLevel,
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
      {/* Header + Scrollable Level Switcher (HSK 1–9) */}
      <div className="space-y-4">
        <div>
          <p className="text-xs font-semibold" style={{ color: activeMeta.accent }}>
            محاكاة النظام الجديد العالمي (HSK 3.0)
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1">
            محاكاة اختبار {activeMeta.label} الجديد
          </h1>
          <p className="text-sm text-[#57534E] mt-1">
            نموذج تدريبي من 3 أقسام (الاستماع، القراءة، والرموز والكتابة) بدرجة كلية 300 ودرجة النجاح 180.
          </p>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="inline-flex p-1 rounded-xl bg-[#F3EDE3] border border-[#E7E0D5] gap-1 min-w-max">
            {EXAM_LEVELS.map((lvl) => {
              const active = examLevel === lvl.key;
              return (
                <button
                  key={lvl.key}
                  type="button"
                  onClick={() => handleSelectLevel(lvl.key)}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                    active ? 'text-white shadow-sm' : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                  style={active ? { backgroundColor: lvl.accent } : undefined}
                >
                  {lvl.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Phase 1: Intro */}
      {phase === 'intro' && (
        <div className="space-y-6">
          <div className="paper-card p-6 sm:p-8 bg-white space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {(['listening', 'reading', 'writing'] as ExamSection[]).map((sec) => {
                const count = questions.filter((q) => q.section === sec).length;
                return (
                  <div key={sec} className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] text-center">
                    <p className="text-xs font-bold text-[#78716C]">{SECTION_LABELS[sec]}</p>
                    <p className="text-2xl font-bold text-[#1C1917] mt-1">100 درجة</p>
                    <p className="text-xs text-[#57534E] mt-0.5">{count} أسئلة متدرجة</p>
                  </div>
                );
              })}
            </div>

            <div className="p-4 rounded-2xl bg-[#E8F4F0]/70 border border-[#1D7A63]/20 text-sm text-[#1C1917]/90 leading-relaxed">
              {activeMeta.summaryAr}
            </div>

            <button
              type="button"
              onClick={handleStart}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl text-white font-bold text-base transition-opacity hover:opacity-95 inline-flex items-center justify-center gap-2 seal-shadow cursor-pointer"
              style={{ backgroundColor: activeMeta.accent }}
            >
              <Play className="h-5 w-5 fill-current" />
              <span>ابدأ اختبار {activeMeta.label} الآن</span>
            </button>
          </div>

          {hydrated && data.examAttempts.length > 0 && (
            <div className="paper-card p-5 bg-white space-y-3">
              <h2 className="text-base font-bold text-[#1C1917]">سجل محاولاتك السابقة</h2>
              <div className="space-y-2">
                {data.examAttempts.slice(0, 8).map((att) => (
                  <div
                    key={att.id}
                    className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-sm"
                  >
                    <span className="font-bold text-[#1C1917]">
                      {att.hskLevel === 7 ? 'HSK 7–9' : `HSK ${att.hskLevel}`}
                    </span>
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
                {activeMeta.label} · {SECTION_LABELS[currentQuestion.section]}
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
                      ? 'text-white border-transparent'
                      : isDone
                      ? 'bg-[#E8F4F0] text-[#1D7A63] border-[#1D7A63]/30'
                      : 'bg-white text-[#57534E] border-[#E7E0D5]'
                  }`}
                  style={isCurrent ? { backgroundColor: activeMeta.accent } : undefined}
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
                  className="px-5 py-2.5 rounded-xl text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
                  style={{ backgroundColor: activeMeta.accent }}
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
                  ? `مبروك! اجتزت اختبار ${activeMeta.label} التجريبي!`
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
              className="px-6 py-3 rounded-xl text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              style={{ backgroundColor: activeMeta.accent }}
            >
              <RotateCcw className="h-4 w-4" />
              <span>إعادة اختبار {activeMeta.label}</span>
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

export default function ExamPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto p-12 text-center text-sm text-[#78716C]">
          جارٍ تحميل محاكاة الاختبار...
        </div>
      }
    >
      <ExamPageInner />
    </Suspense>
  );
}
