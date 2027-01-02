'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  Play,
  Sparkles,
  Turtle,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { GrammarDrill, Lesson } from '@/types/learning';
import { HSK1_OFFICIAL_GRAMMAR } from '@/data/hsk1-grammar-official';
import { playErrorBump, playSuccessChime, speakChinese } from '@/lib/audio';
import { useLearning } from '@/lib/store';
import { translateGrammarGroupAr } from '@/lib/syllabus-lesson-builder';

interface GrammarStageStudioProps {
  lesson: Lesson;
  onCompleteStage?: () => void;
}

const DRILL_KIND_LABEL: Record<GrammarDrill['kind'], string> = {
  multiple_choice: 'اختيار من متعدد',
  spot_error: 'اكتشف الخطأ',
  fill_blank: 'أكمل الفراغ',
  transform: 'تصحيح وتحويل',
  order_build: 'ترتيب الجملة',
};

export function GrammarStageStudio({ lesson, onCompleteStage }: GrammarStageStudioProps) {
  const { recordGrammarDrills } = useLearning();

  const [mediaTab, setMediaTab] = useState<'video' | 'slides'>('video');
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);

  // Drill interaction state keyed by drill.id
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [builtTilesByDrill, setBuiltTilesByDrill] = useState<Record<string, string[]>>({});
  const [drillResults, setDrillResults] = useState<Record<string, 'correct' | 'wrong'>>({});

  const officialPoints = useMemo(() => {
    const nos = lesson.grammarNote.officialNos ?? [];
    if (nos.length === 0) return [];
    return HSK1_OFFICIAL_GRAMMAR.filter((g) => nos.includes(g.officialNo));
  }, [lesson.grammarNote.officialNos]);

  const video = lesson.grammarVideo;
  const slides = video?.slides ?? [];
  const currentSlide = slides[slideIdx % Math.max(1, slides.length)];
  const drills = lesson.grammarDrills ?? [];

  const passedCount = useMemo(
    () => Object.values(drillResults).filter((v) => v === 'correct').length,
    [drillResults]
  );

  const checkDrill = (drill: GrammarDrill) => {
    let ok = false;
    if (drill.kind === 'order_build') {
      const built = builtTilesByDrill[drill.id] ?? [];
      ok = built.join('') === (drill.correctOrder ?? []).join('');
    } else {
      ok = selectedOptions[drill.id] === drill.correctOptionId;
    }

    if (ok) {
      playSuccessChime();
    } else {
      playErrorBump();
    }

    setDrillResults((prev) => {
      const next = { ...prev, [drill.id]: ok ? ('correct' as const) : ('wrong' as const) };
      const totalPassed = Object.values(next).filter((v) => v === 'correct').length;
      recordGrammarDrills(lesson.id, totalPassed);
      if (totalPassed >= Math.min(3, drills.length)) {
        onCompleteStage?.();
      }
      return next;
    });
  };

  const resetDrill = (drillId: string) => {
    setSelectedOptions((prev) => {
      const copy = { ...prev };
      delete copy[drillId];
      return copy;
    });
    setBuiltTilesByDrill((prev) => {
      const copy = { ...prev };
      delete copy[drillId];
      return copy;
    });
    setDrillResults((prev) => {
      const copy = { ...prev };
      delete copy[drillId];
      return copy;
    });
  };

  return (
    <div className="space-y-6">
      {/* 1. Core Pattern & Deep Arabic Explanation */}
      <div className="p-5 rounded-2xl bg-[#E8F4F0]/65 border border-[#1D7A63]/25 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#1D7A63]">
            <BookOpen className="h-4 w-4" />
            <span>الشرح العربي التفصيلي للقاعدة</span>
          </div>
          {officialPoints.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {officialPoints.map((pt) => (
                <span
                  key={pt.officialNo}
                  className="px-2 py-0.5 rounded-lg bg-white border border-[#1D7A63]/30 text-[11px] font-bold text-[#1D7A63]"
                >
                  GF0025 #{pt.officialNo}
                </span>
              ))}
            </div>
          )}
        </div>

        <h3 className="text-lg font-bold text-[#1C1917]">{lesson.grammarNote.titleAr}</h3>

        <div
          dir="ltr"
          className="px-4 py-3 rounded-xl bg-white border border-[#1D7A63]/25 text-base font-bold text-[#1C1917] text-center"
        >
          {lesson.grammarNote.pattern}
        </div>

        <p className="text-sm sm:text-base text-[#1C1917]/90 leading-relaxed">
          {lesson.grammarNote.explanationAr}
        </p>

        {/* Common Arabic Learner Mistake Box */}
        {lesson.grammarNote.mistakeWrong && lesson.grammarNote.mistakeRight && (
          <div className="p-4 rounded-xl bg-[#FBF2E6] border border-[#D9822B]/30 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#B45309]">
              <AlertTriangle className="h-4 w-4" />
              <span>أخطاء شائعة يقع فيها المتعلم العربي</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
              <div className="p-2.5 rounded-lg bg-white border border-[#C83E2B]/25">
                <span className="text-[11px] font-bold text-[#C83E2B] block mb-0.5">❌ خطأ شائع</span>
                <span dir="ltr" className="font-zh font-bold text-[#1C1917] block text-right">
                  {lesson.grammarNote.mistakeWrong}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-white border border-[#1D7A63]/30">
                <span className="text-[11px] font-bold text-[#1D7A63] block mb-0.5">✅ الصواب</span>
                <span dir="ltr" className="font-zh font-bold text-[#1C1917] block text-right">
                  {lesson.grammarNote.mistakeRight}
                </span>
              </div>
            </div>
            {lesson.grammarNote.mistakeNoteAr && (
              <p className="text-xs text-[#57534E] leading-relaxed">{lesson.grammarNote.mistakeNoteAr}</p>
            )}
          </div>
        )}

        {/* Audible Examples */}
        <div className="space-y-2 pt-1">
          {lesson.grammarNote.examples.map((ex, i) => (
            <div
              key={`${ex.hanzi}-${i}`}
              className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-white border border-[#E7E0D5]"
            >
              <div>
                <p dir="ltr" className="font-zh text-lg font-bold text-[#1C1917] text-right">{ex.hanzi}</p>
                <p dir="ltr" className="text-xs text-[#78716C] text-right">{ex.pinyin}</p>
                <p className="text-sm text-[#57534E] mt-0.5">{ex.arabic}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => speakChinese(ex.hanzi)}
                  className="h-9 w-9 rounded-xl bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center hover:bg-[#C83E2B] hover:text-white cursor-pointer"
                  aria-label="نطق طبيعي"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => speakChinese(ex.hanzi, { slow: true })}
                  className="h-9 w-9 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E] flex items-center justify-center hover:bg-[#F3EDE3] cursor-pointer"
                  aria-label="نطق بطيء"
                >
                  <Turtle className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Additional Official Grammar Points linked to this lesson */}
      {officialPoints.length > 1 && (
        <div className="space-y-2.5">
          <p className="text-xs font-bold text-[#78716C]">
            قواعد رسمية إضافية ضمن هذا الدرس ({officialPoints.length - 1}):
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {officialPoints.slice(1).map((pt) => (
              <div key={pt.officialNo} className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#E8F4F0] text-[#1D7A63]">
                    قاعدة #{pt.officialNo} · {pt.categoryAr}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-[#1C1917]">{pt.titleAr}</h4>
                <p dir="ltr" className="text-xs font-bold text-[#C83E2B] text-right bg-white px-2.5 py-1.5 rounded-lg border border-[#E7E0D5]">
                  {pt.pattern}
                </p>
                <p className="text-xs text-[#57534E] leading-relaxed">{pt.explanationAr}</p>
                <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
                  <span className="text-[#C83E2B] font-zh">❌ {pt.mistakeWrong}</span>
                  <span className="text-[#1D7A63] font-zh font-bold">✅ {pt.mistakeRight}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Official GF0025-2021 Syllabus Grammar Rules for HSK 3–9 */}
      {lesson.officialSyllabusGrammar && lesson.officialSyllabusGrammar.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#1D7A63]">
              القواعد الرسمية لهذا اليوم (GF0025-2021 · {lesson.officialSyllabusGrammar.length}):
            </p>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#E8F4F0] text-[#1D7A63]">
              المعيار العالمي
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {lesson.officialSyllabusGrammar.map((g, i) => {
              const speakTarget = g.details || g.content || g.category;
              return (
                <div
                  key={`${g.no}-${i}`}
                  className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] flex flex-col justify-between gap-2"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-white border border-[#1D7A63]/30 text-[#1D7A63]">
                        #{g.no} · {translateGrammarGroupAr(g.group, g.category)}
                      </span>
                      {speakTarget && (
                        <button
                          type="button"
                          onClick={() => speakChinese(speakTarget)}
                          className="h-7 w-7 rounded-lg bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center hover:bg-[#C83E2B] hover:text-white cursor-pointer shrink-0"
                          aria-label="نطق الصيغة الرسمية"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    {g.details && (
                      <p dir="ltr" className="font-zh text-sm font-bold text-[#1C1917] text-right bg-white px-3 py-1.5 rounded-lg border border-[#E7E0D5]">
                        {g.details}
                      </p>
                    )}
                    {g.content && (
                      <p dir="ltr" className="font-zh text-xs text-[#57534E] text-right leading-relaxed">
                        {g.content}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Dual Arabic Video Explanation + Offline Interactive Visual Slides */}
      {video && (
        <div className="p-5 rounded-2xl bg-white border border-[#E7E0D5] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#1C1917]">فيديو شرح القاعدة بالعربي + عرض تفاعلي</h3>
              <p className="text-xs text-[#78716C] mt-0.5">
                شاهد مدرسًا عربيًا يشرح القاعدة أو تصفّح الشرائح التفاعلية بدون إنترنت.
              </p>
            </div>
            <div className="inline-flex p-1 rounded-xl bg-[#F3EDE3] border border-[#E7E0D5]">
              <button
                type="button"
                onClick={() => setMediaTab('video')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  mediaTab === 'video' ? 'bg-white text-[#C83E2B] shadow-sm' : 'text-[#57534E]'
                }`}
              >
                <Play className="h-3.5 w-3.5" />
                <span>فيديو عربي</span>
              </button>
              <button
                type="button"
                onClick={() => setMediaTab('slides')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  mediaTab === 'slides' ? 'bg-white text-[#1D7A63] shadow-sm' : 'text-[#57534E]'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>شرح مصوّر ({slides.length})</span>
              </button>
            </div>
          </div>

          {mediaTab === 'video' && (
            <div className="space-y-3">
              {videoLoaded ? (
                <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black border border-[#E7E0D5]">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?rel=0&hl=ar`}
                    title={video.titleAr}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="rounded-2xl bg-gradient-to-br from-[#1C1917] to-[#3A2F2A] text-white p-6 sm:p-8 flex flex-col items-center justify-center text-center gap-4 min-h-[240px]">
                  <button
                    type="button"
                    onClick={() => setVideoLoaded(true)}
                    className="h-16 w-16 rounded-full bg-[#C83E2B] hover:bg-[#A63020] text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105 cursor-pointer"
                    aria-label="تشغيل فيديو الشرح العربي"
                  >
                    <Play className="h-7 w-7 fill-current mr-0.5" />
                  </button>
                  <div className="space-y-1 max-w-lg">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/15 text-[#FDE68A]">
                      دروس منهجية مصورة لأساتذة مصريين متخصصين · {video.durationAr}
                    </span>
                    <h4 className="text-base sm:text-lg font-bold leading-snug pt-1">{video.titleAr}</h4>
                    <p className="text-xs text-white/75">{video.channelAr}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setVideoLoaded(true)}
                    className="px-5 py-2.5 rounded-xl bg-white text-[#1C1917] text-xs font-bold hover:bg-[#FAF7F2] cursor-pointer"
                  >
                    تحميل وتشغيل الفيديو هنا
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#78716C]">
                <span>يعمل عبر youtube-nocookie لخصوصية أعلى وسرعة تحميل ممتازة.</span>
                <div className="flex items-center gap-3">
                  <a
                    href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#C83E2B] font-bold hover:underline"
                  >
                    <span>فتح على YouTube</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {mediaTab === 'slides' && currentSlide && (
            <div className="rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#1D7A63]">
                  شريحة {slideIdx + 1} من {slides.length} · متاحة بدون إنترنت
                </span>
                <div className="flex gap-1">
                  {slides.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSlideIdx(idx)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === slideIdx ? 'w-6 bg-[#C83E2B]' : 'w-2 bg-[#D6CBB9]'
                      }`}
                      aria-label={`شريحة ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>

              <h4 className="text-lg font-bold text-[#1C1917]">{currentSlide.titleAr}</h4>

              {currentSlide.formula && (
                <div
                  dir="ltr"
                  className="p-3.5 rounded-xl bg-white border border-[#C83E2B]/25 font-zh text-base sm:text-lg font-bold text-[#C83E2B] text-center"
                >
                  {currentSlide.formula}
                </div>
              )}

              <p className="text-sm text-[#1C1917]/90 leading-relaxed">{currentSlide.explanationAr}</p>

              {currentSlide.exampleZh && (
                <div className="p-4 rounded-xl bg-white border border-[#E7E0D5] flex items-center justify-between gap-3">
                  <div>
                    <p dir="ltr" className="font-zh text-xl font-bold text-[#1C1917] text-right">
                      {currentSlide.exampleZh}
                    </p>
                    {currentSlide.examplePinyin && (
                      <p dir="ltr" className="text-xs text-[#78716C] text-right mt-0.5">
                        {currentSlide.examplePinyin}
                      </p>
                    )}
                    {currentSlide.exampleAr && (
                      <p className="text-sm text-[#57534E] mt-1">{currentSlide.exampleAr}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => speakChinese(currentSlide.exampleZh!)}
                    className="h-10 w-10 rounded-xl bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center shrink-0 hover:bg-[#C83E2B] hover:text-white cursor-pointer"
                    aria-label="نطق المثال"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  disabled={slideIdx === 0}
                  onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
                  className="px-4 py-2 rounded-xl bg-white border border-[#E7E0D5] text-xs font-bold text-[#57534E] inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronRight className="h-4 w-4" />
                  <span>السابقة</span>
                </button>
                <button
                  type="button"
                  disabled={slideIdx >= slides.length - 1}
                  onClick={() => setSlideIdx((i) => Math.min(slides.length - 1, i + 1))}
                  className="px-4 py-2 rounded-xl bg-[#1D7A63] text-white text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <span>الشريحة التالية</span>
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Interactive Grammar Drills (5–6 varied drills) */}
      {drills.length > 0 && (
        <div className="p-5 rounded-2xl bg-white border border-[#E7E0D5] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E0D5] pb-3.5">
            <div>
              <h3 className="text-base font-bold text-[#1C1917] flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#D9822B]" />
                <span>تدريبات التمكّن من القاعدة ({drills.length} تمارين)</span>
              </h3>
              <p className="text-xs text-[#78716C] mt-0.5">
                أجب عن 3 تمارين على الأقل لتسجيل إتقان مرحلة القواعد تلقائيًا.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#E8F4F0] text-[#1D7A63] text-xs font-bold">
              أُتقِن: {passedCount} / {drills.length}
            </span>
          </div>

          <div className="space-y-4">
            {drills.map((drill, idx) => {
              const result = drillResults[drill.id];
              const chosen = selectedOptions[drill.id];
              const built = builtTilesByDrill[drill.id] ?? [];
              const availTiles = drill.tiles
                ? drill.tiles.filter((tile) => {
                    const used = built.filter((t) => t === tile).length;
                    const total = drill.tiles!.filter((t) => t === tile).length;
                    return used < total;
                  })
                : [];

              return (
                <div
                  key={drill.id}
                  className={`p-4 rounded-2xl border space-y-3 transition-colors ${
                    result === 'correct'
                      ? 'bg-[#E8F4F0]/45 border-[#1D7A63]/35'
                      : result === 'wrong'
                      ? 'bg-[#FBECE9]/45 border-[#C83E2B]/35'
                      : 'bg-[#FAF7F2] border-[#E7E0D5]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="px-2.5 py-0.5 rounded-lg bg-white border border-[#E7E0D5] font-bold text-[#57534E]">
                      تمرين {idx + 1} · {DRILL_KIND_LABEL[drill.kind]}
                    </span>
                    {result === 'correct' && (
                      <span className="inline-flex items-center gap-1 font-bold text-[#1D7A63]">
                        <CheckCircle2 className="h-4 w-4" />
                        ممتاز!
                      </span>
                    )}
                    {result === 'wrong' && (
                      <span className="inline-flex items-center gap-1 font-bold text-[#C83E2B]">
                        <XCircle className="h-4 w-4" />
                        حاول مراجعة الشرح
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-bold text-[#1C1917] leading-relaxed">{drill.promptAr}</p>

                  {drill.wrongSentenceZh && (
                    <div
                      dir="ltr"
                      className="px-3.5 py-2 rounded-xl bg-white border border-[#C83E2B]/25 font-zh text-base font-bold text-[#C83E2B] text-right"
                    >
                      ❌ {drill.wrongSentenceZh}
                    </div>
                  )}

                  {drill.contextZh && drill.kind !== 'multiple_choice' && (
                    <div
                      dir="ltr"
                      className="px-3.5 py-2 rounded-xl bg-white border border-[#E7E0D5] font-zh text-lg font-bold text-[#1C1917] text-right"
                    >
                      {drill.contextZh}
                    </div>
                  )}

                  {drill.options && drill.kind !== 'order_build' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {drill.options.map((opt) => {
                        const isSel = chosen === opt.id;
                        const isRight = opt.id === drill.correctOptionId;
                        let cls = 'bg-white border-[#E7E0D5] text-[#1C1917] hover:border-[#C83E2B]';
                        if (!result && isSel) {
                          cls = 'bg-[#FBECE9] border-[#C83E2B] ring-1 ring-[#C83E2B]/25';
                        } else if (result) {
                          if (isRight) cls = 'bg-[#E8F4F0] border-[#1D7A63] text-[#1D7A63]';
                          else if (isSel && !isRight) cls = 'bg-[#FBECE9] border-[#C83E2B] text-[#C83E2B]';
                        }
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={Boolean(result)}
                            onClick={() => setSelectedOptions((prev) => ({ ...prev, [drill.id]: opt.id }))}
                            className={`p-3 rounded-xl border-2 text-right transition-all cursor-pointer disabled:cursor-default ${cls}`}
                          >
                            <span dir="ltr" className="font-zh text-base font-bold block text-right">
                              {opt.label}
                            </span>
                            {opt.sub && (
                              <span dir="ltr" className="text-[11px] text-[#78716C] block text-right mt-0.5">
                                {opt.sub}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {drill.kind === 'order_build' && drill.tiles && (
                    <div className="space-y-2.5">
                      <div
                        dir="ltr"
                        className="min-h-[56px] p-3 rounded-xl bg-white border-2 border-dashed border-[#D6CBB9] flex flex-wrap items-center justify-center gap-2"
                      >
                        {built.length === 0 ? (
                          <span className="text-xs text-[#78716C]">اضغط على البطاقات بالأسفل لترتيب الجملة</span>
                        ) : (
                          built.map((tile, ti) => (
                            <button
                              key={`${tile}-${ti}`}
                              type="button"
                              onClick={() => {
                                if (result) return;
                                setBuiltTilesByDrill((prev) => ({
                                  ...prev,
                                  [drill.id]: (prev[drill.id] ?? []).filter((_, i) => i !== ti),
                                }));
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#FAF7F2] border-2 border-[#C83E2B] font-zh text-base font-bold cursor-pointer"
                            >
                              {tile}
                            </button>
                          ))
                        )}
                      </div>
                      <div dir="ltr" className="flex flex-wrap items-center justify-center gap-2">
                        {availTiles.map((tile, ti) => (
                          <button
                            key={`${tile}-a-${ti}`}
                            type="button"
                            onClick={() => {
                              if (result) return;
                              setBuiltTilesByDrill((prev) => ({
                                ...prev,
                                [drill.id]: [...(prev[drill.id] ?? []), tile],
                              }));
                            }}
                            className="px-3.5 py-1.5 rounded-lg bg-white border border-[#E7E0D5] font-zh text-base font-bold hover:border-[#C83E2B] cursor-pointer"
                          >
                            {tile}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {result && (
                    <p className="text-xs text-[#1C1917] bg-white border border-[#E7E0D5] rounded-xl p-3 leading-relaxed">
                      <strong>التوضيح: </strong>
                      {drill.explanationAr}
                    </p>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    {!result ? (
                      <button
                        type="button"
                        disabled={drill.kind === 'order_build' ? built.length === 0 : !chosen}
                        onClick={() => checkDrill(drill)}
                        className="px-4 py-2 rounded-xl bg-[#C83E2B] text-white text-xs font-bold hover:bg-[#A63020] disabled:bg-[#E7E0D5] disabled:text-[#78716C] cursor-pointer disabled:cursor-not-allowed"
                      >
                        تحقق من الإجابة
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => resetDrill(drill.id)}
                        className="px-3.5 py-1.5 rounded-xl bg-white border border-[#E7E0D5] text-xs font-bold text-[#57534E] hover:border-[#C83E2B] cursor-pointer"
                      >
                        إعادة المحاولة
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
