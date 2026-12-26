'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  AudioLines,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  GraduationCap,
  Handshake,
  Layers,
  Lock,
  MapPin,
  PenTool,
  Play,
  Sparkles,
  Sun,
  Users,
  Utensils,
} from 'lucide-react';
import { HSK1_LESSONS, HSK1_UNITS, HSK3_ROADMAP } from '@/data/lessons';
import { HSK1_VOCAB, VOCAB_BY_ID } from '@/data/hsk1-vocab';
import { useLearning } from '@/lib/store';
import { usePlecoPopup } from '@/components/PlecoPopup';
import { ToneText } from '@/components/ToneText';

const UNIT_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Handshake,
  Clock,
  Users,
  Utensils,
  MapPin,
  Sun,
};

export default function LearningPathPage() {
  const { data, hydrated } = useLearning();
  const { openWordById } = usePlecoPopup();
  const [selectedLevel, setSelectedLevel] = useState(1);

  const completedCount = useMemo(() => {
    if (!hydrated) return 0;
    return Object.values(data.lessonProgress).filter((p) => p.completed).length;
  }, [data.lessonProgress, hydrated]);

  const progressPct = Math.round((completedCount / HSK1_LESSONS.length) * 100);

  const nextLesson = useMemo(() => {
    if (!hydrated) return HSK1_LESSONS[0];
    return HSK1_LESSONS.find((l) => !data.lessonProgress[l.id]?.completed) ?? HSK1_LESSONS[0];
  }, [data.lessonProgress, hydrated]);

  const activeRoadmapMeta = HSK3_ROADMAP.find((r) => r.level === selectedLevel) ?? HSK3_ROADMAP[0];

  const studioShortcuts = [
    { href: '/pinyin', title: 'مختبر البينيين والنغمات', desc: 'جدول صوتي وتوجيه نطق عربي', icon: AudioLines, color: '#C83E2B', bg: '#FBECE9' },
    { href: '/characters', title: 'الرموز والكتابة', desc: 'رسم بالحركات وذاكرة بصرية', icon: PenTool, color: '#1D7A63', bg: '#E8F4F0' },
    { href: '/immersion', title: 'الانغماس والمحادثة', desc: 'جمل i+1 وحوارات واقعية', icon: GraduationCap, color: '#1D4ED8', bg: '#DBEAFE' },
    { href: '/flashcards', title: 'البطاقات الذكية', desc: 'تكرار متباعد SRS وألعاب', icon: Layers, color: '#D9822B', bg: '#FBF2E6' },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
      {/* Editorial Hero Header */}
      <section className="paper-card p-6 sm:p-8 bg-white relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1D7A63]">
              <span className="h-2 w-2 rounded-full bg-[#1D7A63]" />
              <span>نظام HSK 3.0 الجديد · المستوى الأول</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1917] leading-snug">
              مسارك الكامل لتعلّم اللغة الصينية بالعربية
            </h1>
            <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
              منهج متدرج يجمع بين الدروس التفاعلية، القواعد المبسطة، مختبر النغمات، الذاكرة البصرية، الكتابة بالحركات، والقاموس الفوري — اضغط على أي رمز صيني في أي مكان داخل التطبيق لفتح بطاقته الفورية.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href={`/learn/${nextLesson.id}`}
                className="inline-flex items-center gap-2.5 px-5 py-3 rounded-xl bg-[#C83E2B] text-white font-semibold text-sm hover:bg-[#A63020] transition-colors seal-shadow"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>
                  {completedCount > 0 ? `تابع: ${nextLesson.titleAr}` : `ابدأ الدرس الأول: ${nextLesson.titleAr}`}
                </span>
              </Link>
              <Link
                href="/exam"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[#1C1917] font-semibold text-sm hover:bg-[#F3EDE3] transition-colors"
              >
                <ClipboardCheck className="h-4 w-4 text-[#1D7A63]" />
                <span>محاكاة اختبار HSK 1</span>
              </Link>
            </div>
          </div>

          {/* Progress Summary Box */}
          <div className="shrink-0 w-full lg:w-64 p-5 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#1C1917]">تقدم HSK 1</span>
              <span className="text-lg font-bold text-[#C83E2B]" suppressHydrationWarning>
                {progressPct}%
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-[#E7E0D5] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#C83E2B] transition-all duration-500"
                style={{ width: `${Math.max(progressPct, completedCount > 0 ? 6 : 0)}%` }}
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-1 text-center">
              <div className="p-2.5 rounded-xl bg-white border border-[#E7E0D5]">
                <p className="text-lg font-bold text-[#1C1917]" suppressHydrationWarning>
                  {completedCount}/{HSK1_LESSONS.length}
                </p>
                <p className="text-[11px] text-[#78716C]">درس مكتمل</p>
              </div>
              <div className="p-2.5 rounded-xl bg-white border border-[#E7E0D5]">
                <p className="text-lg font-bold text-[#1D7A63]">{HSK1_VOCAB.length}</p>
                <p className="text-[11px] text-[#78716C]">كلمة تفاعلية</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Studio Switcher */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {studioShortcuts.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="paper-card paper-card-hover p-4 flex flex-col gap-3 bg-white"
            >
              <div
                className="h-10 w-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: item.bg, color: item.color }}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#1C1917]">{item.title}</h2>
                <p className="text-xs text-[#78716C] mt-0.5 leading-relaxed">{item.desc}</p>
              </div>
            </Link>
          );
        })}
      </section>

      {/* HSK 3.0 Roadmap (Levels 1-9) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#1C1917]">خريطة مستويات HSK 3.0 الجديد</h2>
          <span className="text-xs text-[#78716C]">المعيار الرسمي (المستويات 1 – 9)</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {HSK3_ROADMAP.map((lvl) => {
            const active = selectedLevel === lvl.level;
            return (
              <button
                key={lvl.level}
                type="button"
                onClick={() => setSelectedLevel(lvl.level)}
                className={`px-3 py-3 rounded-2xl border text-right transition-all cursor-pointer ${
                  active
                    ? 'bg-[#1C1917] text-white border-[#1C1917] shadow-sm'
                    : lvl.unlocked
                    ? 'bg-white text-[#1C1917] border-[#E7E0D5] hover:border-[#C83E2B]'
                    : 'bg-[#F3EDE3]/60 text-[#78716C] border-[#E7E0D5]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-bold">{lvl.band}</span>
                  {lvl.unlocked ? (
                    <span className={`h-2 w-2 rounded-full ${active ? 'bg-[#1D7A63]' : 'bg-[#1D7A63]'}`} />
                  ) : (
                    <Lock className="h-3.5 w-3.5 opacity-60" />
                  )}
                </div>
                <p className={`text-[11px] ${active ? 'text-white/80' : 'text-[#78716C]'}`}>
                  {lvl.wordsCount.toLocaleString('en-US')} كلمة · {lvl.charsCount.toLocaleString('en-US')} رمز
                </p>
              </button>
            );
          })}
        </div>

        {!activeRoadmapMeta.unlocked && (
          <div className="px-4 py-3 rounded-xl bg-[#FBF2E6] border border-[#D9822B]/25 flex items-center justify-between gap-3 text-sm">
            <p className="text-[#57534E]">
              <strong className="text-[#1C1917]">{activeRoadmapMeta.band} — {activeRoadmapMeta.titleAr}:</strong>{' '}
              يشمل {activeRoadmapMeta.wordsCount.toLocaleString('en-US')} كلمة و{activeRoadmapMeta.charsCount.toLocaleString('en-US')} رمز صيني ({activeRoadmapMeta.syllablesCount} مقطعاً صوتياً). أتقن HSK 1 أولاً لفتح المراحل المتقدمة!
            </p>
            <button
              type="button"
              onClick={() => setSelectedLevel(1)}
              className="shrink-0 px-3 py-1.5 rounded-lg bg-white border border-[#E7E0D5] text-xs font-semibold text-[#1C1917] hover:bg-[#F3EDE3] cursor-pointer"
            >
              العودة لـ HSK 1
            </button>
          </div>
        )}
      </section>

      {/* Interactive HSK 1 Learning Path (6 Units × 3 Lessons) */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#1C1917]">وحدات المستوى الأول (HSK 1 — 6 وحدات)</h2>
            <p className="text-sm text-[#78716C] mt-0.5">
              18 درساً تفاعلياً تغطي القواعد الأساسية، المحادثة، النغمات، والكتابة بالحركات.
            </p>
          </div>
          <Link
            href="/dictionary"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-[#C83E2B] hover:underline"
          >
            <BookOpen className="h-4 w-4" />
            <span>استعراض كل الكلمات</span>
          </Link>
        </div>

        <div className="space-y-6">
          {HSK1_UNITS.map((unit) => {
            const Icon = UNIT_ICONS[unit.iconName] ?? BookOpen;
            const unitLessons = HSK1_LESSONS.filter((l) => l.unitId === unit.id);
            const unitDone = hydrated
              ? unitLessons.filter((l) => data.lessonProgress[l.id]?.completed).length
              : 0;
            const previewWords = Array.from(
              new Set(unitLessons.flatMap((l) => l.wordIds))
            )
              .slice(0, 6)
              .map((id) => VOCAB_BY_ID[id])
              .filter(Boolean);

            return (
              <div key={unit.id} className="paper-card p-5 sm:p-6 bg-white space-y-5">
                {/* Unit Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E7E0D5] pb-4">
                  <div className="flex items-start gap-3.5">
                    <div
                      className="h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 text-white"
                      style={{ backgroundColor: unit.color }}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-[#78716C]">الوحدة {unit.id}</span>
                        <span dir="ltr" className="font-zh text-xs font-semibold text-[#57534E] bg-[#F3EDE3] px-2 py-0.5 rounded-md">
                          {unit.titleZh}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-[#1C1917] mt-0.5">{unit.titleAr}</h3>
                      <p className="text-xs sm:text-sm text-[#57534E] mt-1">{unit.descriptionAr}</p>
                    </div>
                  </div>

                  <div className="shrink-0 flex flex-row sm:flex-col items-center sm:items-end justify-between gap-1">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E]">
                      {unit.grammarTag}
                    </span>
                    <span className="text-xs font-bold text-[#1D7A63]" suppressHydrationWarning>
                      مكتمل {unitDone} من {unitLessons.length}
                    </span>
                  </div>
                </div>

                {/* Lesson Nodes */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {unitLessons.map((lesson) => {
                    const progress = hydrated ? data.lessonProgress[lesson.id] : undefined;
                    const done = Boolean(progress?.completed);
                    return (
                      <Link
                        key={lesson.id}
                        href={`/learn/${lesson.id}`}
                        className={`group rounded-2xl p-4 border transition-all flex flex-col justify-between gap-4 ${
                          done
                            ? 'bg-[#E8F4F0]/60 border-[#1D7A63]/30 hover:border-[#1D7A63]'
                            : 'bg-[#FAF7F2] border-[#E7E0D5] hover:bg-white hover:border-[#C83E2B]'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-[#78716C]">
                              الدرس {lesson.order}
                            </span>
                            {done ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1D7A63]">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>{progress?.bestScore ?? 100}%</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#D9822B]">
                                <Sparkles className="h-3 w-3" />
                                <span>+{lesson.xpReward} XP</span>
                              </span>
                            )}
                          </div>
                          <div>
                            <p dir="ltr" className="font-zh text-xl font-bold text-[#1C1917] text-right">
                              {lesson.titleZh}
                            </p>
                            <h4 className="text-sm font-bold text-[#1C1917] mt-1">{lesson.titleAr}</h4>
                            <p className="text-xs text-[#57534E] mt-1 leading-relaxed">{lesson.subtitleAr}</p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-xs font-semibold pt-2 border-t border-[#E7E0D5]/70">
                          <span className="text-[#78716C]">{lesson.wordIds.length} كلمات · {lesson.exercises.length} تمارين</span>
                          <span className={`inline-flex items-center gap-1 transition-transform group-hover:-translate-x-0.5 ${done ? 'text-[#1D7A63]' : 'text-[#C83E2B]'}`}>
                            <span>{done ? 'مراجعة' : 'ابدأ'}</span>
                            <ArrowLeft className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>

                {/* Clickable Pleco Word Chips */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs font-semibold text-[#78716C] ml-1">مفردات الوحدة:</span>
                  {previewWords.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => openWordById(w.id)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E7E0D5] hover:border-[#C83E2B] hover:bg-white transition-colors text-xs cursor-pointer"
                    >
                      <ToneText text={w.hanzi} tones={w.tones} className="text-sm font-semibold" />
                      <span className="text-[#57534E]">{w.arabic}</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
