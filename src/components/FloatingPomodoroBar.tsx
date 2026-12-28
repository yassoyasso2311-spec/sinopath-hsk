'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  RotateCcw,
  Save,
  Settings2,
  Timer,
} from 'lucide-react';
import { useFocus } from '@/lib/focus';

export function FloatingPomodoroBar() {
  const pathname = usePathname() ?? '/';
  const {
    phase,
    secondsLeft,
    totalPhaseSeconds,
    isRunning,
    activeContext,
    autoStartOnLesson,
    toggleStartPause,
    resetTimer,
    finishAndLogSession,
    setAutoStartOnLesson,
  } = useFocus();

  const [expanded, setExpanded] = useState(false);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  // Full Pomodoro studio already lives on '/'
  if (pathname === '/') return null;

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const progressPct = Math.min(
    100,
    Math.max(0, Math.round(((totalPhaseSeconds - secondsLeft) / Math.max(1, totalPhaseSeconds)) * 100))
  );

  const handleSave = () => {
    const loggedMins = finishAndLogSession();
    setSavedToast(
      loggedMins >= 1 ? `تم حفظ ${loggedMins} دقيقة في سجلك!` : 'لم تكتمل دقيقة واحدة بعد.'
    );
    window.setTimeout(() => setSavedToast(null), 3200);
  };

  if (!expanded) {
    return (
      <div
        className="fixed bottom-20 lg:bottom-5 left-3 sm:left-5 z-40 flex items-center gap-1.5 rounded-2xl bg-white border border-[#E7E0D5] shadow-lg px-2.5 py-2"
        role="region"
        aria-label="شريط بومودورو العائم"
      >
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#1C1917] cursor-pointer"
          title="توسيع مؤقت بومودورو العائم"
        >
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              isRunning
                ? phase === 'focus'
                  ? 'bg-[#C83E2B] animate-pulse'
                  : 'bg-[#1D7A63] animate-pulse'
                : 'bg-[#D6CBB9]'
            }`}
          />
          <Timer className="h-4 w-4 text-[#C83E2B]" />
          <span dir="ltr" className="tabular-nums text-sm font-bold">
            {formatted}
          </span>
          <span className="hidden sm:inline text-[11px] text-[#78716C] max-w-[115px] truncate">
            {activeContext ? activeContext.label : phase === 'focus' ? 'تركيز' : 'استراحة'}
          </span>
          <ChevronUp className="h-3.5 w-3.5 text-[#78716C]" />
        </button>

        <button
          type="button"
          onClick={toggleStartPause}
          className={`h-7 w-7 rounded-xl flex items-center justify-center text-white cursor-pointer transition-colors ${
            isRunning ? 'bg-[#D9822B] hover:bg-[#B45309]' : 'bg-[#1D7A63] hover:bg-[#166250]'
          }`}
          aria-label={isRunning ? 'إيقاف المؤقت مؤقتاً' : 'بدء مؤقت بومودورو'}
        >
          {isRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
        </button>
      </div>
    );
  }

  return (
    <div
      className="fixed bottom-20 lg:bottom-5 left-3 sm:left-5 z-40 w-[290px] sm:w-[320px] rounded-2xl bg-white border border-[#E7E0D5] shadow-2xl p-4 space-y-3 animate-fade-in"
      role="region"
      aria-label="لوحة مؤقت بومودورو العائمة"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
              phase === 'focus'
                ? 'bg-[#FBECE9] text-[#C83E2B]'
                : 'bg-[#E8F4F0] text-[#1D7A63]'
            }`}
          >
            {phase === 'focus' ? 'تركيز بومودورو' : 'استراحة قصيرة'}
          </span>
          <span className="text-[11px] font-semibold text-[#78716C] truncate">
            {isRunning ? 'يعمل الآن' : 'متوقف مؤقتاً'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setExpanded(false)}
          className="h-7 w-7 rounded-lg bg-[#FAF7F2] border border-[#E7E0D5] flex items-center justify-center text-[#57534E] hover:bg-[#F3EDE3] cursor-pointer"
          aria-label="تصغير المؤقت"
        >
          <ChevronDown className="h-4 w-4" />
        </button>
      </div>

      <p className="text-xs font-bold text-[#1C1917] truncate">
        {activeContext ? `مرتبط بـ: ${activeContext.label}` : 'جلسة مذاكرة حرة'}
      </p>

      <div className="space-y-1.5">
        <div className="flex items-baseline justify-between">
          <span dir="ltr" className="text-3xl font-bold tabular-nums text-[#1C1917]">
            {formatted}
          </span>
          <span className="text-[11px] font-semibold text-[#78716C]">{progressPct}%</span>
        </div>
        <div className="h-2 rounded-full bg-[#F3EDE3] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              phase === 'focus' ? 'bg-[#C83E2B]' : 'bg-[#1D7A63]'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={toggleStartPause}
          className={`col-span-2 py-2 px-3 rounded-xl text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
            isRunning ? 'bg-[#D9822B] hover:bg-[#B45309]' : 'bg-[#1D7A63] hover:bg-[#166250]'
          }`}
        >
          {isRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
          <span>{isRunning ? 'إيقاف مؤقت' : 'ابدأ التركيز'}</span>
        </button>
        <button
          type="button"
          onClick={resetTimer}
          className="py-2 px-2 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E] text-xs font-bold inline-flex items-center justify-center gap-1 hover:bg-[#F3EDE3] cursor-pointer"
          aria-label="إعادة ضبط المؤقت"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>إعادة</span>
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#E7E0D5]">
        <button
          type="button"
          onClick={handleSave}
          className="px-2.5 py-1.5 rounded-lg bg-[#E8F4F0] text-[#1D7A63] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer hover:opacity-90"
        >
          <Save className="h-3 w-3" />
          <span>إنهاء وحفظ</span>
        </button>

        <button
          type="button"
          onClick={() => setAutoStartOnLesson(!autoStartOnLesson)}
          className={`px-2 py-1.5 rounded-lg border text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer ${
            autoStartOnLesson
              ? 'bg-[#FBECE9] border-[#C83E2B]/30 text-[#C83E2B]'
              : 'bg-[#FAF7F2] border-[#E7E0D5] text-[#78716C]'
          }`}
          title="تشغيل المؤقت تلقائياً عند دخول أي درس"
        >
          {autoStartOnLesson && <Check className="h-3 w-3" />}
          <span>ربط تلقائي</span>
        </button>

        <Link
          href="/"
          className="p-1.5 rounded-lg text-[#78716C] hover:text-[#1C1917] hover:bg-[#F3EDE3]"
          title="إعدادات التركيز ومنع التشتت الكاملة"
        >
          <Settings2 className="h-3.5 w-3.5" />
        </Link>
      </div>

      {savedToast && (
        <p className="text-[11px] font-bold text-[#1D7A63] bg-[#E8F4F0] px-2.5 py-1.5 rounded-lg text-center">
          {savedToast}
        </p>
      )}
    </div>
  );
}
