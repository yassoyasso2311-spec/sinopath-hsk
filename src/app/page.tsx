'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Bell,
  Calendar as CalendarIcon,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  Info,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Plus,
  Printer,
  Quote,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  Volume2,
} from 'lucide-react';
import { DAILY_WISDOM_QUOTES } from '@/data/quotes';
import { HSK1_DAILY_LESSONS } from '@/data/catalog';
import { HSK1_VOCAB } from '@/data/hsk1-vocab';
import { HSK1_CHARACTERS } from '@/data/characters';
import { useLearning } from '@/lib/store';
import {
  POMODORO_PRESETS,
  useFocus,
  type DistractionPolicy,
  type PomodoroPresetId,
} from '@/lib/focus';
import { speakChinese } from '@/lib/audio';
import { downloadProgressCsv, printProgressReport } from '@/lib/export-report';
import { ToneText } from '@/components/ToneText';
import { PartTabsBar } from '@/components/PartTabsBar';

const ARABIC_MONTHS = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];
const ARABIC_WEEKDAYS = ['أحد', 'إثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'];

const MOOD_META = {
  focused: { label: 'تركيز عالٍ', bg: 'bg-[#E8F4F0]', text: 'text-[#1D7A63]' },
  good: { label: 'إنجاز جيد', bg: 'bg-[#FBF2E6]', text: 'text-[#B45309]' },
  distracted: { label: 'تشتت بسيط', bg: 'bg-[#FBECE9]', text: 'text-[#C83E2B]' },
};

const POLICY_OPTIONS: { id: DistractionPolicy; label: string }[] = [
  { id: 'adaptive', label: 'متكيّف (60ث + بطاقة)' },
  { id: 'strict', label: 'صارم (إيقاف)' },
  { id: 'gentle', label: 'تنبيه لطيف' },
];

function formatDateKey(year: number, monthZeroIdx: number, day: number): string {
  return `${year}-${String(monthZeroIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export default function FocusHubPage() {
  const {
    data,
    hydrated,
    logStudySession,
    addDailyNote,
    deleteDailyNote,
    updateHourTargets,
  } = useLearning();
  const focus = useFocus();

  const [hubTab, setHubTab] = useState<'focus' | 'calendar'>('focus');
  const [showDetails, setShowDetails] = useState(false);

  // Deterministic initial date/quote for SSR prerender, updated to exact today on client mount
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [calYear, setCalYear] = useState(2026);
  const [calMonth, setCalMonth] = useState(11);
  const [todayKey, setTodayKey] = useState('2026-12-27');
  const [selectedDate, setSelectedDate] = useState('2026-12-27');

  // Manual study session form
  const [showManualLog, setShowManualLog] = useState(false);
  const [manualMins, setManualMins] = useState(30);
  const [manualNote, setManualNote] = useState('');
  const [logSavedMsg, setLogSavedMsg] = useState<string | null>(null);

  // Hour targets edit
  const [showTargetEdit, setShowTargetEdit] = useState(false);
  const [editHsk1H, setEditHsk1H] = useState(60);
  const [editCourseH, setEditCourseH] = useState(600);

  // Daily journal note form
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteMood, setNoteMood] = useState<'focused' | 'good' | 'distracted'>('focused');

  useEffect(() => {
    queueMicrotask(() => {
      const now = new Date();
      const key = formatDateKey(now.getFullYear(), now.getMonth(), now.getDate());
      setTodayKey(key);
      setSelectedDate(key);
      setCalYear(now.getFullYear());
      setCalMonth(now.getMonth());
      const dayOfYear = Math.floor(
        (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / (24 * 60 * 60 * 1000)
      );
      setQuoteIdx(Math.abs(dayOfYear) % DAILY_WISDOM_QUOTES.length);
    });
  }, []);

  const quote = DAILY_WISDOM_QUOTES[quoteIdx % DAILY_WISDOM_QUOTES.length];

  // Study Hours & Focus Depth Metric (Net Uninterrupted Time vs Interrupted Sessions)
  const totalMinutesLogged = useMemo(() => {
    if (!hydrated) return 0;
    return data.studySessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  }, [data.studySessions, hydrated]);

  const hsk1MinutesLogged = useMemo(() => {
    if (!hydrated) return 0;
    return data.studySessions
      .filter((s) => s.hskLevel === 1)
      .reduce((acc, s) => acc + s.durationMinutes, 0);
  }, [data.studySessions, hydrated]);

  const focusMetrics = useMemo(() => {
    if (!hydrated || data.studySessions.length === 0) {
      return { cleanCount: 0, interruptedCount: 0, netMinutes: 0, depthPct: 100 };
    }
    const cleanCount = data.studySessions.filter((s) => s.distractionsCount === 0).length;
    const interruptedCount = data.studySessions.length - cleanCount;
    const netMinutes = data.studySessions.reduce(
      (sum, s) => sum + Math.max(0, s.durationMinutes - s.distractionsCount * 2),
      0
    );
    const depthPct =
      totalMinutesLogged > 0 ? Math.round((netMinutes / totalMinutesLogged) * 100) : 100;
    return { cleanCount, interruptedCount, netMinutes, depthPct };
  }, [data.studySessions, hydrated, totalMinutesLogged]);

  const targetHsk1Hours = hydrated ? data.profile.targetHsk1Hours : 60;
  const targetCourseHours = hydrated ? data.profile.targetCourseHours : 600;
  const actualHours = (totalMinutesLogged / 60).toFixed(1);
  const actualHsk1Hours = hsk1MinutesLogged / 60;
  const remainingHsk1Hours = Math.max(0, targetHsk1Hours - actualHsk1Hours).toFixed(1);
  const remainingCourseHours = Math.max(0, targetCourseHours - totalMinutesLogged / 60).toFixed(1);
  const hsk1HoursPct = Math.min(100, Math.round((actualHsk1Hours / Math.max(1, targetHsk1Hours)) * 100));

  const completedDays = useMemo(() => {
    if (!hydrated) return 0;
    return HSK1_DAILY_LESSONS.filter((l) => data.lessonProgress[l.id]?.completed).length;
  }, [data.lessonProgress, hydrated]);

  const hsk1DaysPct = Math.round((completedDays / HSK1_DAILY_LESSONS.length) * 100);

  const nextLesson = useMemo(() => {
    if (!hydrated) return HSK1_DAILY_LESSONS[0];
    return HSK1_DAILY_LESSONS.find((l) => !data.lessonProgress[l.id]?.completed) ?? HSK1_DAILY_LESSONS[0];
  }, [data.lessonProgress, hydrated]);

  const charsMastered = hydrated ? Object.keys(data.characterMastery).length : 0;
  const speakingCount = hydrated ? data.speakingScores.length : 0;
  const learnedWordsCount = useMemo(() => {
    if (!hydrated) return 0;
    const set = new Set<string>(data.savedWords);
    Object.values(data.srsCards).forEach((c) => set.add(c.wordId));
    HSK1_DAILY_LESSONS.forEach((l) => {
      if (data.lessonProgress[l.id]?.completed) {
        l.wordIds.forEach((wid) => set.add(wid));
      }
    });
    return set.size;
  }, [data, hydrated]);

  // Pomodoro formatting
  const pMins = Math.floor(focus.secondsLeft / 60);
  const pSecs = focus.secondsLeft % 60;
  const pProgress = Math.round(
    ((focus.totalPhaseSeconds - focus.secondsLeft) / Math.max(1, focus.totalPhaseSeconds)) * 100
  );
  const sessionDepth = Math.max(0, 100 - focus.distractionsThisSession * 12);

  // Calendar grid generation
  const firstDayWeekday = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const calendarCells: (number | null)[] = [
    ...Array(firstDayWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const sessionMapByDate = useMemo(() => {
    const map: Record<string, { minutes: number; distractions: number; count: number }> = {};
    if (!hydrated) return map;
    data.studySessions.forEach((s) => {
      const prev = map[s.studyDate] ?? { minutes: 0, distractions: 0, count: 0 };
      map[s.studyDate] = {
        minutes: prev.minutes + s.durationMinutes,
        distractions: prev.distractions + s.distractionsCount,
        count: prev.count + 1,
      };
    });
    return map;
  }, [data.studySessions, hydrated]);

  const notesMapByDate = useMemo(() => {
    const map: Record<string, number> = {};
    if (!hydrated) return map;
    data.dailyNotes.forEach((n) => {
      map[n.noteDate] = (map[n.noteDate] ?? 0) + 1;
    });
    return map;
  }, [data.dailyNotes, hydrated]);

  const selectedDaySessions = hydrated
    ? data.studySessions.filter((s) => s.studyDate === selectedDate)
    : [];
  const selectedDayNotes = hydrated
    ? data.dailyNotes.filter((n) => n.noteDate === selectedDate)
    : [];
  const selectedDayMins = selectedDaySessions.reduce((acc, s) => acc + s.durationMinutes, 0);

  const handleManualLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    logStudySession({
      durationMinutes: manualMins,
      sessionType: 'manual',
      hskLevel: 1,
      notes: manualNote || `مذاكرة يدوية (${manualMins} دقيقة)`,
      studyDate: selectedDate,
    });
    setManualNote('');
    setShowManualLog(false);
    setLogSavedMsg(`تم تسجيل ${manualMins} دقيقة بنجاح!`);
    window.setTimeout(() => setLogSavedMsg(null), 3500);
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim()) return;
    addDailyNote({
      noteDate: selectedDate,
      title: noteTitle,
      content: noteContent,
      mood: noteMood,
    });
    setNoteTitle('');
    setNoteContent('');
  };

  const handlePrevMonth = () => {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((y) => y - 1);
    } else {
      setCalMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((y) => y + 1);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 animate-fade-in">
      {/* 3-Part Architecture Top Switcher */}
      <PartTabsBar active="focus" />

      {/* Calm 2-Tab Desk Switcher + Quick About Link */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-xl bg-[#F3EDE3] border border-[#E7E0D5]">
          <button
            type="button"
            onClick={() => setHubTab('focus')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
              hubTab === 'focus' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'
            }`}
          >
            <Target className="h-4 w-4 text-[#C83E2B]" />
            <span>مساحة التركيز اليوم</span>
          </button>
          <button
            type="button"
            onClick={() => setHubTab('calendar')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
              hubTab === 'calendar' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'
            }`}
          >
            <CalendarIcon className="h-4 w-4 text-[#1D7A63]" />
            <span>التقويم وملاحظات الإنجاز</span>
            {hydrated && (data.dailyNotes.length > 0 || data.studySessions.length > 0) && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#E8F4F0] text-[#1D7A63] text-[10px]">
                {data.dailyNotes.length + data.studySessions.length}
              </span>
            )}
          </button>
        </div>

        <Link
          href="/about"
          className="px-3 py-1.5 rounded-xl bg-white border border-[#E7E0D5] text-xs font-semibold text-[#57534E] hover:border-[#1D7A63] hover:text-[#1D7A63] inline-flex items-center gap-1.5"
        >
          <Info className="h-3.5 w-3.5" />
          <span>عن الموقع ومنهجية العمل</span>
        </Link>
      </div>

      {/* ── TAB 1: Calm Focus Workspace ── */}
      {hubTab === 'focus' && (
        <div className="space-y-5">
          {/* 1. Compact Bilingual Wisdom Strip */}
          <section className="paper-card px-5 py-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <Quote className="h-5 w-5 text-[#C83E2B] shrink-0 mt-0.5" />
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <span className="text-lg sm:text-xl font-bold leading-snug">
                    <ToneText text={quote.hanzi} tones={quote.tones} />
                  </span>
                  <span dir="ltr" className="text-xs text-[#78716C] font-semibold">
                    {quote.pinyin}
                  </span>
                </div>
                <p className="text-sm font-bold text-[#1C1917]">{quote.arabic}</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
              <button
                type="button"
                onClick={() => speakChinese(quote.hanzi)}
                className="h-9 px-3 rounded-xl bg-[#FBECE9] text-[#C83E2B] text-xs font-bold inline-flex items-center gap-1 hover:bg-[#C83E2B] hover:text-white transition-colors cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>اسمع</span>
              </button>
              <button
                type="button"
                onClick={() => setQuoteIdx((i) => (i + 1) % DAILY_WISDOM_QUOTES.length)}
                className="h-9 w-9 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E] hover:text-[#1C1917] flex items-center justify-center cursor-pointer"
                title="حكمة أخرى"
                aria-label="حكمة أخرى"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>
          </section>

          {/* 2. Unified Progress Ribbon (Hours + HSK 1 + Focus Depth Metric) */}
          <section className="paper-card p-5 bg-white space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#1C1917]">
                  تقدّمك وعمق التركيز الصافي
                </h2>
                <p className="text-xs text-[#78716C] mt-0.5">
                  التنافس مع نفسك على <strong>الوقت الصافي العميق</strong>، لا على تكديس الدقائق المتقطعة.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowDetails((v) => !v)}
                className="text-xs font-bold text-[#1D7A63] inline-flex items-center gap-1 hover:underline cursor-pointer"
              >
                <span>{showDetails ? 'إخفاء التفاصيل' : 'عرض التفاصيل وتعديل الأهداف'}</span>
                {showDetails ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
            </div>

            {/* Unified Horizontal Progress Bar + Focus Depth */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Hours + HSK 1 Bar */}
              <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-2.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[#1C1917]">HSK 1 · {completedDays}/{HSK1_DAILY_LESSONS.length} يوماً ({hsk1DaysPct}%)</span>
                  <span className="text-[#C83E2B]" suppressHydrationWarning>
                    {actualHours} / {targetHsk1Hours} س
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#E7E0D5] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#C83E2B] transition-all duration-500"
                    style={{ width: `${Math.max(hsk1DaysPct, hsk1HoursPct)}%` }}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#78716C]">
                  <span suppressHydrationWarning>متبقي لـ HSK 1: <strong className="text-[#1C1917]">{remainingHsk1Hours} س</strong></span>
                  <span suppressHydrationWarning>متبقي للكورس كامل: <strong className="text-[#1C1917]">{remainingCourseHours} س</strong></span>
                </div>
              </div>

              {/* Focus Depth Metric Bar (Net Uninterrupted Time vs Interrupted Sessions) */}
              <div className="p-4 rounded-2xl bg-[#E8F4F0]/55 border border-[#1D7A63]/25 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[#1C1917]">نسبة الوقت الصافي الفعلي</span>
                  <span className="text-[#1D7A63]" suppressHydrationWarning>
                    {focusMetrics.depthPct}% تركيز عميق
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#E7E0D5] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#1D7A63] transition-all duration-500"
                    style={{ width: `${focusMetrics.depthPct}%` }}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#57534E]">
                  <span suppressHydrationWarning>
                    <strong className="text-[#1D7A63]">{focusMetrics.cleanCount}</strong> جلسة صافية ·{' '}
                    <strong className="text-[#C83E2B]">{focusMetrics.interruptedCount}</strong> متقطعة
                  </span>
                  <span suppressHydrationWarning>
                    صافي فعلي: <strong>{focusMetrics.netMinutes} د</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Expandable Granular HSK 1 Bars & Goal Editor */}
            {showDetails && (
              <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-4 animate-fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { label: 'الأيام اليومية (HSK 1)', val: completedDays, max: HSK1_DAILY_LESSONS.length, color: '#C83E2B' },
                    { label: 'الكلمات الرسمية', val: learnedWordsCount, max: HSK1_VOCAB.length, color: '#1D7A63' },
                    { label: 'الرموز الرسمية', val: charsMastered, max: HSK1_CHARACTERS.length, color: '#1D4ED8' },
                    { label: 'القواعد والتحدث', val: speakingCount + (hydrated ? Object.keys(data.grammarDrillsDone).length : 0), max: HSK1_DAILY_LESSONS.length * 2, color: '#7E22CE' },
                  ].map((bar) => (
                    <div key={bar.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-[#57534E]">{bar.label}</span>
                        <span className="text-[#1C1917]" suppressHydrationWarning>{bar.val} / {bar.max}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#E7E0D5] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.min(100, Math.round((bar.val / Math.max(1, bar.max)) * 100))}%`,
                            backgroundColor: bar.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E7E0D5]">
                  <button
                    type="button"
                    onClick={() => {
                      setEditHsk1H(targetHsk1Hours);
                      setEditCourseH(targetCourseHours);
                      setShowTargetEdit((v) => !v);
                    }}
                    className="text-xs font-bold text-[#C83E2B] hover:underline cursor-pointer"
                  >
                    تعديل هدف الساعات ({targetHsk1Hours} س / {targetCourseHours} س)
                  </button>
                  <button
                    type="button"
                    onClick={() => setHubTab('calendar')}
                    className="text-xs font-bold text-[#1D7A63] hover:underline cursor-pointer"
                  >
                    تسجيل وقت يدوي من التقويم ←
                  </button>
                </div>

                {showTargetEdit && (
                  <div className="flex flex-wrap items-end gap-3 text-xs pt-1">
                    <label className="space-y-1">
                      <span className="font-semibold text-[#57534E] block">هدف HSK 1 (ساعات)</span>
                      <input
                        type="number"
                        min={10}
                        max={500}
                        value={editHsk1H}
                        onChange={(e) => setEditHsk1H(Number(e.target.value))}
                        className="w-24 px-2.5 py-1.5 rounded-lg bg-white border border-[#E7E0D5]"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold text-[#57534E] block">هدف الكورس كامل</span>
                      <input
                        type="number"
                        min={50}
                        max={3000}
                        value={editCourseH}
                        onChange={(e) => setEditCourseH(Number(e.target.value))}
                        className="w-24 px-2.5 py-1.5 rounded-lg bg-white border border-[#E7E0D5]"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        updateHourTargets(editHsk1H, editCourseH);
                        setShowTargetEdit(false);
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-[#1D7A63] text-white font-bold cursor-pointer"
                    >
                      حفظ
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Link
                href={`/learn/${nextLesson.id}`}
                className="py-3 px-4 rounded-xl bg-[#C83E2B] text-white font-bold text-xs sm:text-sm hover:bg-[#A63020] transition-colors seal-shadow flex items-center justify-center gap-1.5"
              >
                <Sparkles className="h-4 w-4 shrink-0" />
                <span className="truncate">متابعة اليوم {nextLesson.dayNumber}: {nextLesson.titleAr}</span>
                <ArrowLeft className="h-4 w-4 shrink-0" />
              </Link>
              <Link
                href="/roadmap"
                className="py-3 px-4 rounded-xl bg-[#1C1917] text-white font-bold text-xs sm:text-sm hover:bg-[#292524] transition-colors flex items-center justify-center gap-1.5"
              >
                <span>الخريطة العامة (HSK 1–9)</span>
                <ArrowLeft className="h-4 w-4 shrink-0" />
              </Link>
            </div>
          </section>

          {/* 3. Calm Adaptive Pomodoro Studio */}
          <section className="paper-card p-6 sm:p-7 bg-white space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-[#1C1917]">جلسة التركيز المتكيّفة (بومودورو)</h1>
                <p className="text-xs text-[#78716C] mt-0.5">
                  إذا خرجت عن المتصفح أثناء التركيز، يساعدك وضع الاستعداد (60 ثانية) على العودة ببطاقة واحدة بهدوء.
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  focus.phase === 'focus'
                    ? 'bg-[#FBECE9] text-[#C83E2B]'
                    : 'bg-[#E8F4F0] text-[#1D7A63]'
                }`}
              >
                {focus.phase === 'focus' ? 'وقت التركيز' : 'وقت الاستراحة'}
              </span>
            </div>

            {/* Preset Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {(Object.keys(POMODORO_PRESETS) as PomodoroPresetId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => focus.setPreset(id)}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                    focus.preset === id
                      ? 'bg-[#1C1917] text-white border-[#1C1917]'
                      : 'bg-[#FAF7F2] text-[#57534E] border-[#E7E0D5] hover:border-[#C83E2B]'
                  }`}
                >
                  {POMODORO_PRESETS[id].label}
                </button>
              ))}
            </div>

            {/* Centered Serene Ring */}
            <div className="flex flex-col items-center gap-5 py-1">
              <div className="relative h-48 w-48 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="var(--border-stone)" strokeWidth="7" />
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke={focus.phase === 'focus' ? '#C83E2B' : '#1D7A63'}
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 52}`}
                    strokeDashoffset={`${2 * Math.PI * 52 * (1 - pProgress / 100)}`}
                    className="transition-all duration-500"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span dir="ltr" className="text-4xl font-bold text-[#1C1917] tabular-nums">
                    {String(pMins).padStart(2, '0')}:{String(pSecs).padStart(2, '0')}
                  </span>
                  <span className="text-xs text-[#78716C] mt-1">
                    {focus.isRunning ? 'تركيز نشط الآن' : 'جاهز للبدء'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={focus.toggleStartPause}
                  className={`px-6 py-2.5 rounded-xl font-bold text-sm text-white inline-flex items-center gap-2 cursor-pointer transition-colors ${
                    focus.isRunning ? 'bg-[#D9822B] hover:bg-[#B45309]' : 'bg-[#C83E2B] hover:bg-[#A63020] seal-shadow'
                  }`}
                >
                  {focus.isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
                  <span>{focus.isRunning ? 'إيقاف مؤقت' : 'ابدأ التركيز'}</span>
                </button>
                <button
                  type="button"
                  onClick={focus.startWarmupExercise}
                  className="px-4 py-2.5 rounded-xl bg-[#FBF2E6] text-[#B45309] border border-[#D9822B]/30 text-xs font-bold inline-flex items-center gap-1.5 hover:opacity-90 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>استعداد 60 ثانية</span>
                </button>
                <button
                  type="button"
                  onClick={focus.resetTimer}
                  className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                  title="إعادة ضبط"
                  aria-label="إعادة ضبط المؤقت"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const savedMins = focus.finishAndLogSession();
                    if (savedMins >= 1) {
                      setLogSavedMsg(`تم حفظ جلسة (${savedMins} دقيقة) في السجل!`);
                      window.setTimeout(() => setLogSavedMsg(null), 3500);
                    }
                  }}
                  className="px-3.5 py-2.5 rounded-xl bg-[#E8F4F0] text-[#1D7A63] border border-[#1D7A63]/25 text-xs font-bold cursor-pointer hover:bg-[#1D7A63] hover:text-white transition-colors"
                >
                  إنهاء وحفظ
                </button>
              </div>
              {logSavedMsg && <p className="text-xs font-bold text-[#1D7A63]">{logSavedMsg}</p>}
            </div>

            {/* Adaptive Anti-Distraction Policy + Compact Controls */}
            <div className="pt-3 border-t border-[#E7E0D5] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1C1917]">
                  <ShieldCheck className="h-4 w-4 text-[#1D7A63]" />
                  <span>سلوك درع التركيز عند الخروج:</span>
                </div>
                <span className="text-xs font-bold text-[#1D7A63]">
                  عمق الجلسة: {sessionDepth}% · تشتت: {focus.distractionsThisSession}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex flex-wrap p-1 rounded-xl bg-[#F3EDE3] border border-[#E7E0D5] gap-1">
                  {POLICY_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => focus.setDistractionPolicy(opt.id)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
                        focus.distractionPolicy === opt.id
                          ? 'bg-white text-[#1C1917] shadow-sm'
                          : 'text-[#57534E]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 mr-auto">
                  <button
                    type="button"
                    onClick={focus.toggleFullscreen}
                    className="px-3 py-1.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[11px] font-semibold text-[#57534E] hover:text-[#1C1917] inline-flex items-center gap-1 cursor-pointer"
                  >
                    {focus.isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                    <span>{focus.isFullscreen ? 'إنهاء ملء الشاشة' : 'ملء الشاشة'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={focus.requestNotifications}
                    className="px-3 py-1.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[11px] font-semibold text-[#57534E] hover:text-[#1D7A63] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Bell className={`h-3.5 w-3.5 ${focus.notificationsEnabled ? 'text-[#1D7A63]' : ''}`} />
                    <span>{focus.notificationsEnabled ? 'التنبيهات مفعّلة' : 'تنبيه العودة'}</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ── TAB 2: Calendar, Manual Time Logging & Achievement Journal Notes ── */}
      {hubTab === 'calendar' && (
        <section className="paper-card p-5 sm:p-6 bg-white space-y-5 animate-fade-in">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E0D5] pb-4">
            <div>
              <h2 className="text-xl font-bold text-[#1C1917] inline-flex items-center gap-2">
                <CalendarIcon className="h-5 w-5 text-[#C83E2B]" />
                <span>تقويم الإنجازات والملاحظات اليومية</span>
              </h2>
              <p className="text-xs text-[#78716C] mt-0.5">
                تابع ساعاتك الصافية vs الجلسات المتقطعة، وسجّل إنجازاتك يدوياً لكل يوم.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-2 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] hover:bg-[#F3EDE3] cursor-pointer"
                aria-label="الشهر السابق"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <span className="px-4 py-1.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-sm font-bold text-[#1C1917] min-w-[130px] text-center">
                {ARABIC_MONTHS[calMonth]} {calYear}
              </span>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-2 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] hover:bg-[#F3EDE3] cursor-pointer"
                aria-label="الشهر التالي"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Quick Manual Log & Export Bar */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowManualLog((v) => !v)}
                  className="px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] hover:border-[#C83E2B] text-xs font-bold text-[#1C1917] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="h-4 w-4 text-[#C83E2B]" />
                  <span>تسجيل وقت مذاكرة يدوي لليوم المحدد</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadProgressCsv(data)}
                  className="px-3 py-2 rounded-xl bg-[#E8F4F0] border border-[#1D7A63]/30 text-xs font-bold text-[#1D7A63] inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#1D7A63] hover:text-white transition-colors"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>تصدير CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => printProgressReport(data)}
                  className="px-3 py-2 rounded-xl bg-[#FBF2E6] border border-[#D9822B]/30 text-xs font-bold text-[#B45309] inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#D9822B] hover:text-white transition-colors"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>تقرير للطباعة / PDF</span>
                </button>
              </div>
              {logSavedMsg && <span className="text-xs font-bold text-[#1D7A63]">{logSavedMsg}</span>}
            </div>

            {showManualLog && (
              <form onSubmit={handleManualLogSubmit} className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] flex flex-wrap items-end gap-2.5">
                <label className="space-y-1 text-xs">
                  <span className="font-semibold text-[#57534E] block">الدقائق</span>
                  <input
                    type="number"
                    min={1}
                    max={480}
                    value={manualMins}
                    onChange={(e) => setManualMins(Number(e.target.value))}
                    className="w-20 px-2.5 py-1.5 rounded-lg bg-white border border-[#E7E0D5]"
                  />
                </label>
                <label className="space-y-1 text-xs flex-1 min-w-[140px]">
                  <span className="font-semibold text-[#57534E] block">ماذا ذاكرت؟</span>
                  <input
                    type="text"
                    value={manualNote}
                    onChange={(e) => setManualNote(e.target.value)}
                    placeholder="مثال: مراجعة كلمات اليوم الأول"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#E7E0D5]"
                  />
                </label>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#C83E2B] text-white text-xs font-bold cursor-pointer"
                >
                  إضافة
                </button>
              </form>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Calendar Grid */}
            <div className="lg:col-span-7 space-y-2">
              <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-[#78716C]">
                {ARABIC_WEEKDAYS.map((wd) => (
                  <div key={wd} className="py-1">{wd}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {calendarCells.map((day, idx) => {
                  if (day === null) {
                    return <div key={`empty-${idx}`} className="h-14" />;
                  }
                  const dateKey = formatDateKey(calYear, calMonth, day);
                  const isSelected = selectedDate === dateKey;
                  const isToday = todayKey === dateKey;
                  const stats = sessionMapByDate[dateKey];
                  const noteCnt = notesMapByDate[dateKey] ?? 0;

                  return (
                    <button
                      key={dateKey}
                      type="button"
                      onClick={() => setSelectedDate(dateKey)}
                      className={`h-14 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#C83E2B] text-white border-[#C83E2B] shadow-sm'
                          : isToday
                          ? 'bg-[#FBECE9] text-[#C83E2B] border-[#C83E2B]/40 font-bold'
                          : stats
                          ? 'bg-[#E8F4F0]/70 text-[#1C1917] border-[#1D7A63]/30'
                          : 'bg-[#FAF7F2] text-[#1C1917] border-[#E7E0D5] hover:border-[#D6CBB9]'
                      }`}
                    >
                      <span className="text-sm font-bold leading-none">{day}</span>
                      <div className="flex items-center gap-1">
                        {stats && (
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-[#1D7A63]'}`}
                            title={`${stats.minutes} دقيقة مذاكرة`}
                          />
                        )}
                        {noteCnt > 0 && (
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-[#FDE68A]' : 'bg-[#D9822B]'}`}
                            title={`${noteCnt} ملاحظة`}
                          />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#78716C] pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#1D7A63]" />
                  يوم يحتوي على وقت مذاكرة
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#D9822B]" />
                  يوم يحتوي على ملاحظة إنجاز
                </span>
              </div>
            </div>

            {/* Selected Day Details & Manual Note CRUD */}
            <div className="lg:col-span-5 space-y-4">
              <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#78716C]">اليوم المحدد</p>
                  <p dir="ltr" className="text-base font-bold text-[#1C1917] text-right">{selectedDate}</p>
                </div>
                <div className="text-left">
                  <p className="text-lg font-bold text-[#1D7A63]">{selectedDayMins} د</p>
                  <p className="text-[11px] text-[#78716C]">{selectedDaySessions.length} جلسة</p>
                </div>
              </div>

              {/* Add Manual Note Form */}
              <form onSubmit={handleAddNote} className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-3">
                <h3 className="text-sm font-bold text-[#1C1917]">إضافة ملاحظة إنجاز جديدة</h3>
                <input
                  type="text"
                  required
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="عنوان الإنجاز (مثال: حفظت كلمات اليوم الأول)"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E7E0D5] text-sm focus:outline-none focus:border-[#C83E2B]"
                />
                <textarea
                  rows={2}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="اكتب تفاصيل ما أنجزته أو ما يحتاج مراجعة..."
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E7E0D5] text-sm focus:outline-none focus:border-[#C83E2B] resize-none"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex gap-1.5">
                    {(['focused', 'good', 'distracted'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setNoteMood(m)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                          noteMood === m
                            ? `${MOOD_META[m].bg} ${MOOD_META[m].text} border-current`
                            : 'bg-white text-[#78716C] border-[#E7E0D5]'
                        }`}
                      >
                        {MOOD_META[m].label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-xl bg-[#C83E2B] text-white text-xs font-bold hover:bg-[#A63020] cursor-pointer"
                  >
                    حفظ الملاحظة
                  </button>
                </div>
              </form>

              {/* Selected Day Notes List */}
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {selectedDayNotes.length === 0 ? (
                  <p className="text-xs text-[#78716C] text-center py-4 bg-[#FAF7F2]/60 rounded-xl border border-dashed border-[#E7E0D5]">
                    لا توجد ملاحظات مدوّنة لهذا اليوم بعد.
                  </p>
                ) : (
                  selectedDayNotes.map((n) => (
                    <div key={n.id} className="p-3.5 rounded-xl bg-white border border-[#E7E0D5] flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-bold text-[#1C1917]">{n.title}</p>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${MOOD_META[n.mood].bg} ${MOOD_META[n.mood].text}`}>
                            {MOOD_META[n.mood].label}
                          </span>
                        </div>
                        {n.content && <p className="text-xs text-[#57534E] leading-relaxed">{n.content}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteDailyNote(n.id)}
                        className="p-1.5 rounded-lg text-[#78716C] hover:text-[#C83E2B] hover:bg-[#FBECE9] cursor-pointer shrink-0"
                        aria-label="حذف الملاحظة"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
