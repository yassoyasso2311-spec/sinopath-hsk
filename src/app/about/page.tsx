import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Code2,
  ExternalLink,
  GitBranch,
  GraduationCap,
  Layers,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { ALAA_CHANNEL_URL } from '@/data/lessons-enrichment';

export const metadata = {
  title: 'عن الموقع ومنهجية العمل — داو سينو DaoSino',
  description:
    'تعرف على قصة منصة داو سينو (DaoSino)، المطوّر، البنية الهندسية الآمنة، المصادر العلمية الرسمية (HSK 3.0 GF0025-2021 وقناة هنذاكر صيني)، وخريطة الطريق للتحديثات القادمة.',
};

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* 1. Hero — Identity & Mission */}
      <section className="paper-card p-6 sm:p-8 bg-white flex flex-col sm:flex-row items-center gap-6">
        <BrandLogo variant="badge" size={146} className="shrink-0" />
        <div className="text-center sm:text-right space-y-2">
          <p className="text-xs font-bold text-[#C83E2B]">الشفافية العلمية والمصداقية أولاً</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1917]">
            عن منصة داو سينو (<span dir="ltr">DaoSino</span>) ومنهجية العمل
          </h1>
          <p className="text-sm text-[#57534E] leading-relaxed">
            <strong>داو سينو</strong> اسم يجمع بين كلمة <strong>Dao (道)</strong> وتعني «الطريق والمنهج الواضح»، وبين <strong>Sino</strong> التي ترمز إلى اللغة والثقافة الصينية. رسالتنا تقديم مسار عربي هادئ ومنظّم ومبني على العلم يأخذ المتعلم من الصفر حتى الطلاقة في نظام <strong>HSK 3.0</strong> العالمي دون تشتت أو إعلانات مزعجة.
          </p>
        </div>
      </section>

      {/* 2. Creator & Engineering Transparency */}
      <section className="paper-card p-6 bg-white space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[#1D7A63]">
          <Code2 className="h-5 w-5" />
          <h2>عن المطوّر والبنية الهندسية للمنصة</h2>
        </div>
        <p className="text-sm text-[#57534E] leading-relaxed">
          صُمّمت وطُوّرت منصة <strong>DaoSino</strong> كمبادرة تعليمية عربية مستقلة تركّز على حل أكبر مشكلتين تواجهان متعلّمي اللغة الصينية العرب: <strong>التشتت بين تطبيقات متفرقة ومحتوى قديم لا يطابق النظام الجديد</strong>، و<strong>غياب بيئة مذاكرة تحافظ على التركيز العميق</strong>.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-1">
            <ShieldCheck className="h-5 w-5 text-[#1D7A63]" />
            <h3 className="text-sm font-bold text-[#1C1917]">الخصوصية والأمان</h3>
            <p className="text-xs text-[#57534E] leading-relaxed">
              تعمل المنصة فوراً في وضع الضيف محلياً على جهازك دون إعلانات أو تتبّع. عند تسجيل الدخول، تُحمى بياناتك بسياسات <strong>Row Level Security</strong> في PostgreSQL.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-1">
            <Layers className="h-5 w-5 text-[#C83E2B]" />
            <h3 className="text-sm font-bold text-[#1C1917]">تقنية حديثة سريعة</h3>
            <p className="text-xs text-[#57534E] leading-relaxed">
              مبنية بـ <span dir="ltr">Next.js App Router</span> و<span dir="ltr">TypeScript</span> و<span dir="ltr">Supabase</span> مع معالجة صوتية وبصرية محلية (<span dir="ltr">Web Audio API</span> وملفات حركات الرموز المحلية).
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-1">
            <Target className="h-5 w-5 text-[#D9822B]" />
            <h3 className="text-sm font-bold text-[#1C1917]">التركيز لا التكديس</h3>
            <p className="text-xs text-[#57534E] leading-relaxed">
              نُقيّم التقدّم بجودة الفهم و<strong>نسبة الوقت الصافي (Focus Depth)</strong> داخل جلسات بومودورو متكيّفة تحميك من فقدان الزخم بدلاً من العقوبات القاسية.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Scientific & Curriculum Sources */}
      <section className="paper-card p-6 bg-white space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[#C83E2B]">
          <BookOpen className="h-5 w-5" />
          <h2>المصادر العلمية والمنهجية المُعتمدة</h2>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#1C1917]">
                ١. المعيار الرسمي العالمي للغة الصينية <span dir="ltr">HSK 3.0 (GF0025-2021)</span>
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-[#E8F4F0] text-[#1D7A63] text-[10px] font-bold">
                مُدقّق آلياً
              </span>
            </div>
            <p className="text-xs text-[#57534E] leading-relaxed">
              يغطي المرجع الرسمي المدمج في المنصة كامل مستويات HSK 1–9 (<strong>11,092</strong> كلمة · <strong>3,000</strong> رمز · <strong>572+</strong> قاعدة رسمية). وفي المستوى الأول نلتزم بدقة بـ <strong>500 كلمة، 300 رمز، و48 قاعدة</strong> موزّعة على 25 يوماً تعليمياً، مع توضيح الفارق بشفافية مقارنةً بدليل الاختبار التطبيقي (<span dir="ltr">CTI 2025/2026</span>).
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#1C1917] inline-flex items-center gap-1.5">
                <PlayCircle className="h-4 w-4 text-[#C83E2B]" />
                <span>٢. الشرح المرئي العربي — قناة هنذاكر صيني (أ. آلاء حسين)</span>
              </h3>
              <a
                href={ALAA_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-[#1D7A63] inline-flex items-center gap-1 hover:underline"
              >
                <span>زيارة القناة</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
            <p className="text-xs text-[#57534E] leading-relaxed">
              دُمجت 45 حلقة موثّقة (مُتحقَّق من توفرها عبر <span dir="ltr">YouTube oEmbed</span>) تشمل سلاسل قواعد HSK 1، ومحادثات HSK 1 و HSK 2، وكورس الصوتيات (Pinyin)، ودروس كتابة الرموز، مع حفظ كامل الحقوق للمعلمة وقناتها عبر مشغّل YouTube الرسمي الخالي من التتبع (<span dir="ltr">youtube-nocookie</span>).
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-1.5">
            <h3 className="text-sm font-bold text-[#1C1917]">
              ٣. بيانات ترتيب الحركات المحلية (<span dir="ltr">Make Me a Hanzi / hanzi-writer-data</span>)
            </h3>
            <p className="text-xs text-[#57534E] leading-relaxed">
              نستضيف <strong>946</strong> ملف SVG/JSON محلياً لحركات الرموز الصينية تغطي <strong>300/300</strong> من رموز HSK 1 و<strong>300/300</strong> من رموز HSK 2، لتقديم دليل كتابة تفاعلي خطوة بخطوة وتقييم دقة الرسم بالماوس أو اللمس بسرعة عالية.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-1.5">
            <h3 className="text-sm font-bold text-[#1C1917] inline-flex items-center gap-1.5">
              <GitBranch className="h-4 w-4 text-[#1D4ED8]" />
              <span>٤. منهجية علم التعلّم المعرفي</span>
            </h3>
            <p className="text-xs text-[#57534E] leading-relaxed">
              تعتمد المنصة على 4 ركائز علمية: التكرار المتباعد الحقيقي (<strong>SM-2 / Anki</strong>)، الدخل المفهوم التدريجي (<strong>i+1</strong>)، <strong>شجرة عائلات الرموز والجذور</strong> لربط الرموز المتشابهة بدلاً من الحفظ الصم المنفصل، ومقارنة الموجة الصوتية للنغمات الأربع.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Public Update Roadmap */}
      <section className="paper-card p-6 bg-white space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[#1D4ED8]">
          <GraduationCap className="h-5 w-5" />
          <h2>خريطة الطريق للتحديثات القادمة</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-[#E8F4F0]/60 border border-[#1D7A63]/30 space-y-2.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1D7A63] text-white text-[10px] font-bold">
              <CheckCircle2 className="h-3 w-3" />
              <span>الإصدار الحالي (مُتاح الآن)</span>
            </span>
            <ul className="text-xs text-[#1C1917] space-y-1.5 leading-relaxed list-disc list-inside">
              <li>كامل HSK 1 (500 كلمة · 300 رمز · 48 قاعدة)</li>
              <li>أساسيات HSK 2 (12 يوماً تفاعلياً)</li>
              <li>فيديوهات أ. آلاء حسين + مختبر الموجات الصوتية</li>
              <li>شجرة عائلات الرموز ودليل الحركات ودقة الرسم</li>
              <li>بومودورو متكيّف + عمق التركيز + الوضع الليلي</li>
              <li>بطاقات Anki SRS ومزامنة Google والبريد</li>
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-[#FBF2E6]/70 border border-[#D9822B]/30 space-y-2.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#D9822B] text-white text-[10px] font-bold">
              <Sparkles className="h-3 w-3" />
              <span>التحديث القادم (المرحلة ٢)</span>
            </span>
            <ul className="text-xs text-[#1C1917] space-y-1.5 leading-relaxed list-disc list-inside">
              <li>إكمال الدروس اليومية لـ 772 كلمة في HSK 2</li>
              <li>إطلاق مسار HSK 3 التفاعلي بالكامل</li>
              <li>تطبيق ويب تقدّمي (PWA) للعمل الكامل دون إنترنت</li>
              <li>تصدير تقارير ساعات المذاكرة وعمق التركيز (PDF/CSV)</li>
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-2.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1C1917] text-white text-[10px] font-bold">
              <span>الرؤية المستقبلية (المرحلة ٣)</span>
            </span>
            <ul className="text-xs text-[#1C1917] space-y-1.5 leading-relaxed list-disc list-inside">
              <li>توسيع الدروس اليومية لمستويات HSK 4 حتى HSK 9</li>
              <li>مكتبة قصص وكتب صوتية متدرجة لكل مستوى</li>
              <li>مختبر محادثة تفاعلي ذكي وتصحيح نطق متقدّم</li>
              <li>تحديات تركيز أسبوعية هادئة للمتعلمين العرب</li>
            </ul>
          </div>
        </div>
      </section>

      {/* CTA */}
      <div className="flex flex-wrap items-center justify-center gap-3 pb-2">
        <Link
          href="/"
          className="px-6 py-3 rounded-xl bg-[#1C1917] text-white text-sm font-bold hover:bg-[#292524] inline-flex items-center gap-2"
        >
          <span>العودة لمساحة التركيز</span>
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <Link
          href="/hsk1"
          className="px-6 py-3 rounded-xl bg-[#C83E2B] text-white text-sm font-bold hover:bg-[#A63020] seal-shadow inline-flex items-center gap-2"
        >
          <span>ابدأ المستوى الأول HSK 1</span>
          <ArrowLeft className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
