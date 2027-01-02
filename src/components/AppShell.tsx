'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  AudioLines,
  BookOpen,
  ClipboardCheck,
  Cloud,
  Compass,
  Flame,
  GitBranch,
  GraduationCap,
  Info,
  Layers,
  Map,
  Menu,
  Moon,
  PenTool,
  Search,
  Sparkles,
  Sun,
  Target,
  Timer,
  User,
  X,
} from 'lucide-react';
import { useLearning } from '@/lib/store';
import { useFocus } from '@/lib/focus';
import { useTheme } from '@/lib/theme';
import { BrandLogo } from '@/components/BrandLogo';
import { FloatingPomodoroBar } from '@/components/FloatingPomodoroBar';
import { PwaRegistrar } from '@/components/PwaRegistrar';

const UTILITY_SECTIONS = [
  { href: '/', label: 'التهيئة والتركيز', shortLabel: 'التركيز', icon: Target },
  { href: '/roadmap', label: 'الخريطة العامة (HSK 1–9)', shortLabel: 'الخريطة', icon: Compass },
  { href: '/about', label: 'عن الموقع والمنهجية', shortLabel: 'عن الموقع', icon: Info },
];

const RADICALS_ITEM = {
  href: '/radicals',
  label: 'الجذور الصينية',
  subLabel: 'مستقل عن المستويات · الجذر وكل كلماته',
  shortLabel: 'الجذور',
  icon: GitBranch,
};

const NUMBERED_LEVELS = [
  { href: '/hsk1', label: '١. المستوى الأول HSK 1', shortLabel: 'HSK 1', icon: Map },
  { href: '/hsk2', label: '٢. المستوى الثاني HSK 2', shortLabel: 'HSK 2', icon: GraduationCap },
];

const SUPPORT_TOOLS = [
  { href: '/pinyin', label: 'مختبر البينيين', shortLabel: 'البينيين', icon: AudioLines },
  { href: '/characters', label: 'الرموز والكتابة (300)', shortLabel: 'الكتابة', icon: PenTool },
  { href: '/immersion', label: 'الانغماس والمحادثة', shortLabel: 'المحادثة', icon: Sparkles },
  { href: '/flashcards', label: 'البطاقات الذكية', shortLabel: 'البطاقات', icon: Layers },
  { href: '/exam', label: 'اختبارات HSK 1–2', shortLabel: 'الاختبار', icon: ClipboardCheck },
  { href: '/dictionary', label: 'القاموس الفوري (11,092)', shortLabel: 'القاموس', icon: BookOpen },
];

function checkIsActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  if (href === '/hsk1') return pathname === '/hsk1' || (pathname.startsWith('/learn/') && !pathname.startsWith('/learn/hsk2-'));
  if (href === '/hsk2') return pathname === '/hsk2' || pathname.startsWith('/learn/hsk2-');
  return pathname === href || pathname.startsWith(`${href}/`);
}

function DesktopSidebarNav() {
  const pathname = usePathname() ?? '/';
  const RadIcon = RADICALS_ITEM.icon;
  const radActive = checkIsActive(pathname, RADICALS_ITEM.href);
  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <p className="px-3 text-[11px] font-bold text-[#78716C] mb-1.5">التهيئة والمسار العام</p>
        <nav className="space-y-1" aria-label="التهيئة والمسار العام">
          {UTILITY_SECTIONS.map((item) => {
            const Icon = item.icon;
            const active = checkIsActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  active
                    ? 'bg-[#1C1917] text-white shadow-sm'
                    : 'text-[#1C1917] hover:bg-[#F3EDE3]'
                }`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Standalone Radicals Encyclopedia Section (independent of HSK levels) */}
      <div className="space-y-1.5 pt-4 border-t border-[#E7E0D5]">
        <p className="px-3 text-[11px] font-bold text-[#1D7A63] mb-1.5">موسوعة الجذور المستقلة</p>
        <Link
          href={RADICALS_ITEM.href}
          className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all border ${
            radActive
              ? 'bg-[#1D7A63] text-white border-[#1D7A63] shadow-sm'
              : 'bg-[#E8F4F0]/70 text-[#1D7A63] border-[#1D7A63]/25 hover:bg-[#E8F4F0]'
          }`}
        >
          <RadIcon className="h-[18px] w-[18px] shrink-0" />
          <div className="min-w-0 leading-tight">
            <span className="block">{RADICALS_ITEM.label}</span>
            <span className={`block text-[10px] font-semibold mt-0.5 ${radActive ? 'text-white/85' : 'text-[#57534E]'}`}>
              الجذر وكل رموزه وكلماته
            </span>
          </div>
        </Link>
      </div>

      <div className="space-y-1.5 pt-4 border-t border-[#E7E0D5]">
        <p className="px-3 text-[11px] font-bold text-[#78716C] mb-1.5">المستويات المرقّمة (HSK 3.0)</p>
        <nav className="space-y-1" aria-label="المستويات المرقّمة">
          {NUMBERED_LEVELS.map((item) => {
            const Icon = item.icon;
            const active = checkIsActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  active
                    ? 'bg-[#C83E2B] text-white shadow-sm'
                    : 'text-[#1C1917] hover:bg-[#F3EDE3]'
                }`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <Link
            href="/levels/3"
            className={`flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              pathname.startsWith('/levels/')
                ? 'bg-[#1D4ED8] text-white shadow-sm'
                : 'text-[#57534E] hover:bg-[#F3EDE3] hover:text-[#1C1917]'
            }`}
          >
            <Compass className="h-4 w-4 shrink-0" />
            <span>٣–٩. مستويات HSK 3–9 الرسمية</span>
          </Link>
        </nav>
      </div>

      <div className="space-y-1.5 pt-4 border-t border-[#E7E0D5]">
        <p className="px-3 text-[11px] font-bold text-[#78716C] mb-1.5">أدوات التدريب المساندة</p>
        <nav className="space-y-1" aria-label="أدوات التدريب">
          {SUPPORT_TOOLS.map((item) => {
            const Icon = item.icon;
            const active = checkIsActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                  active
                    ? 'bg-[#1C1917] text-white shadow-sm'
                    : 'text-[#57534E] hover:bg-[#F3EDE3] hover:text-[#1C1917]'
                }`}
              >
                <Icon className="h-[17px] w-[17px] shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

function DesktopSidebarFallback() {
  return (
    <div className="space-y-1.5">
      {[...UTILITY_SECTIONS, RADICALS_ITEM, ...NUMBERED_LEVELS].map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold text-[#1C1917]"
          >
            <Icon className="h-[18px] w-[18px] shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </div>
  );
}

function MobileBottomNav() {
  const pathname = usePathname() ?? '/';
  const items = [
    UTILITY_SECTIONS[0],
    NUMBERED_LEVELS[0],
    RADICALS_ITEM,
    NUMBERED_LEVELS[1],
    SUPPORT_TOOLS[5],
  ];
  return (
    <div className="flex items-center justify-around">
      {items.map((item) => {
        const Icon = item.icon;
        const active = checkIsActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[10px] font-bold transition-colors ${
              active ? 'text-[#C83E2B]' : 'text-[#78716C]'
            }`}
          >
            <Icon className="h-5 w-5" />
            <span>{item.shortLabel}</span>
          </Link>
        );
      })}
    </div>
  );
}

function ActiveFocusHeaderPill() {
  const { isRunning, secondsLeft, phase } = useFocus();
  if (!isRunning) return null;
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  return (
    <Link
      href="/"
      className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#C83E2B] text-white text-xs font-bold animate-pulse"
      title="جلسة بومودورو نشطة — اضغط للعودة"
    >
      <Timer className="h-3.5 w-3.5" />
      <span dir="ltr">{`${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`}</span>
      <span>{phase === 'focus' ? 'تركيز' : 'استراحة'}</span>
    </Link>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { data, hydrated, user, supabaseReady } = useLearning();
  const { theme, hydrated: themeHydrated, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <PwaRegistrar />
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 h-16 bg-[#FAF7F2]/92 backdrop-blur-md border-b border-[#E7E0D5]">
        <div className="max-w-[1440px] mx-auto h-full px-2.5 sm:px-6 flex items-center justify-between gap-1.5 sm:gap-3">
          {/* Mobile Menu Trigger + DaoSino Brand Mark */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden inline-flex items-center justify-center h-8 w-8 rounded-xl bg-white border border-[#E7E0D5] text-[#1C1917] hover:bg-[#F3EDE3] transition-colors cursor-pointer shrink-0"
              aria-label="فتح القائمة"
              title="فتح القائمة الكاملة"
            >
              <Menu className="h-4 w-4" />
            </button>

            <Link href="/" className="flex items-center gap-1.5 sm:gap-2.5 group shrink-0">
              <BrandLogo variant="compact" size={32} className="sm:h-10 sm:w-10 transition-transform group-hover:scale-105" />
              <div className="leading-tight">
                <div className="text-sm sm:text-base font-bold text-[#1C1917] flex items-center gap-1.5">
                  <span dir="ltr" className="tracking-tight">DaoSino</span>
                  <span className="hidden sm:inline-block text-[11px] font-semibold px-1.5 py-0.5 rounded bg-[#E8F4F0] text-[#1D7A63]">
                    HSK 3.0
                  </span>
                </div>
                <p className="text-[11px] text-[#78716C] hidden sm:block">داو سينو · طريقك لإتقان الصينية</p>
              </div>
            </Link>
          </div>

          {/* Quick Dictionary Search Trigger (Desktop) */}
          <Link
            href="/dictionary"
            className="hidden md:flex items-center gap-2.5 px-4 py-2 rounded-xl bg-white border border-[#E7E0D5] text-sm text-[#78716C] hover:border-[#D6CBB9] hover:text-[#1C1917] transition-colors w-64 lg:w-72"
          >
            <Search className="h-4 w-4 text-[#78716C]" />
            <span>ابحث بالهانزي، Pinyin، أو العربية...</span>
          </Link>

          {/* Gamification Counters + Active Pomodoro (Desktop) + Theme Toggle + Auth Pill */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            <ActiveFocusHeaderPill />

            <div
              className="inline-flex items-center gap-1 px-1.5 sm:px-2.5 py-1.5 rounded-xl bg-[#FBF2E6] border border-[#D9822B]/25 text-xs sm:text-sm font-semibold text-[#B45309]"
              title="سلسلة الأيام المتتالية"
            >
              <Flame className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#D9822B]" />
              <span suppressHydrationWarning>{hydrated ? data.profile.currentStreak : 1}</span>
            </div>

            <div
              className="inline-flex items-center gap-1 px-1.5 sm:px-2.5 py-1.5 rounded-xl bg-[#E8F4F0] border border-[#1D7A63]/20 text-xs sm:text-sm font-semibold text-[#1D7A63]"
              title="مجموع نقاط الخبرة XP"
            >
              <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#1D7A63]" />
              <span suppressHydrationWarning>{hydrated ? data.profile.totalXp : 0}</span>
              <span className="hidden sm:inline text-[11px] font-medium">XP</span>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center justify-center h-8 w-8 sm:h-9 sm:w-9 rounded-xl bg-white border border-[#E7E0D5] text-[#57534E] hover:bg-[#F3EDE3] hover:text-[#1C1917] transition-colors cursor-pointer"
              aria-label="تبديل الوضع الداكن"
              title={themeHydrated && theme === 'dark' ? 'التبديل للوضع النهاري' : 'التبديل للوضع الليلي'}
            >
              {themeHydrated && theme === 'dark' ? (
                <Sun className="h-4 w-4 text-[#D9822B]" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <Link
              href="/auth"
              className="inline-flex items-center justify-center gap-1.5 h-8 sm:h-9 px-2 sm:px-3 rounded-xl bg-white border border-[#E7E0D5] text-xs sm:text-sm font-medium text-[#1C1917] hover:bg-[#F3EDE3] transition-colors"
              title="الحساب والمزامنة السحابية"
              aria-label="الحساب والمزامنة السحابية"
            >
              {user ? (
                <Cloud className="h-4 w-4 text-[#1D7A63]" />
              ) : (
                <User className="h-4 w-4 text-[#57534E]" />
              )}
              <span className="hidden sm:inline">
                {user ? 'متزامن' : supabaseReady ? 'تسجيل' : 'ضيف'}
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Full Slide-Over RTL Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="القائمة الكاملة">
          <div
            className="fixed inset-0 bg-[#1C1917]/55 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-[82vw] max-w-xs h-full bg-[#FAF7F2] border-l border-[#E7E0D5] shadow-2xl flex flex-col overflow-y-auto p-4 space-y-5 animate-fade-in">
            <div className="flex items-center justify-between border-b border-[#E7E0D5] pb-3">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2"
              >
                <BrandLogo variant="compact" size={34} />
                <div>
                  <p dir="ltr" className="text-sm font-bold text-[#1C1917] text-right">DaoSino</p>
                  <p className="text-[10px] text-[#78716C]">داو سينو · HSK 3.0</p>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="h-8 w-8 rounded-xl bg-white border border-[#E7E0D5] flex items-center justify-center text-[#57534E] cursor-pointer"
                aria-label="إغلاق القائمة"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-1">
              <p className="px-2 text-[11px] font-bold text-[#78716C]">التهيئة والمسار العام</p>
              {UTILITY_SECTIONS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-[#1C1917] hover:bg-[#F3EDE3]"
                  >
                    <Icon className="h-4 w-4 text-[#C83E2B] shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="space-y-1 pt-3 border-t border-[#E7E0D5]">
              <p className="px-2 text-[11px] font-bold text-[#1D7A63]">موسوعة الجذور المستقلة</p>
              <Link
                href={RADICALS_ITEM.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold bg-[#E8F4F0]/75 text-[#1D7A63] border border-[#1D7A63]/25 hover:bg-[#E8F4F0]"
              >
                <GitBranch className="h-4 w-4 text-[#1D7A63] shrink-0" />
                <div>
                  <span className="block leading-tight">{RADICALS_ITEM.label}</span>
                  <span className="block text-[10px] font-semibold text-[#57534E]">الجذر وكل رموزه وكلماته</span>
                </div>
              </Link>
            </div>

            <div className="space-y-1 pt-3 border-t border-[#E7E0D5]">
              <p className="px-2 text-[11px] font-bold text-[#78716C]">المستويات المرقّمة</p>
              {NUMBERED_LEVELS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-[#1C1917] hover:bg-[#F3EDE3]"
                  >
                    <Icon className="h-4 w-4 text-[#C83E2B] shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <Link
                href="/levels/3"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold text-[#57534E] hover:bg-[#F3EDE3]"
              >
                <Compass className="h-4 w-4 text-[#1D4ED8] shrink-0" />
                <span>٣–٩. مستويات HSK 3–9 الرسمية</span>
              </Link>
            </div>

            <div className="space-y-1 pt-3 border-t border-[#E7E0D5]">
              <p className="px-2 text-[11px] font-bold text-[#78716C]">أدوات التدريب المساندة</p>
              {SUPPORT_TOOLS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold text-[#57534E] hover:bg-[#F3EDE3] hover:text-[#1C1917]"
                  >
                    <Icon className="h-4 w-4 text-[#1D7A63] shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 max-w-[1440px] w-full mx-auto flex">
        {/* Desktop RTL Sidebar (Right side) */}
        <aside className="hidden lg:flex flex-col w-64 shrink-0 border-l border-[#E7E0D5] bg-[#FAF7F2] px-4 py-6 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
          <Suspense fallback={<DesktopSidebarFallback />}>
            <DesktopSidebarNav />
          </Suspense>

          {/* Daily Goal Progress Widget */}
          <div className="mt-auto pt-6">
            <div className="p-4 rounded-2xl bg-white border border-[#E7E0D5]">
              <div className="flex items-center justify-between text-xs font-semibold mb-2">
                <span className="text-[#57534E]">الهدف اليومي</span>
                <span className="text-[#1D7A63]" suppressHydrationWarning>
                  {hydrated ? data.profile.todayXp : 0} / {hydrated ? data.profile.dailyGoalXp : 50} XP
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#F3EDE3] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#1D7A63] transition-all duration-300"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round(((hydrated ? data.profile.todayXp : 0) / Math.max(1, data.profile.dailyGoalXp)) * 100)
                    )}%`,
                  }}
                />
              </div>
              <p className="text-[11px] text-[#78716C] mt-2 leading-relaxed">
                أنجز يوماً واحداً من HSK 1 (500 كلمة · 300 رمز) مع جلسة تركيز.
              </p>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 pb-36 lg:pb-24">
          {children}
        </main>
      </div>

      {/* Collapsible Floating Pomodoro Dock (all study routes except /) */}
      <Suspense fallback={null}>
        <FloatingPomodoroBar />
      </Suspense>

      {/* Mobile Bottom Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FFFFFF]/95 backdrop-blur-md border-t border-[#E7E0D5] px-1 py-1.5"
        aria-label="التنقل السفلي"
      >
        <Suspense fallback={null}>
          <MobileBottomNav />
        </Suspense>
      </nav>
    </div>
  );
}
