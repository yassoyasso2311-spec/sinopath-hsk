'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  AudioLines,
  BookOpen,
  ClipboardCheck,
  Cloud,
  Flame,
  GraduationCap,
  Layers,
  Map,
  PenTool,
  Search,
  Sparkles,
  User,
} from 'lucide-react';
import { useLearning } from '@/lib/store';

const NAV_ITEMS = [
  { href: '/', label: 'مسار التعلم', shortLabel: 'المسار', icon: Map },
  { href: '/pinyin', label: 'مختبر البينيين', shortLabel: 'البينيين', icon: AudioLines },
  { href: '/characters', label: 'الرموز والكتابة', shortLabel: 'الكتابة', icon: PenTool },
  { href: '/immersion', label: 'الانغماس والمحادثة', shortLabel: 'المحادثة', icon: GraduationCap },
  { href: '/flashcards', label: 'البطاقات الذكية', shortLabel: 'البطاقات', icon: Layers },
  { href: '/exam', label: 'اختبار HSK 1', shortLabel: 'الاختبار', icon: ClipboardCheck },
  { href: '/dictionary', label: 'القاموس الفوري', shortLabel: 'القاموس', icon: BookOpen },
];

function checkIsActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/' || pathname.startsWith('/learn');
  return pathname === href || pathname.startsWith(`${href}/`);
}

function DesktopSidebarNav() {
  const pathname = usePathname() ?? '/';
  return (
    <nav className="space-y-1.5" aria-label="التنقل الرئيسي">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = checkIsActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              active
                ? 'bg-[#C83E2B] text-white shadow-sm'
                : 'text-[#57534E] hover:bg-[#F3EDE3] hover:text-[#1C1917]'
            }`}
          >
            <Icon className="h-[18px] w-[18px] shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function DesktopSidebarFallback() {
  return (
    <nav className="space-y-1.5" aria-label="التنقل الرئيسي">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#57534E]"
          >
            <Icon className="h-[18px] w-[18px] shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function MobileBottomNav() {
  const pathname = usePathname() ?? '/';
  return (
    <div className="flex items-center justify-around">
      {NAV_ITEMS.slice(0, 5).map((item) => {
        const Icon = item.icon;
        const active = checkIsActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[10px] font-semibold transition-colors ${
              active ? 'text-[#C83E2B]' : 'text-[#78716C]'
            }`}
          >
            <Icon className="h-5 w-5" />
            <span>{item.shortLabel}</span>
          </Link>
        );
      })}
      <Link
        href="/dictionary"
        className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[10px] font-semibold transition-colors ${
          checkIsActive(pathname, '/dictionary') ? 'text-[#C83E2B]' : 'text-[#78716C]'
        }`}
      >
        <BookOpen className="h-5 w-5" />
        <span>القاموس</span>
      </Link>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { data, hydrated, user, supabaseReady } = useLearning();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 h-16 bg-[#FAF7F2]/92 backdrop-blur-md border-b border-[#E7E0D5]">
        <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3">
          {/* Brand Seal */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="h-9 w-9 rounded-xl bg-[#C83E2B] text-white flex items-center justify-center font-zh text-xl font-bold seal-shadow transition-transform group-hover:scale-105">
              汉
            </div>
            <div className="leading-tight">
              <div className="text-base font-bold text-[#1C1917] flex items-center gap-1.5">
                <span>سينو</span>
                <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-[#E8F4F0] text-[#1D7A63]">
                  HSK 3.0
                </span>
              </div>
              <p className="text-[11px] text-[#78716C] hidden sm:block">تعلّم الصينية بذكاء</p>
            </div>
          </Link>

          {/* Quick Dictionary Search Trigger (Desktop) */}
          <Link
            href="/dictionary"
            className="hidden md:flex items-center gap-2.5 px-4 py-2 rounded-xl bg-white border border-[#E7E0D5] text-sm text-[#78716C] hover:border-[#D6CBB9] hover:text-[#1C1917] transition-colors w-72 lg:w-80"
          >
            <Search className="h-4 w-4 text-[#78716C]" />
            <span>ابحث بالهانزي، Pinyin، أو العربية...</span>
          </Link>

          {/* Gamification Counters + Auth Pill */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <div
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#FBF2E6] border border-[#D9822B]/25 text-xs sm:text-sm font-semibold text-[#B45309]"
              title="سلسلة الأيام المتتالية"
            >
              <Flame className="h-4 w-4 text-[#D9822B]" />
              <span suppressHydrationWarning>{hydrated ? data.profile.currentStreak : 1}</span>
            </div>

            <div
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#E8F4F0] border border-[#1D7A63]/20 text-xs sm:text-sm font-semibold text-[#1D7A63]"
              title="مجموع نقاط الخبرة XP"
            >
              <Sparkles className="h-4 w-4 text-[#1D7A63]" />
              <span suppressHydrationWarning>{hydrated ? data.profile.totalXp : 0}</span>
              <span className="hidden sm:inline text-[11px] font-medium">XP</span>
            </div>

            <Link
              href="/auth"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white border border-[#E7E0D5] text-xs sm:text-sm font-medium text-[#1C1917] hover:bg-[#F3EDE3] transition-colors"
              title="الحساب والمزامنة السحابية"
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
                أنجز درساً واحداً يومياً للحفاظ على سلسلتك وإتقان HSK 1 الجديد.
              </p>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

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
