'use client';

import React, { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  Cloud,
  CloudOff,
  CloudUpload,
  Database,
  Download,
  LogOut,
  Mail,
  Printer,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useLearning } from '@/lib/store';
import { downloadProgressCsv, printProgressReport } from '@/lib/export-report';
import { BrandLogo } from '@/components/BrandLogo';

function AuthCallbackNotice() {
  const searchParams = useSearchParams();
  const connected = searchParams.get('connected');
  const authError = searchParams.get('error');

  if (!connected && !authError) return null;

  if (connected === '1') {
    return (
      <div className="paper-card p-4 bg-[#E8F4F0] border-[#1D7A63]/35 text-xs sm:text-sm font-bold text-[#1D7A63] flex items-center gap-2">
        <CheckCircle2 className="h-5 w-5 shrink-0" />
        <span>تم تسجيل الدخول بنجاح وتفعيل المزامنة السحابية لحسابك عبر داو سينو (DaoSino)!</span>
      </div>
    );
  }

  return (
    <div className="paper-card p-4 bg-[#FBECE9] border-[#C83E2B]/35 text-xs sm:text-sm font-semibold text-[#C83E2B]">
      تعذّر إتمام تسجيل الدخول الخارجي: {authError === 'missing_code' ? 'رمز التحقق غير موجود.' : authError}
    </div>
  );
}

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
    pushLocalProgressToCloud,
  } = useLearning();

  const [mode, setMode] = useState<'login' | 'signup' | 'magic'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleGoogleSignIn = async () => {
    const supabase = createClient();
    if (!supabase) return;
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const { error: err } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (err) throw err;
    } catch (err) {
      setError(
        err instanceof Error
          ? `تعذّر فتح دخول Google: ${err.message}. تأكد من تفعيل مزوّد Google وإضافة رابط /auth/callback في لوحة Supabase.`
          : 'حدث خطأ أثناء فتح تسجيل الدخول عبر Google.'
      );
      setBusy(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) return;
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      if (mode === 'magic') {
        const { error: err } = await supabase.auth.signInWithOtp({
          email,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (err) throw err;
        setMessage('تم إرسال رابط الدخول السريع إلى بريدك الإلكتروني! افتحه لإتمام المزامنة.');
      } else if (mode === 'signup') {
        const { error: err } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: displayName || email.split('@')[0], native_lang: 'ar' },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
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

  const handlePushLocal = async () => {
    setBusy(true);
    setError(null);
    setMessage(null);
    const ok = await pushLocalProgressToCloud();
    if (ok) {
      setMessage('تم رفع ساعات مذاكرتك وملاحظاتك اليومية وبطاقات SRS إلى السحابة بنجاح!');
    } else {
      setError('حدث خطأ أثناء رفع البيانات للسحابة. حاول مجدداً بعد لحظة.');
    }
    setBusy(false);
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setMessage('تم تسجيل الخروج. تم حفظ تقدمك محلياً على هذا الجهاز.');
  };

  const totalStudyHours = hydrated
    ? (data.studySessions.reduce((sum, s) => sum + s.durationMinutes, 0) / 60).toFixed(1)
    : '0.0';

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <Suspense fallback={null}>
        <AuthCallbackNotice />
      </Suspense>

      <div className="paper-card p-6 bg-white flex flex-col sm:flex-row items-center gap-5">
        <BrandLogo variant="badge" size={140} className="shrink-0" />
        <div className="text-center sm:text-right space-y-1.5">
          <p className="text-xs font-semibold text-[#1D7A63]">منصة داو سينو (DaoSino) · Supabase Auth + PostgreSQL RLS</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1917]">الحساب والمزامنة السحابية</h1>
          <p className="text-sm text-[#57534E] leading-relaxed">
            سجّل دخولك عبر Google أو البريد الإلكتروني لمزامنة ساعات المذاكرة والملاحظات اليومية وتقدم الدروس وبطاقات SRS بين الهاتف والكمبيوتر دون ضياع أي بيانات.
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
              ? `حالة المزامنة: ${syncStatus === 'synced' ? 'متزامن بالكامل ✓' : syncStatus === 'syncing' ? 'جارٍ التحديث...' : syncStatus === 'error' ? 'تعذّرت آخر مزامنة' : 'محلي (اضغط للتسجيل)'}`
              : 'بياناتك وساعات مذاكرتك وملاحظاتك محفوظة محلياً بأمان على هذا الجهاز.'}
          </p>
        </div>
      </div>

      {/* Local Profile Preferences & Live Counters */}
      <div className="paper-card p-6 bg-white space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[#1C1917]">إعدادات المتعلم والهدف اليومي</h2>
          {user && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => refreshCloudData()}
                className="px-3 py-1.5 rounded-xl bg-[#E8F4F0] text-[#1D7A63] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>مزامنة من السحابة</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handlePushLocal}
                className="px-3 py-1.5 rounded-xl bg-[#FBECE9] text-[#C83E2B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <CloudUpload className="h-3.5 w-3.5" />
                <span>رفع بياناتي المحلية</span>
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="profile-name" className="text-xs font-semibold text-[#57534E]">الاسم المعروض</label>
            <input
              id="profile-name"
              type="text"
              value={hydrated ? data.profile.displayName : 'متعلم داو سينو'}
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

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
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
            <p className="text-xl font-bold text-[#C83E2B]" suppressHydrationWarning>
              {totalStudyHours}
            </p>
            <p className="text-[11px] text-[#78716C]">ساعات مذاكرة</p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-center">
            <p className="text-xl font-bold text-[#D9822B]" suppressHydrationWarning>
              {hydrated ? data.dailyNotes.length : 0}
            </p>
            <p className="text-[11px] text-[#78716C]">ملاحظات يومية</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E7E0D5]">
          <button
            type="button"
            onClick={() => downloadProgressCsv(data)}
            className="px-3.5 py-2 rounded-xl bg-[#E8F4F0] border border-[#1D7A63]/30 text-xs font-bold text-[#1D7A63] inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#1D7A63] hover:text-white transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            <span>تصدير CSV</span>
          </button>
          <button
            type="button"
            onClick={() => printProgressReport(data)}
            className="px-3.5 py-2 rounded-xl bg-[#FBF2E6] border border-[#D9822B]/30 text-xs font-bold text-[#B45309] inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#D9822B] hover:text-white transition-colors"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>تقرير للطباعة / PDF</span>
          </button>
        </div>
      </div>

      {/* Supabase Google OAuth + Email/Password + Magic Link */}
      {supabaseReady && !user && (
        <div className="paper-card p-6 bg-white space-y-5">
          {/* Google OAuth Button */}
          <div className="space-y-2">
            <button
              type="button"
              disabled={busy}
              onClick={handleGoogleSignIn}
              className="w-full py-3 px-4 rounded-xl bg-[#FAF7F2] border border-[#D6CBB9] hover:border-[#C83E2B] text-[#1C1917] font-bold text-sm inline-flex items-center justify-center gap-3 transition-colors cursor-pointer disabled:opacity-60"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.94-2.91l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.27v3.1A12 12 0 0 0 12 24z" />
                <path fill="#FBBC05" d="M5.28 14.28A7.22 7.22 0 0 1 4.9 12c0-.79.14-1.56.38-2.28v-3.1H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.38l4.01-3.1z" />
                <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.62l4.01 3.1C6.23 6.86 8.88 4.75 12 4.75z" />
              </svg>
              <span>المتابعة عبر حساب Google</span>
            </button>
            <p className="text-[11px] text-[#78716C] text-center leading-relaxed">
              أو سجّل الدخول مباشرةً عبر البريد الإلكتروني أو رابط الدخول السريع بالأسفل.
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#78716C]">
            <span className="h-px flex-1 bg-[#E7E0D5]" />
            <span>أو عبر البريد الإلكتروني</span>
            <span className="h-px flex-1 bg-[#E7E0D5]" />
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div className="inline-flex flex-wrap p-1 rounded-xl bg-[#F3EDE3] border border-[#E7E0D5]">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer ${mode === 'login' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'}`}
              >
                تسجيل الدخول
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer ${mode === 'signup' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'}`}
              >
                إنشاء حساب
              </button>
              <button
                type="button"
                onClick={() => setMode('magic')}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1 cursor-pointer ${mode === 'magic' ? 'bg-white text-[#1D7A63] shadow-sm' : 'text-[#57534E]'}`}
              >
                <Mail className="h-3.5 w-3.5" />
                <span>رابط دخول سريع</span>
              </button>
            </div>

            {mode === 'signup' && (
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="الاسم"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-sm focus:outline-none focus:border-[#C83E2B]"
              />
            )}
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="البريد الإلكتروني"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-sm focus:outline-none focus:border-[#C83E2B]"
            />
            {mode !== 'magic' && (
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="كلمة المرور"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-sm focus:outline-none focus:border-[#C83E2B]"
              />
            )}

            {error && <p className="text-xs font-semibold text-[#C83E2B]">{error}</p>}
            {message && <p className="text-xs font-semibold text-[#1D7A63]">{message}</p>}

            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-xl bg-[#C83E2B] text-white font-bold text-sm hover:bg-[#A63020] cursor-pointer disabled:opacity-60"
            >
              {busy
                ? 'جارٍ التنفيذ...'
                : mode === 'magic'
                ? 'إرسال رابط دخول سريع للبريد'
                : mode === 'login'
                ? 'دخول ومزامنة'
                : 'إنشاء حساب جديد'}
            </button>
          </form>
        </div>
      )}

      {user && (
        <div className="space-y-2">
          {error && <p className="text-xs font-semibold text-[#C83E2B]">{error}</p>}
          {message && <p className="text-xs font-semibold text-[#1D7A63]">{message}</p>}
          <button
            type="button"
            onClick={handleSignOut}
            className="px-5 py-2.5 rounded-xl bg-white border border-[#E7E0D5] text-sm font-semibold text-[#C83E2B] inline-flex items-center gap-2 hover:bg-[#FBECE9] cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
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
            className="px-3 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#E7E0D5] text-xs font-semibold text-[#57534E] hover:text-[#C83E2B] hover:bg-[#FBECE9] hover:border-[#C83E2B]/40 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>إعادة ضبط البيانات المحلية</span>
          </button>
        </div>
      </div>
    </div>
  );
}
