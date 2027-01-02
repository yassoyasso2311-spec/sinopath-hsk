'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Play,
  Square,
  Turtle,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { StorybookChapter } from '@/types/learning';
import { playErrorBump, playSuccessChime, speakChinese } from '@/lib/audio';
import { useLearning } from '@/lib/store';
import { usePlecoPopup } from '@/components/PlecoPopup';
import { PracticeRecorderButton } from '@/components/PracticeRecorderModal';

interface LevelBookReaderProps {
  bookTitleAr: string;
  bookTitleZh: string;
  chapters: StorybookChapter[];
}

export function LevelBookReader({ bookTitleAr, bookTitleZh, chapters }: LevelBookReaderProps) {
  const { data, hydrated, toggleChapterComplete, toggleSavedSentence } = useLearning();
  const { openByHanzi } = usePlecoPopup();

  const [chapterIdx, setChapterIdx] = useState(0);
  const [showPinyin, setShowPinyin] = useState(true);
  const [showArabic, setShowArabic] = useState(true);
  const [playingLineIdx, setPlayingLineIdx] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const playRunRef = useRef(0);

  const chapter = chapters[chapterIdx] ?? chapters[0];
  const isCompleted = hydrated && data.completedChapters.includes(chapter.id);

  useEffect(() => {
    return () => {
      playRunRef.current += 1;
    };
  }, []);

  const stopSequential = () => {
    playRunRef.current += 1;
    setPlayingLineIdx(null);
  };

  const handlePlayAll = async () => {
    if (playingLineIdx !== null) {
      stopSequential();
      return;
    }
    const runId = ++playRunRef.current;
    for (let i = 0; i < chapter.lines.length; i += 1) {
      if (playRunRef.current !== runId) break;
      setPlayingLineIdx(i);
      speakChinese(chapter.lines[i].hanzi);
      const waitMs = Math.max(2200, chapter.lines[i].hanzi.length * 360);
      await new Promise((r) => setTimeout(r, waitMs));
    }
    if (playRunRef.current === runId) {
      setPlayingLineIdx(null);
    }
  };

  const handleSelectChapter = (idx: number) => {
    stopSequential();
    setChapterIdx(idx);
  };

  return (
    <section className="paper-card p-5 sm:p-6 bg-white space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E7E0D5] pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-[#1D7A63]">
            <BookOpen className="h-4 w-4" />
            <span>كتاب القراءة المتدرّج الخاص بالمستوى</span>
          </div>
          <h2 className="text-xl font-bold text-[#1C1917] flex items-center gap-2 flex-wrap">
            <span>{bookTitleAr}</span>
            <span dir="ltr" className="font-zh text-base text-[#57534E] font-semibold bg-[#FAF7F2] px-2.5 py-0.5 rounded-lg border border-[#E7E0D5]">
              {bookTitleZh}
            </span>
          </h2>
          <p className="text-xs text-[#78716C]">
            فصول قصصية ممتعة مكتوبة بكلمات نفس المستوى وقواعده لترسيخ الفهم القرائي والاستماع المتصل.
          </p>
        </div>

        <button
          type="button"
          onClick={() => toggleChapterComplete(chapter.id)}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
            isCompleted
              ? 'bg-[#1D7A63] text-white'
              : 'bg-[#FAF7F2] border border-[#E7E0D5] text-[#1C1917] hover:border-[#1D7A63]'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>{isCompleted ? 'أنهيت قراءة الفصل ✓' : 'علّم هذا الفصل كمكتمل ✓'}</span>
        </button>
      </div>

      {/* Chapter Selector */}
      <div className="flex flex-wrap gap-2">
        {chapters.map((ch, idx) => {
          const active = idx === chapterIdx;
          const done = hydrated && data.completedChapters.includes(ch.id);
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => handleSelectChapter(idx)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                active
                  ? 'bg-[#C83E2B] text-white border-[#C83E2B]'
                  : done
                  ? 'bg-[#E8F4F0] text-[#1D7A63] border-[#1D7A63]/30'
                  : 'bg-[#FAF7F2] text-[#57534E] border-[#E7E0D5] hover:border-[#C83E2B]'
              }`}
            >
              {done && <CheckCircle2 className="h-3.5 w-3.5" />}
              <span>الفصل {ch.number}: {ch.titleAr}</span>
            </button>
          );
        })}
      </div>

      {/* Chapter Body */}
      <div className="p-5 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p dir="ltr" className="font-zh text-2xl font-bold text-[#1C1917] text-right">{chapter.titleZh}</p>
            <h3 className="text-base font-bold text-[#1C1917]">{chapter.titleAr}</h3>
            <p className="text-xs text-[#57534E] mt-0.5">{chapter.summaryAr} · تركيز: <span className="font-zh text-[#C83E2B] font-semibold">{chapter.newFocusAr}</span></p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePlayAll}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                playingLineIdx !== null ? 'bg-[#1C1917] text-white' : 'bg-[#C83E2B] text-white'
              }`}
            >
              {playingLineIdx !== null ? <Square className="h-3.5 w-3.5 fill-current" /> : <Play className="h-3.5 w-3.5 fill-current" />}
              <span>{playingLineIdx !== null ? 'إيقاف القراءة' : 'استمع للفصل كاملًا'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowPinyin((v) => !v)}
              className={`px-2.5 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1 cursor-pointer ${
                showPinyin ? 'bg-white border-[#1C1917] text-[#1C1917]' : 'bg-white border-[#E7E0D5] text-[#78716C]'
              }`}
            >
              {showPinyin ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>Pinyin</span>
            </button>
            <button
              type="button"
              onClick={() => setShowArabic((v) => !v)}
              className={`px-2.5 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1 cursor-pointer ${
                showArabic ? 'bg-[#E8F4F0] border-[#1D7A63]/30 text-[#1D7A63]' : 'bg-white border-[#E7E0D5] text-[#78716C]'
              }`}
            >
              {showArabic ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>الترجمة</span>
            </button>
          </div>
        </div>

        <div className="space-y-2.5 pt-2">
          {chapter.lines.map((line, i) => {
            const isSpeaking = playingLineIdx === i;
            return (
              <div
                key={i}
                className={`p-4 rounded-xl border flex items-start justify-between gap-3 transition-all ${
                  isSpeaking ? 'bg-[#FBECE9]/80 border-[#C83E2B]' : 'bg-white border-[#E7E0D5]'
                }`}
              >
                <div className="space-y-1 min-w-0">
                  {line.speakerAr && (
                    <span className="text-[11px] font-bold text-[#1D7A63]">{line.speakerAr}</span>
                  )}
                  <p
                    dir="ltr"
                    className="font-zh text-lg sm:text-xl font-bold text-[#1C1917] text-right cursor-pointer hover:text-[#C83E2B]"
                    onClick={() => openByHanzi(line.hanzi.replace(/[。，！？、：]/g, '').slice(0, 2))}
                    title="اضغط لعرض القاموس الفوري"
                  >
                    {line.hanzi}
                  </p>
                  {showPinyin && <p dir="ltr" className="text-xs text-[#78716C] text-right">{line.pinyin}</p>}
                  {showArabic && <p className="text-sm text-[#57534E]">{line.arabic}</p>}
                </div>
                <div className="flex flex-col gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => speakChinese(line.hanzi)}
                    className="h-8 w-8 rounded-lg bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center hover:bg-[#C83E2B] hover:text-white cursor-pointer"
                    aria-label="نطق السطر"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => speakChinese(line.hanzi, { slow: true })}
                    className="h-8 w-8 rounded-lg bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E] flex items-center justify-center cursor-pointer"
                    aria-label="نطق بطيء"
                  >
                    <Turtle className="h-3.5 w-3.5" />
                  </button>
                  <PracticeRecorderButton
                    lessonId={chapter.id}
                    hanzi={line.hanzi}
                    pinyin={line.pinyin}
                    arabic={line.arabic}
                    kind="sentence"
                    size="sm"
                  />
                  {(() => {
                    const sentId = `${chapter.id}-l${i}`;
                    const isSaved = hydrated && data.savedSentences.some((s) => s.id === sentId);
                    return (
                      <button
                        type="button"
                        onClick={() =>
                          toggleSavedSentence({
                            id: sentId,
                            hanzi: line.hanzi,
                            pinyin: line.pinyin,
                            arabic: line.arabic,
                            sourceAr: `${bookTitleAr} · الفصل ${chapter.number}`,
                            hskLevel: chapter.level,
                          })
                        }
                        className={`h-8 w-8 rounded-lg border flex items-center justify-center cursor-pointer transition-colors ${
                          isSaved
                            ? 'bg-[#E8F4F0] text-[#1D7A63] border-[#1D7A63]/35'
                            : 'bg-[#FAF7F2] text-[#78716C] border-[#E7E0D5] hover:border-[#1D7A63]'
                        }`}
                        aria-label="حفظ الجملة للبطاقات"
                        title={isSaved ? 'محفوظة في البطاقات الذكية' : 'حفظ الجملة للبطاقات الذكية'}
                      >
                        {isSaved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
                      </button>
                    );
                  })()}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Chapter Comprehension Quiz */}
      <div className="space-y-3">
        <h3 className="text-base font-bold text-[#1C1917]">أسئلة فهم الفصل ({chapter.questions.length} أسئلة)</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {chapter.questions.map((q, qi) => {
            const picked = answers[q.id];
            const isCorrect = picked === q.correctOptionId;
            return (
              <div key={q.id} className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-2.5">
                <p className="text-xs font-bold text-[#1C1917]">
                  {qi + 1}. {q.promptAr}
                </p>
                <div className="space-y-1.5">
                  {q.options.map((opt) => {
                    const selected = picked === opt.id;
                    const right = opt.id === q.correctOptionId;
                    let cls = 'bg-white border-[#E7E0D5] text-[#1C1917] hover:border-[#C83E2B]';
                    if (picked) {
                      if (right) cls = 'bg-[#E8F4F0] border-[#1D7A63] text-[#1D7A63]';
                      else if (selected) cls = 'bg-[#FBECE9] border-[#C83E2B] text-[#C83E2B]';
                    }
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setAnswers((prev) => ({ ...prev, [q.id]: opt.id }));
                          if (opt.id === q.correctOptionId) playSuccessChime();
                          else playErrorBump();
                        }}
                        className={`w-full px-3 py-2 rounded-xl border text-right text-xs font-semibold cursor-pointer transition-all ${cls}`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                {picked && (
                  <p className={`text-[11px] flex items-start gap-1 ${isCorrect ? 'text-[#1D7A63]' : 'text-[#C83E2B]'}`}>
                    {isCorrect ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" /> : <XCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />}
                    <span>{q.explanationAr}</span>
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
