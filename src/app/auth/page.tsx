'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  CloudOff,
  Database,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useLearning } from '@/lib/store';
import { BrandLogo } from '@/components/BrandLogo';

export default function AuthPage() {
  const {
    data,
    hydrated,
    user,
    supabaseReady,
    syncStatus,
    updateProfileName,
    updateDailyGoal,
    resetLocalProgress,
    refreshCloudData,
  } = useLearning();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) return;
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      if (mode === 'signup') {
        const { error: err } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { display_name: displayName || email.split('@')[0], native_lang: 'ar' } },
        });
        if (err) throw err;
        setMessage('تم إنشاء الحساب! تحقّق من بريدك الإلكتروني لتأكيد التسجيل.');
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
        setMessage('تم تسجيل الدخول وتفعيل المزامنة السحابية بنجاح!');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء تسجيل الدخول.');
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setMessage('تم تسجيل الخروج. تم حفظ تقدمك محلياً.');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div className="paper-card p-6 bg-white flex flex-col sm:flex-row items-center gap-5">
        <BrandLogo variant="badge" size={136} className="shrink-0" />
        <div className="text-center sm:text-right space-y-1.5">
          <p className="text-xs font-semibold text-[#1D7A63]">منصة داومينغ (DaoMing · 道明) · Supabase Auth + PostgreSQL RLS</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1917]">الحساب والمزامنة السحابية</h1>
          <p className="text-sm text-[#57534E] leading-relaxed">
            يُحفظ تقدمك تلقائياً على جهازك في وضع الضيف، ويُزامن سحابياً عبر Supabase فور تسجيل الدخول.
          </p>
        </div>
      </div>

      {/* Sync Status Banner */}
      <div className={`paper-card p-5 flex items-start gap-3.5 ${supabaseReady ? 'bg-[#E8F4F0]/60 border-[#1D7A63]/30' : 'bg-[#FBF2E6]/70 border-[#D9822B]/30'}`}>
        {supabaseReady ? (
          <Cloud className="h-6 w-6 text-[#1D7A63] shrink-0 mt-0.5" />
        ) : (
          <CloudOff className="h-6 w-6 text-[#B45309] shrink-0 mt-0.5" />
        )}
        <div className="space-y-1 text-sm">
          <p className="font-bold text-[#1C1917]">
            {user
              ? `متصل بحسابك (${user.email})`
              : supabaseReady
              ? 'الاتصال بـ Supabase جاهز — سجّل دخولك لمزامنة تقدمك'
              : 'وضع الضيف المحلي مفعّل الآن'}
          </p>
          <p className="text-xs text-[#57534E] leading-relaxed">
            {supabaseReady
              ? `حالة المزامنة: ${syncStatus === 'synced' ? 'متزامن' : syncStatus === 'syncing' ? 'جارٍ التحديث...' : 'محلي'}`
              : 'مخطط قاعدة البيانات وسياسات RLS جاهزة في ملف supabase/migrations/20261226000001_initial_schema.sql. بمجرد إضافة NEXT_PUBLIC_SUPABASE_URL و NEXT_PUBLIC_SUPABASE_ANON_KEY ستعمل المزامنة السحابية تلقائياً.'}
          </p>
        </div>
      </div>

      {/* Local Profile Preferences */}
      <div className="paper-card p-6 bg-white space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#1C1917]">إعدادات المتعلم والهدف اليومي</h2>
          {user && (
            <button
              type="button"
              onClick={() => refreshCloudData()}
              className="px-3 py-1.5 rounded-xl bg-[#E8F4F0] text-[#1D7A63] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>مزامنة الآن</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="profile-name" className="text-xs font-semibold text-[#57534E]">الاسم المعروض</label>
            <input
              id="profile-name"
              type="text"
              value={hydrated ? data.profile.displayName : 'متعلم داومينغ'}
              onChange={(e) => updateProfileName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-sm focus:outline-none focus:border-[#C83E2B]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="daily-goal" className="text-xs font-semibold text-[#57534E]">الهدف اليومي (نقاط XP)</label>
            <select
              id="daily-goal"
              value={hydrated ? data.profile.dailyGoalXp : 50}
              onChange={(e) => updateDailyGoal(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-sm focus:outline-none focus:border-[#C83E2B]"
            >
              <option value={25}>25 XP — هادئ (5 دقائق/يوم)</option>
              <option value={50}>50 XP — منتظم (15 دقيقة/يوم)</option>
              <option value={100}>100 XP — مكثف (30 دقيقة/يوم)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 pt-1">
          <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-center">
            <p className="text-xl font-bold text-[#1C1917]" suppressHydrationWarning>{hydrated ? data.profile.totalXp : 0}</p>
            <p className="text-[11px] text-[#78716C]">إجمالي XP</p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-center">
            <p className="text-xl font-bold text-[#1D7A63]" suppressHydrationWarning>
              {hydrated ? Object.values(data.lessonProgress).filter((l) => l.completed).length : 0}
            </p>
            <p className="text-[11px] text-[#78716C]">دروس مكتملة</p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-center">
            <p className="text-xl font-bold text-[#D9822B]" suppressHydrationWarning>
              {hydrated ? Object.keys(data.characterMastery).length : 0}
            </p>
            <p className="text-[11px] text-[#78716C]">رموز متدرب عليها</p>
          </div>
        </div>
      </div>

      {/* Supabase Sign In / Sign Up Form */}
      {supabaseReady && !user && (
        <form onSubmit={handleAuthSubmit} className="paper-card p-6 bg-white space-y-4">
          <div className="inline-flex p-1 rounded-xl bg-[#F3EDE3] border border-[#E7E0D5]">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold cursor-pointer ${mode === 'login' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'}`}
            >
              تسجيل الدخول
            </button>
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold cursor-pointer ${mode === 'signup' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'}`}
            >
              إنشاء حساب
            </button>
          </div>

          {mode === 'signup' && (
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="الاسم"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-sm"
            />
          )}
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="البريد الإلكتروني"
            className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-sm"
          />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="كلمة المرور"
            className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-sm"
          />

          {error && <p className="text-xs font-semibold text-[#C83E2B]">{error}</p>}
          {message && <p className="text-xs font-semibold text-[#1D7A63]">{message}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-xl bg-[#C83E2B] text-white font-bold text-sm hover:bg-[#A63020] cursor-pointer"
          >
            {busy ? 'جارٍ التنفيذ...' : mode === 'login' ? 'دخول ومزامنة' : 'إنشاء حساب جديد'}
          </button>
        </form>
      )}

      {user && (
        <button
          type="button"
          onClick={handleSignOut}
          className="px-5 py-2.5 rounded-xl bg-white border border-[#E7E0D5] text-sm font-semibold text-[#C83E2B] inline-flex items-center gap-2 hover:bg-[#FBECE9] cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>تسجيل الخروج</span>
        </button>
      )}

      {/* Database Schema Overview */}
      <div className="paper-card p-6 bg-white space-y-3">
        <h2 className="text-base font-bold text-[#1C1917] inline-flex items-center gap-2">
          <Database className="h-4 w-4 text-[#1D7A63]" />
          <span>جداول قاعدة البيانات المؤمّنة بـ RLS</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          {[
            { name: 'profiles', desc: 'بيانات المتعلم، XP، سلسلة الأيام، والهدف اليومي والساعات' },
            { name: 'lesson_progress', desc: 'الدروس المكتملة وأعلى نتيجة لكل درس' },
            { name: 'srs_cards', desc: 'بطاقات SM-2 ومواعيد المراجعة القادمة' },
            { name: 'custom_decks', desc: 'مجموعات البطاقات المخصصة للمستخدم' },
            { name: 'character_mastery', desc: 'إحصائيات الرسم والحركات لكل رمز' },
            { name: 'exam_attempts', desc: 'نتائج اختبارات HSK 3.0 التجريبية' },
            { name: 'study_sessions', desc: 'ساعات المذاكرة الفعلية وجلسات بومودورو ومؤشر التشتت' },
            { name: 'daily_notes', desc: 'ملاحظات الإنجازات اليومية في التقويم' },
            { name: 'speaking_scores', desc: 'تقييمات النطق والتحدث (صوت / فيديو)' },
          ].map((tbl) => (
            <div key={tbl.name} className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 text-[#1D7A63] shrink-0 mt-0.5" />
              <div>
                <code dir="ltr" className="font-bold text-[#1C1917]">{tbl.name}</code>
                <p className="text-[#57534E] mt-0.5">{tbl.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#E7E0D5]">
          <span className="inline-flex items-center gap-1.5 text-xs text-[#1D7A63] font-semibold">
            <CheckCircle2 className="h-4 w-4" />
            <span>جميع الجداول محمية بسياسات auth.uid()</span>
          </span>
          <button
            type="button"
            onClick={resetLocalProgress}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#78716C] hover:text-[#C83E2B] hover:bg-[#FBECE9] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>إعادة ضبط البيانات المحلية</span>
          </button>
        </div>
      </div>
    </div>
  );
}
