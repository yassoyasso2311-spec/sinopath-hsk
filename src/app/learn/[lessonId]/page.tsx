'use client';

import React, { Suspense, use, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  MessageSquare,
  MessagesSquare,
  Mic,
  PenTool,
  Turtle,
  Volume2,
} from 'lucide-react';
import {
  ALL_LESSONS,
  ALL_LESSON_BY_ID,
  ALL_VOCAB_BY_ID,
} from '@/data/catalog';
import { CHARACTER_BY_CHAR } from '@/data/characters';
import { speakChinese } from '@/lib/audio';
import { useLearning } from '@/lib/store';
import { useFocus } from '@/lib/focus';
import { usePlecoPopup } from '@/components/PlecoPopup';
import { ToneText } from '@/components/ToneText';
import { HanziStrokePad } from '@/components/HanziStrokePad';
import { SpeakingStudio } from '@/components/SpeakingStudio';
import { GrammarStageStudio } from '@/components/GrammarStageStudio';
import { DialogueStageStudio } from '@/components/DialogueStageStudio';
import { ComprehensiveReviewAndExam } from '@/components/ComprehensiveReviewAndExam';
import type { LessonStageKey } from '@/types/learning';

const STAGES: {
  key: LessonStageKey;
  num: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: 'words', num: '١', label: 'الكلمات', icon: Bookmark },
  { key: 'sentences', num: '٢', label: 'الجمل', icon: MessageSquare },
  { key: 'grammar', num: '٣', label: 'القواعد', icon: BookOpen },
  { key: 'writing', num: '٤', label: 'الكتابة', icon: PenTool },
  { key: 'speaking', num: '٥', label: 'التحدث', icon: Mic },
  { key: 'dialogue', num: '٦', label: 'الحوار', icon: MessagesSquare },
  { key: 'exam', num: '٧', label: 'المراجعة والامتحان', icon: ClipboardCheck },
];

function LessonPlayerInner({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = use(params);
  const lesson = ALL_LESSON_BY_ID[lessonId];
  const { data, hydrated, markLessonStageComplete, toggleSavedWord } = useLearning();
  const { bindLessonContext } = useFocus();
  const { openWordById } = usePlecoPopup();

  useEffect(() => {
    if (!lesson) return;
    const hskLevel = lesson.hskLevel ?? 1;
    const day = lesson.dayNumber ?? lesson.order;
    queueMicrotask(() => {
      bindLessonContext(
        {
          label: `HSK ${hskLevel} · اليوم ${day}: ${lesson.titleAr}`,
          hskLevel,
          lessonId: lesson.id,
        },
        true
      );
    });
  }, [lesson, bindLessonContext]);

  const [activeStage, setActiveStage] = useState<LessonStageKey>('words');
  const [showPinyin, setShowPinyin] = useState(true);
  const [showArabic, setShowArabic] = useState(true);
  const [selectedChar, setSelectedChar] = useState<string>('');

  const lessonWords = useMemo(
    () => (lesson ? lesson.wordIds.map((id) => ALL_VOCAB_BY_ID[id]).filter(Boolean) : []),
    [lesson]
  );

  const uniqueChars = useMemo(() => {
    const set = new Set<string>();
    lessonWords.forEach((w) => {
      for (const ch of Array.from(w.hanzi)) {
        if (/[\u4e00-\u9fff]/.test(ch)) set.add(ch);
      }
    });
    return Array.from(set).slice(0, 20);
  }, [lessonWords]);

  const activeChar =
    selectedChar && uniqueChars.includes(selectedChar)
      ? selectedChar
      : uniqueChars[0] ?? '好';

  const nextLesson = useMemo(() => {
    if (!lesson) return null;
    const idx = ALL_LESSONS.findIndex((l) => l.id === lesson.id);
    if (idx < 0 || idx >= ALL_LESSONS.length - 1) return null;
    const candidate = ALL_LESSONS[idx + 1];
    return candidate.hskLevel === lesson.hskLevel ? candidate : null;
  }, [lesson]);

  const speakingPhrases = useMemo(() => {
    if (!lesson) return [];
    const list: { hanzi: string; pinyin: string; arabic: string }[] = [];
    const seen = new Set<string>();
    lesson.grammarNote.examples.forEach((ex) => {
      if (!seen.has(ex.hanzi)) {
        seen.add(ex.hanzi);
        list.push(ex);
      }
    });
    lesson.dialogue?.lines.forEach((line) => {
      if (list.length < 6 && !seen.has(line.hanzi)) {
        seen.add(line.hanzi);
        list.push({ hanzi: line.hanzi, pinyin: line.pinyin, arabic: line.arabic });
      }
    });
    lessonWords.forEach((w) => {
      if (list.length < 6 && !seen.has(w.example.hanzi)) {
        seen.add(w.example.hanzi);
        list.push(w.example);
      }
    });
    return list;
  }, [lesson, lessonWords]);

  if (!lesson) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#1C1917]">الدرس غير موجود</h1>
        <p className="text-sm text-[#57534E]">عد إلى خطة المستوى واختر أحد الأيام.</p>
        <Link
          href="/hsk1"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C83E2B] text-white text-sm font-semibold"
        >
          <ArrowRight className="h-4 w-4" />
          <span>العودة لخطة HSK 1</span>
        </Link>
      </div>
    );
  }

  const backHref = lesson.hskLevel === 2 ? '/hsk2' : '/hsk1';
  const completedStages = hydrated ? (data.lessonStages[lesson.id] ?? []) : [];
  const lessonDone = hydrated && Boolean(data.lessonProgress[lesson.id]?.completed);

  const goToStage = (stage: LessonStageKey, completeCurrent?: LessonStageKey) => {
    if (completeCurrent) {
      markLessonStageComplete(lesson.id, completeCurrent);
    }
    setActiveStage(stage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const charMeta = CHARACTER_BY_CHAR[activeChar];

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href={backHref}
            className="h-10 w-10 rounded-xl bg-white border border-[#E7E0D5] flex items-center justify-center text-[#57534E] hover:bg-[#F3EDE3] transition-colors shrink-0"
            aria-label="العودة لقائمة الأيام"
          >
            <ArrowRight className="h-5 w-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#C83E2B]">
              <span>HSK {lesson.hskLevel ?? 1}</span>
              <span>·</span>
              <span>اليوم {lesson.dayNumber ?? lesson.order}</span>
              <span>·</span>
              <span className="text-[#78716C]">~{lesson.estimatedMinutes ?? 40} دقيقة</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#1C1917] flex items-center gap-2 flex-wrap">
              <span>{lesson.titleAr}</span>
              <span dir="ltr" className="font-zh text-lg text-[#57534E] font-semibold">
                {lesson.titleZh}
              </span>
            </h1>
          </div>
        </div>

        <span className="px-3 py-1 rounded-full bg-[#E8F4F0] text-[#1D7A63] text-xs font-bold" suppressHydrationWarning>
          {lessonDone ? '✓ يوم مكتمل' : `المراحل: ${completedStages.length}/7`}
        </span>
      </div>

      {/* 7-Stage Interactive Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {STAGES.map((st) => {
          const Icon = st.icon;
          const isCurrent = activeStage === st.key;
          const isDone = lessonDone || completedStages.includes(st.key);
          return (
            <button
              key={st.key}
              type="button"
              onClick={() => goToStage(st.key)}
              className={`p-2.5 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1 ${
                isCurrent
                  ? 'bg-[#C83E2B] text-white border-[#C83E2B] shadow-sm'
                  : isDone
                  ? 'bg-[#E8F4F0]/80 text-[#1D7A63] border-[#1D7A63]/30'
                  : 'bg-white text-[#57534E] border-[#E7E0D5] hover:border-[#C83E2B]'
              }`}
            >
              <div className="flex items-center gap-1">
                {isDone && !isCurrent ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <Icon className="h-3.5 w-3.5" />
                )}
                <span className="text-[10px] font-bold">{st.num}</span>
              </div>
              <span className="text-[11px] font-bold leading-tight">{st.label}</span>
            </button>
          );
        })}
      </div>

      {/* STAGE 1: الكلمات */}
      {activeStage === 'words' && (
        <section className="paper-card p-5 sm:p-6 bg-white space-y-5">
          <div className="border-b border-[#E7E0D5] pb-4">
            <h2 className="text-lg font-bold text-[#1C1917]">١. كلمات الدرس ({lessonWords.length} كلمة)</h2>
            <p className="text-xs text-[#57534E] mt-1">
              استمع للنطق الصيني الأصلي (طبيعي أو بطيء)، واحفظ الكلمات الأساسية قبل الانتقال إلى الجمل.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {lessonWords.map((w) => {
              const saved = data.savedWords.includes(w.id);
              return (
                <div
                  key={w.id}
                  className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] hover:border-[#C83E2B] transition-colors space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => openWordById(w.id)}
                      className="text-right cursor-pointer"
                    >
                      <ToneText text={w.hanzi} tones={w.tones} className="text-3xl font-bold" />
                      <p dir="ltr" className="text-xs font-bold text-[#78716C] text-right mt-1">{w.pinyin}</p>
                    </button>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => speakChinese(w.hanzi, { fallbackTones: w.tones })}
                        className="h-9 w-9 rounded-xl bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center hover:bg-[#C83E2B] hover:text-white cursor-pointer"
                        title="نطق أصلي طبيعي"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => speakChinese(w.hanzi, { slow: true, fallbackTones: w.tones })}
                        className="h-9 w-9 rounded-xl bg-white border border-[#E7E0D5] text-[#57534E] flex items-center justify-center hover:bg-[#F3EDE3] cursor-pointer"
                        title="نطق أصلي بطيء"
                      >
                        <Turtle className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSavedWord(w.id)}
                        className={`h-9 w-9 rounded-xl flex items-center justify-center border cursor-pointer ${
                          saved
                            ? 'bg-[#E8F4F0] text-[#1D7A63] border-[#1D7A63]/30'
                            : 'bg-white text-[#78716C] border-[#E7E0D5]'
                        }`}
                        title="حفظ للمراجعة SRS"
                      >
                        {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#E7E0D5]/70">
                    <span className="text-sm font-bold text-[#1C1917]">{w.arabic}</span>
                    {w.measureWord && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#FBF2E6] text-[#B45309]">
                        أداة عد: <span className="font-zh">{w.measureWord.hanzi}</span>
                      </span>
                    )}
                  </div>
                  {w.radicalNote && (
                    <p className="text-[11px] text-[#1D7A63]">{w.radicalNote}</p>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => goToStage('sentences', 'words')}
            className="w-full py-3.5 px-6 rounded-xl bg-[#C83E2B] text-white font-bold text-sm hover:bg-[#A63020] inline-flex items-center justify-center gap-2 cursor-pointer seal-shadow"
          >
            <span>حفظت الكلمات — التالي: الجمل بنطق أصلي</span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </section>
      )}

      {/* STAGE 2: الجمل */}
      {activeStage === 'sentences' && (
        <section className="paper-card p-5 sm:p-6 bg-white space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E0D5] pb-4">
            <div>
              <h2 className="text-lg font-bold text-[#1C1917]">٢. الكلمات داخل جمل طبيعية</h2>
              <p className="text-xs text-[#57534E] mt-1">
                استمع لكل جملة بنطق متحدث أصلي واختبر نفسك بإخفاء Pinyin والترجمة العربية.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowPinyin((v) => !v)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1 cursor-pointer ${
                  showPinyin ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-[#FAF7F2] text-[#57534E] border-[#E7E0D5]'
                }`}
              >
                {showPinyin ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                <span>Pinyin</span>
              </button>
              <button
                type="button"
                onClick={() => setShowArabic((v) => !v)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1 cursor-pointer ${
                  showArabic ? 'bg-[#1D7A63] text-white border-[#1D7A63]' : 'bg-[#FAF7F2] text-[#57534E] border-[#E7E0D5]'
                }`}
              >
                {showArabic ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                <span>العربية</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {lessonWords.map((w) => (
              <div key={w.id} className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-[#C83E2B]">
                    جملة كلمة: <span className="font-zh">{w.hanzi}</span> ({w.arabic})
                  </span>
                  <p dir="ltr" className="font-zh text-xl sm:text-2xl font-bold text-[#1C1917] text-right">
                    {w.example.hanzi}
                  </p>
                  {showPinyin && (
                    <p dir="ltr" className="text-xs font-semibold text-[#78716C] text-right">
                      {w.example.pinyin}
                    </p>
                  )}
                  {showArabic && <p className="text-sm text-[#57534E] pt-0.5">{w.example.arabic}</p>}
                </div>

                <div className="flex flex-col gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => speakChinese(w.example.hanzi)}
                    className="h-9 w-9 rounded-xl bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center hover:bg-[#C83E2B] hover:text-white cursor-pointer"
                    title="استماع طبيعي"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => speakChinese(w.example.hanzi, { slow: true })}
                    className="h-9 w-9 rounded-xl bg-white border border-[#E7E0D5] text-[#57534E] flex items-center justify-center hover:bg-[#F3EDE3] cursor-pointer"
                    title="استماع بطيء"
                  >
                    <Turtle className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => goToStage('grammar', 'sentences')}
            className="w-full py-3.5 px-6 rounded-xl bg-[#C83E2B] text-white font-bold text-sm hover:bg-[#A63020] inline-flex items-center justify-center gap-2 cursor-pointer seal-shadow"
          >
            <span>التالي: القواعد بالفيديو العربي والتدريبات</span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </section>
      )}

      {/* STAGE 3: القواعد بالفيديو العربي والشرح التفاعلي والتدريبات */}
      {activeStage === 'grammar' && (
        <section className="paper-card p-5 sm:p-6 bg-white space-y-5">
          <div className="border-b border-[#E7E0D5] pb-4">
            <h2 className="text-lg font-bold text-[#1C1917]">٣. القواعد بالفيديو العربي والتدريبات التفاعلية</h2>
            <p className="text-xs text-[#57534E] mt-1">
              افهم القاعدة بعمق عبر الشرح العربي والفيديو المصوّر، وتدرّب على جميع أنماط الأسئلة للتمكّن منها.
            </p>
          </div>

          <GrammarStageStudio
            lesson={lesson}
            onCompleteStage={() => markLessonStageComplete(lesson.id, 'grammar')}
          />

          <button
            type="button"
            onClick={() => goToStage('writing', 'grammar')}
            className="w-full py-3.5 px-6 rounded-xl bg-[#C83E2B] text-white font-bold text-sm hover:bg-[#A63020] inline-flex items-center justify-center gap-2 cursor-pointer seal-shadow"
          >
            <span>التالي: تعلّم كتابة الرموز بالحركات</span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </section>
      )}

      {/* STAGE 4: الكتابة بالحركات */}
      {activeStage === 'writing' && (
        <section className="paper-card p-5 sm:p-6 bg-white space-y-5">
          <div className="border-b border-[#E7E0D5] pb-4">
            <h2 className="text-lg font-bold text-[#1C1917]">٤. تعليم وكتابة رموز الدرس بالحركات ({uniqueChars.length} رمزًا)</h2>
            <p className="text-xs text-[#57534E] mt-1">
              اختر أي رمز من كلمات الدرس لمشاهدة ترتيب الحركات أو التدرب بالرسم المباشر.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {uniqueChars.map((ch) => {
              const meta = CHARACTER_BY_CHAR[ch];
              return (
                <button
                  key={ch}
                  type="button"
                  onClick={() => setSelectedChar(ch)}
                  className={`relative h-12 w-12 rounded-xl border font-zh text-2xl font-bold cursor-pointer transition-all ${
                    activeChar === ch
                      ? 'bg-[#C83E2B] text-white border-[#C83E2B] shadow-sm'
                      : 'bg-[#FAF7F2] text-[#1C1917] border-[#E7E0D5] hover:border-[#C83E2B]'
                  }`}
                >
                  {ch}
                  {meta?.writingRequired && (
                    <span
                      className={`h-2 w-2 rounded-full absolute top-1 left-1 ${
                        activeChar === ch ? 'bg-white' : 'bg-[#1D7A63]'
                      }`}
                      title="مطلوب للكتابة في الاختبار"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center pt-2">
            <div className="md:col-span-6 flex justify-center">
              <HanziStrokePad char={activeChar} size={240} />
            </div>
            <div className="md:col-span-6 p-5 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="font-zh text-4xl font-bold text-[#C83E2B]">{activeChar}</span>
                  {charMeta?.writingRequired && (
                    <span className="px-2.5 py-1 rounded-lg bg-[#E8F4F0] text-[#1D7A63] text-[11px] font-bold">
                      مطلوب للكتابة
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => speakChinese(activeChar, { slow: true })}
                  className="p-2.5 rounded-xl bg-white border border-[#E7E0D5] text-[#C83E2B] cursor-pointer"
                  aria-label="نطق الرمز"
                >
                  <Volume2 className="h-5 w-5" />
                </button>
              </div>
              {charMeta ? (
                <>
                  <p dir="ltr" className="text-sm font-bold text-[#78716C] text-right">
                    {charMeta.pinyin} · {charMeta.strokes} حركات
                  </p>
                  <p className="text-lg font-bold text-[#1C1917]">{charMeta.arabic}</p>
                  <p className="text-xs font-semibold text-[#1D7A63]">
                    الجذر: {charMeta.radicalNameAr} ({charMeta.radical})
                  </p>
                  <p className="text-sm text-[#57534E] leading-relaxed">{charMeta.mnemonicAr}</p>
                </>
              ) : (
                <p className="text-sm text-[#57534E]">
                  تذكّر القواعد الذهبية للكتابة: من الأعلى إلى الأسفل، ومن اليسار إلى اليمين، والأفقي قبل العمودي.
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => goToStage('speaking', 'writing')}
            className="w-full py-3.5 px-6 rounded-xl bg-[#C83E2B] text-white font-bold text-sm hover:bg-[#A63020] inline-flex items-center justify-center gap-2 cursor-pointer seal-shadow"
          >
            <span>التالي: استوديو التحدث (صوت / فيديو)</span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </section>
      )}

      {/* STAGE 5: التحدث */}
      {activeStage === 'speaking' && (
        <section className="paper-card p-5 sm:p-6 bg-white space-y-5">
          <div className="border-b border-[#E7E0D5] pb-4">
            <h2 className="text-lg font-bold text-[#1C1917]">٥. استوديو التحدث والمقارنة الصوتية</h2>
            <p className="text-xs text-[#57534E] mt-1">
              سجّل صوتك أو فيديو للمقارنة مع المتحدث الأصلي، أو جرّب التقييم الآلي المباشر للنطق في تبويب مستقل.
            </p>
          </div>

          <SpeakingStudio
            lessonId={lesson.id}
            phrases={speakingPhrases}
            onCompleteStage={() => markLessonStageComplete(lesson.id, 'speaking')}
          />

          <button
            type="button"
            onClick={() => goToStage('dialogue', 'speaking')}
            className="w-full py-3.5 px-6 rounded-xl bg-[#C83E2B] text-white font-bold text-sm hover:bg-[#A63020] inline-flex items-center justify-center gap-2 cursor-pointer seal-shadow"
          >
            <span>التالي: الحوار التطبيقي (Role-Play)</span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </section>
      )}

      {/* STAGE 6: الحوار التطبيقي */}
      {activeStage === 'dialogue' && (
        <section className="paper-card p-5 sm:p-6 bg-white space-y-5">
          <div className="border-b border-[#E7E0D5] pb-4">
            <h2 className="text-lg font-bold text-[#1C1917]">٦. الحوار التطبيقي اليومي</h2>
            <p className="text-xs text-[#57534E] mt-1">
              استمع للحوار كاملاً ثم فعّل وضع «تمثيل الدور» لترد بصوتك كما لو كنت في موقف حقيقي بالصين.
            </p>
          </div>

          {lesson.dialogue && (
            <DialogueStageStudio
              dialogue={lesson.dialogue}
              onCompleteStage={() => markLessonStageComplete(lesson.id, 'dialogue')}
            />
          )}

          <button
            type="button"
            onClick={() => goToStage('exam', 'dialogue')}
            className="w-full py-3.5 px-6 rounded-xl bg-[#C83E2B] text-white font-bold text-sm hover:bg-[#A63020] inline-flex items-center justify-center gap-2 cursor-pointer seal-shadow"
          >
            <span>التالي: المراجعة الشاملة والامتحان ({lesson.exercises.length} أسئلة)</span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </section>
      )}

      {/* STAGE 7: المراجعة الشاملة والامتحان */}
      {activeStage === 'exam' && (
        <section className="paper-card p-5 sm:p-6 bg-white space-y-5">
          <div className="border-b border-[#E7E0D5] pb-4">
            <h2 className="text-lg font-bold text-[#1C1917]">٧. المراجعة الشاملة والامتحان النهائي للدرس</h2>
            <p className="text-xs text-[#57534E] mt-1">
              راجع الكلمات والجمل والرموز والقواعد، ثم خض الامتحان الشامل واحصل على تقرير تفصيلي لكل سؤال.
            </p>
          </div>

          <ComprehensiveReviewAndExam
            lesson={lesson}
            lessonWords={lessonWords}
            uniqueChars={uniqueChars}
            nextLesson={nextLesson}
          />
        </section>
      )}
    </div>
  );
}

export default function LessonPage({ params }: { params: Promise<{ lessonId: string }> }) {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-[#78716C]">جارٍ تحميل الدرس...</div>}>
      <LessonPlayerInner params={params} />
    </Suspense>
  );
}
