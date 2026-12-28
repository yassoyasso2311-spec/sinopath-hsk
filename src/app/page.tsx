'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Bell,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Plus,
  Quote,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import { DAILY_WISDOM_QUOTES } from '@/data/quotes';
import { HSK1_DAILY_LESSONS } from '@/data/catalog';
import { HSK1_VOCAB } from '@/data/hsk1-vocab';
import { HSK1_CHARACTERS } from '@/data/characters';
import { useLearning } from '@/lib/store';
import { POMODORO_PRESETS, useFocus, type PomodoroPresetId } from '@/lib/focus';
import { speakChinese } from '@/lib/audio';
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

  // Deterministic initial date/quote for SSR prerender, updated to exact today on client mount
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [calYear, setCalYear] = useState(2026);
  const [calMonth, setCalMonth] = useState(11); // December (0-indexed)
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

  // Actual vs Remaining Study Hours calculations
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

  const targetHsk1Hours = hydrated ? data.profile.targetHsk1Hours : 60;
  const targetCourseHours = hydrated ? data.profile.targetCourseHours : 600;
  const actualHours = (totalMinutesLogged / 60).toFixed(1);
  const actualHsk1Hours = hsk1MinutesLogged / 60;
  const remainingHsk1Hours = Math.max(0, targetHsk1Hours - actualHsk1Hours).toFixed(1);
  const remainingCourseHours = Math.max(0, targetCourseHours - totalMinutesLogged / 60).toFixed(1);

  const completedDays = useMemo(() => {
    if (!hydrated) return 0;
    return HSK1_DAILY_LESSONS.filter((l) => data.lessonProgress[l.id]?.completed).length;
  }, [data.lessonProgress, hydrated]);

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
  const focusScore = Math.max(0, 100 - focus.distractionsThisSession * 12);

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
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* 3-Part Architecture Top Switcher */}
      <PartTabsBar active="focus" />

      {/* Daily Bilingual Wisdom Quote */}
      <section className="paper-card p-5 sm:p-6 bg-white relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-bold text-[#C83E2B]">
              <Quote className="h-4 w-4" />
              <span>حكمة اليوم للتشجيع على المذاكرة · {quote.originAr}</span>
            </div>
            <div className="text-2xl sm:text-3xl font-bold leading-snug">
              <ToneText text={quote.hanzi} tones={quote.tones} />
            </div>
            <p dir="ltr" className="text-xs sm:text-sm font-semibold text-[#78716C] text-right">
              {quote.pinyin}
            </p>
            <p className="text-base sm:text-lg font-bold text-[#1C1917]">{quote.arabic}</p>
            <p className="text-xs text-[#57534E]">المعنى الحرفي: {quote.literalAr}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
            <button
              type="button"
              onClick={() => speakChinese(quote.hanzi)}
              className="px-4 py-2.5 rounded-xl bg-[#FBECE9] text-[#C83E2B] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 hover:bg-[#C83E2B] hover:text-white transition-colors cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
              <span>استماع أصلي</span>
            </button>
            <button
              type="button"
              onClick={() => setQuoteIdx((i) => (i + 1) % DAILY_WISDOM_QUOTES.length)}
              className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              title="حكمة أخرى"
              aria-label="حكمة أخرى"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Main 2-Column Focus Studio: Pomodoro + Anti-Distraction Shield | Hours + Progress Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left/Right Main: Pomodoro + Anti-Distraction Shield */}
        <section className="lg:col-span-6 paper-card p-5 sm:p-6 bg-white space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-xl font-bold text-[#1C1917]">بومودورو ودرع منع التشتت</h1>
              <p className="text-xs text-[#78716C] mt-0.5">
                ركز بالكامل أثناء الجلسة وسيُحسب الوقت تلقائياً في ساعات مذاكرتك.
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
          <div className="flex flex-wrap gap-2">
            {(Object.keys(POMODORO_PRESETS) as PomodoroPresetId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => focus.setPreset(id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                  focus.preset === id
                    ? 'bg-[#1C1917] text-white border-[#1C1917]'
                    : 'bg-[#FAF7F2] text-[#57534E] border-[#E7E0D5] hover:border-[#C83E2B]'
                }`}
              >
                {POMODORO_PRESETS[id].label}
              </button>
            ))}
          </div>

          {/* Circular Countdown Display */}
          <div className="p-6 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] flex flex-col items-center gap-4">
            <div className="relative h-44 w-44 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="52" fill="none" stroke="#E7E0D5" strokeWidth="8" />
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke={focus.phase === 'focus' ? '#C83E2B' : '#1D7A63'}
                  strokeWidth="8"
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
                  {focus.isRunning ? 'جارٍ العد...' : 'جاهز للبدء'}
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
                <span>{focus.isRunning ? 'إيقاف مؤقت' : 'ابدأ جلسة التركيز'}</span>
              </button>
              <button
                type="button"
                onClick={focus.resetTimer}
                className="p-2.5 rounded-xl bg-white border border-[#E7E0D5] text-[#57534E] hover:text-[#1C1917] cursor-pointer"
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
                إنهاء وحفظ الوقت
              </button>
            </div>
          </div>

          {/* Anti-Distraction Shield Controls */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#1C1917] inline-flex items-center gap-2">
                {focus.antiDistractionEnabled ? (
                  <ShieldCheck className="h-4 w-4 text-[#1D7A63]" />
                ) : (
                  <ShieldAlert className="h-4 w-4 text-[#78716C]" />
                )}
                <span>درع مراقبة ومنع التشتت</span>
              </h2>
              <div className="flex items-center gap-2 text-xs font-bold">
                <span className="text-[#C83E2B]">تشتت: {focus.distractionsThisSession}</span>
                <span className="text-[#1D7A63]">التركيز: {focusScore}%</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <label className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] flex items-center justify-between gap-2 cursor-pointer">
                <span className="font-semibold text-[#1C1917]">رصد الخروج من المتصفح/التبويب</span>
                <input
                  type="checkbox"
                  checked={focus.antiDistractionEnabled}
                  onChange={(e) => focus.setAntiDistractionEnabled(e.target.checked)}
                  className="accent-[#1D7A63] h-4 w-4"
                />
              </label>

              <label className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] flex items-center justify-between gap-2 cursor-pointer">
                <span className="font-semibold text-[#1C1917]">الوضع الصارم (إيقاف عند التشتت)</span>
                <input
                  type="checkbox"
                  checked={focus.strictMode}
                  onChange={(e) => focus.setStrictMode(e.target.checked)}
                  className="accent-[#C83E2B] h-4 w-4"
                />
              </label>

              <button
                type="button"
                onClick={focus.toggleFullscreen}
                className="p-3 rounded-xl bg-white border border-[#E7E0D5] hover:border-[#C83E2B] flex items-center justify-between font-semibold text-[#1C1917] cursor-pointer"
              >
                <span>{focus.isFullscreen ? 'إنهاء ملء الشاشة' : 'قفل الشاشة الكاملة'}</span>
                {focus.isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={focus.requestNotifications}
                className="p-3 rounded-xl bg-white border border-[#E7E0D5] hover:border-[#1D7A63] flex items-center justify-between font-semibold text-[#1C1917] cursor-pointer"
              >
                <span>{focus.notificationsEnabled ? 'التنبيهات مفعّلة' : 'تفعيل تنبيهات العودة'}</span>
                <Bell className={`h-4 w-4 ${focus.notificationsEnabled ? 'text-[#1D7A63]' : 'text-[#57534E]'}`} />
              </button>
            </div>

            <p className="text-[11px] text-[#78716C] leading-relaxed bg-[#FAF7F2] px-3 py-2 rounded-xl border border-[#E7E0D5]">
              ملاحظة تقنية صريحة: يمنع المتصفح أي موقع من قفل نظام الهاتف بالقوة، لكن هذا الدرع يرصد خروجك من التبويب أو التطبيق فوراً، ويحفظ تنبيهاً صوتياً وشاشة استرجاع ومؤشر تركيز، ويدعم ملء الشاشة ومنع إطفاء الشاشة (Wake Lock).
            </p>
          </div>
        </section>

        {/* Study Hours Calculator + HSK 1 Master Progress Map */}
        <section className="lg:col-span-6 paper-card p-5 sm:p-6 bg-white flex flex-col gap-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-[#1C1917] inline-flex items-center gap-2">
                <Clock className="h-5 w-5 text-[#1D7A63]" />
                <span>حساب ساعات المذاكرة الفعلية والمتبقية</span>
              </h2>
              <p className="text-xs text-[#78716C] mt-0.5">
                متابعة دقيقة للمتبقي لإنهاء المستوى الأول والكورس الكامل.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditHsk1H(targetHsk1Hours);
                setEditCourseH(targetCourseHours);
                setShowTargetEdit((v) => !v);
              }}
              className="text-xs font-semibold text-[#C83E2B] hover:underline cursor-pointer shrink-0"
            >
              تعديل الأهداف
            </button>
          </div>

          {showTargetEdit && (
            <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] flex flex-wrap items-end gap-3 text-xs">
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

          {/* 3 Big Study Hours Cards */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-3.5 rounded-2xl bg-[#E8F4F0]/70 border border-[#1D7A63]/20 text-center">
              <p className="text-2xl font-bold text-[#1D7A63]" suppressHydrationWarning>
                {actualHours} س
              </p>
              <p className="text-[11px] font-semibold text-[#57534E] mt-0.5">الفعلية المُنجزة</p>
              <p className="text-[10px] text-[#78716C]" suppressHydrationWarning>
                ({totalMinutesLogged} دقيقة)
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#FBF2E6]/70 border border-[#D9822B]/25 text-center">
              <p className="text-2xl font-bold text-[#B45309]" suppressHydrationWarning>
                {remainingHsk1Hours} س
              </p>
              <p className="text-[11px] font-semibold text-[#57534E] mt-0.5">متبقي لـ HSK 1</p>
              <p className="text-[10px] text-[#78716C]">من {targetHsk1Hours} ساعة</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] text-center">
              <p className="text-2xl font-bold text-[#1C1917]" suppressHydrationWarning>
                {remainingCourseHours} س
              </p>
              <p className="text-[11px] font-semibold text-[#57534E] mt-0.5">متبقي للكورس كامل</p>
              <p className="text-[10px] text-[#78716C]">من {targetCourseHours} ساعة</p>
            </div>
          </div>

          {/* Quick Manual Log Button & Form */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowManualLog((v) => !v)}
                className="px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] hover:border-[#C83E2B] text-xs font-bold text-[#1C1917] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="h-4 w-4 text-[#C83E2B]" />
                <span>تسجيل وقت مذاكرة يدوي</span>
              </button>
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

          {/* Master HSK 1 Progress Map */}
          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#1C1917]">خريطة ما تحقق من HSK 1 الرسمي (GF0025-2021)</h3>
              <span className="text-xs font-bold text-[#C83E2B]" suppressHydrationWarning>
                {Math.round((completedDays / HSK1_DAILY_LESSONS.length) * 100)}%
              </span>
            </div>

            {[
              { label: 'الأيام / الدروس اليومية', val: completedDays, max: HSK1_DAILY_LESSONS.length, color: '#C83E2B' },
              { label: 'الكلمات الرسمية (HSK 1)', val: learnedWordsCount, max: HSK1_VOCAB.length, color: '#1D7A63' },
              { label: 'الرموز الرسمية (HSK 1)', val: charsMastered, max: HSK1_CHARACTERS.length, color: '#1D4ED8' },
              { label: 'تمارين القواعد المتقنة (48 قاعدة)', val: hydrated ? Object.keys(data.grammarDrillsDone).length : 0, max: HSK1_DAILY_LESSONS.length, color: '#7E22CE' },
              { label: 'محاولات التحدث والتقييم', val: speakingCount, max: HSK1_DAILY_LESSONS.length, color: '#D9822B' },
            ].map((bar) => (
              <div key={bar.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#57534E]">{bar.label}</span>
                  <span className="text-[#1C1917]" suppressHydrationWarning>
                    {bar.val} / {bar.max}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#E7E0D5] overflow-hidden">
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

          <div className="mt-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <Link
              href={`/learn/${nextLesson.id}`}
              className="w-full py-3 px-4 rounded-xl bg-[#C83E2B] text-white font-bold text-xs sm:text-sm hover:bg-[#A63020] transition-colors seal-shadow flex items-center justify-center gap-1.5"
            >
              <Sparkles className="h-4 w-4 shrink-0" />
              <span className="truncate">اليوم {nextLesson.dayNumber}: {nextLesson.titleAr}</span>
              <ArrowLeft className="h-4 w-4 shrink-0" />
            </Link>
            <Link
              href="/roadmap"
              className="w-full py-3 px-4 rounded-xl bg-[#1C1917] text-white font-bold text-xs sm:text-sm hover:bg-[#292524] transition-colors flex items-center justify-center gap-1.5"
            >
              <span>الخريطة العامة (HSK 1–9)</span>
              <ArrowLeft className="h-4 w-4 shrink-0" />
            </Link>
          </div>
        </section>
      </div>

      {/* Full Monthly Calendar + Manual Achievement Journal Notes */}
      <section className="paper-card p-5 sm:p-6 bg-white space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E0D5] pb-4">
          <div>
            <h2 className="text-xl font-bold text-[#1C1917] inline-flex items-center gap-2">
              <CalendarIcon className="h-5 w-5 text-[#C83E2B]" />
              <span>تقويم الإنجازات والملاحظات اليومية</span>
            </h2>
            <p className="text-xs text-[#78716C] mt-0.5">
              اضغط على أي يوم في الشهر لعرض ساعات مذاكرتك وتدوين ملاحظات إنجازاتك يدوياً.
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
    </div>
  );
}
