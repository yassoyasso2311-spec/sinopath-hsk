'use client';

import React, { useState } from 'react';
import { AudioLines, CheckCircle2, HelpCircle, Play, Sparkles, Volume2, XCircle } from 'lucide-react';
import {
  ARABIC_PRONUNCIATION_COACH,
  PINYIN_SYLLABLES,
  TONE_META,
  TONE_PAIR_QUIZ,
  applyToneMark,
} from '@/data/pinyin';
import { playErrorBump, playSuccessChime, playToneContour, playToneSequence, speakChinese } from '@/lib/audio';
import { useLearning } from '@/lib/store';
import type { ToneNumber } from '@/types/learning';

export default function PinyinLabPage() {
  const { addXp } = useLearning();
  const [tab, setTab] = useState<'chart' | 'coach' | 'quiz'>('chart');
  const [activeTone, setActiveTone] = useState<ToneNumber>(1);
  const [selectedSyllable, setSelectedSyllable] = useState(PINYIN_SYLLABLES[2]); // 'ma'

  // Tone quiz state
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizPicked, setQuizPicked] = useState<string | null>(null);
  const [quizStreak, setQuizStreak] = useState(0);

  const currentToneMeta = TONE_META[activeTone];
  const currentQuiz = TONE_PAIR_QUIZ[quizIdx % TONE_PAIR_QUIZ.length];

  const handlePlaySyllable = (syllable: typeof selectedSyllable, tone: ToneNumber) => {
    setSelectedSyllable(syllable);
    playToneContour(tone);
    speakChinese(syllable.sampleChar, { slow: true });
  };

  const handleQuizAnswer = (opt: string) => {
    if (quizPicked) return;
    setQuizPicked(opt);
    if (opt === currentQuiz.answer) {
      playSuccessChime();
      setQuizStreak((s) => s + 1);
      addXp(5);
    } else {
      playErrorBump();
      setQuizStreak(0);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#C83E2B]">مقتبس من Pinyin lite + ChineseSkill</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1">مختبر البينيين والنغمات الأربع</h1>
          <p className="text-sm text-[#57534E] mt-1">
            تعلّم أصوات الماندرين الحقيقية مع منحنيات النغمات التفاعلية ونصائح مخصصة للناطقين بالعربية.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#F3EDE3] border border-[#E7E0D5] self-start">
          {[
            { id: 'chart', label: 'الجدول التفاعلي' },
            { id: 'coach', label: 'نطق للعرب' },
            { id: 'quiz', label: 'تحدي النغمات' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as 'chart' | 'coach' | 'quiz')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                tab === t.id ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab 1: Interactive Pinyin Chart & Tone Curve */}
      {tab === 'chart' && (
        <div className="space-y-6">
          {/* Tone Selector + Live Contour Visualizer */}
          <div className="paper-card p-5 sm:p-6 bg-white grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap gap-2">
                {([1, 2, 3, 4, 5] as ToneNumber[]).map((t) => {
                  const meta = TONE_META[t];
                  const active = activeTone === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        setActiveTone(t);
                        playToneContour(t);
                      }}
                      className={`px-3.5 py-2 rounded-xl border text-sm font-bold transition-all cursor-pointer inline-flex items-center gap-2 ${
                        active ? 'text-white border-transparent shadow-sm' : 'bg-[#FAF7F2] text-[#1C1917] border-[#E7E0D5]'
                      }`}
                      style={active ? { backgroundColor: meta.color } : undefined}
                    >
                      <span dir="ltr">{applyToneMark('a', t)}</span>
                      <span>{t === 5 ? 'محايدة' : `نغمة ${t}`}</span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1.5">
                <h2 className="text-lg font-bold" style={{ color: currentToneMeta.color }}>
                  {currentToneMeta.nameAr}
                </h2>
                <p className="text-sm text-[#57534E] leading-relaxed">{currentToneMeta.descAr}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <div className="px-4 py-2 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] flex items-center gap-3">
                  <span className="font-zh text-3xl font-bold text-[#1C1917]">{selectedSyllable.sampleChar}</span>
                  <div>
                    <p dir="ltr" className="text-lg font-bold" style={{ color: currentToneMeta.color }}>
                      {applyToneMark(selectedSyllable.base, activeTone)}
                    </p>
                    <p className="text-xs text-[#78716C]">{selectedSyllable.sampleAr}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handlePlaySyllable(selectedSyllable, activeTone)}
                  className="px-4 py-3 rounded-xl text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  style={{ backgroundColor: currentToneMeta.color }}
                >
                  <Volume2 className="h-4 w-4" />
                  <span>اسمع المقطع والنغمة</span>
                </button>
              </div>
              <p className="text-xs text-[#57534E] bg-[#FAF7F2] px-3 py-2 rounded-lg border border-[#E7E0D5]">
                <strong>توجيه عربي:</strong> {selectedSyllable.hintAr}
              </p>
            </div>

            {/* Pitch Contour Graph SVG */}
            <div className="lg:col-span-5 p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] flex flex-col items-center">
              <div className="w-full flex items-center justify-between text-[11px] font-semibold text-[#78716C] mb-2">
                <span>طبقة الصوت (5 عالٍ — 1 منخفض)</span>
                <span dir="ltr">{currentToneMeta.contour}</span>
              </div>
              <svg viewBox="0 0 100 100" className="w-full h-36 bg-white rounded-xl border border-[#E7E0D5]">
                {[20, 40, 60, 80].map((y) => (
                  <line key={y} x1="8" y1={y} x2="92" y2={y} stroke="#EFE9DE" strokeWidth="1" strokeDasharray="3 3" />
                ))}
                <path
                  d={currentToneMeta.svgPath}
                  fill="none"
                  stroke={currentToneMeta.color}
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          {/* Interactive Syllables Grid */}
          <div className="paper-card p-5 sm:p-6 bg-white space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#1C1917] inline-flex items-center gap-2">
                <AudioLines className="h-4 w-4 text-[#C83E2B]" />
                <span>اختر أي مقطع للاستماع ومشاهدة التوجيه العربي ({PINYIN_SYLLABLES.length} مقطعاً أساسياً)</span>
              </h2>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 gap-2.5">
              {PINYIN_SYLLABLES.map((syl) => {
                const isSelected = selectedSyllable.base === syl.base;
                return (
                  <button
                    key={syl.base}
                    type="button"
                    onClick={() => handlePlaySyllable(syl, activeTone)}
                    className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#FBECE9] border-[#C83E2B] shadow-sm'
                        : 'bg-[#FAF7F2] border-[#E7E0D5] hover:bg-white hover:border-[#D6CBB9]'
                    }`}
                  >
                    <p dir="ltr" className="text-base font-bold" style={{ color: isSelected ? currentToneMeta.color : '#1C1917' }}>
                      {applyToneMark(syl.base, activeTone)}
                    </p>
                    <p className="font-zh text-sm text-[#78716C] mt-0.5">{syl.sampleChar}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Arabic Speaker Pronunciation Coach */}
      {tab === 'coach' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ARABIC_PRONUNCIATION_COACH.map((card) => (
            <div key={card.id} className="paper-card p-5 sm:p-6 bg-white space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span dir="ltr" className="inline-block px-2.5 py-1 rounded-lg bg-[#FBECE9] text-[#C83E2B] text-xs font-bold">
                    {card.pair}
                  </span>
                  <h2 className="text-lg font-bold text-[#1C1917] mt-2">{card.titleAr}</h2>
                </div>
                <HelpCircle className="h-5 w-5 text-[#78716C] shrink-0" />
              </div>

              <p className="text-sm text-[#57534E] leading-relaxed">{card.tipAr}</p>

              <div className="grid grid-cols-2 gap-2.5">
                {[card.exampleA, card.exampleB].map((ex, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => speakChinese(ex.zh, { slow: true })}
                    className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] hover:border-[#C83E2B] flex items-center justify-between gap-2 transition-colors cursor-pointer text-right"
                  >
                    <div>
                      <p className="font-zh text-2xl font-bold text-[#1C1917]">{ex.zh}</p>
                      <p dir="ltr" className="text-xs font-bold text-[#C83E2B] text-right">{ex.py}</p>
                      <p className="text-[11px] text-[#78716C] mt-0.5">{ex.ar}</p>
                    </div>
                    <Play className="h-4 w-4 text-[#57534E] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Tone Pair Quiz */}
      {tab === 'quiz' && (
        <div className="max-w-xl mx-auto paper-card p-6 sm:p-8 bg-white space-y-6 text-center">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-[#78716C]">سؤال {(quizIdx % TONE_PAIR_QUIZ.length) + 1} من {TONE_PAIR_QUIZ.length}</span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E8F4F0] text-[#1D7A63]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>سلسلة صحيحة: {quizStreak}</span>
            </span>
          </div>

          <div className="space-y-3 py-2">
            <p className="text-sm text-[#57534E]">استمع ثم اختر ترتيب النغمات الصحيح:</p>
            <div className="font-zh text-5xl font-bold text-[#1C1917]">{currentQuiz.zh}</div>
            <p className="text-sm text-[#78716C]">{currentQuiz.meaningAr}</p>
            <button
              type="button"
              onClick={() => {
                playToneSequence(currentQuiz.tones);
                speakChinese(currentQuiz.zh, { slow: true });
              }}
              className="mx-auto px-6 py-3 rounded-xl bg-[#C83E2B] text-white font-semibold text-sm inline-flex items-center gap-2 hover:bg-[#A63020] cursor-pointer seal-shadow"
            >
              <Volume2 className="h-5 w-5" />
              <span>استمع للنغمة</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {currentQuiz.options.map((opt) => {
              const isPicked = quizPicked === opt;
              const isAnswer = opt === currentQuiz.answer;
              let cls = 'bg-[#FAF7F2] border-[#E7E0D5] text-[#1C1917] hover:border-[#C83E2B]';
              if (quizPicked) {
                if (isAnswer) cls = 'bg-[#E8F4F0] border-[#1D7A63] text-[#1D7A63]';
                else if (isPicked && !isAnswer) cls = 'bg-[#FBECE9] border-[#C83E2B] text-[#C83E2B]';
              }
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleQuizAnswer(opt)}
                  disabled={Boolean(quizPicked)}
                  dir="ltr"
                  className={`py-4 px-3 rounded-2xl border-2 text-lg font-bold transition-all cursor-pointer disabled:cursor-default ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {quizPicked && (
            <div className="space-y-4">
              <div
                className={`p-3.5 rounded-xl border text-sm font-semibold inline-flex items-center gap-2 ${
                  quizPicked === currentQuiz.answer
                    ? 'bg-[#E8F4F0] border-[#1D7A63]/30 text-[#1D7A63]'
                    : 'bg-[#FBECE9] border-[#C83E2B]/30 text-[#C83E2B]'
                }`}
              >
                {quizPicked === currentQuiz.answer ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                <span dir="ltr">{currentQuiz.pinyin}</span>
                <span>— الإجابة: {currentQuiz.answer}</span>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setQuizPicked(null);
                    setQuizIdx((i) => i + 1);
                  }}
                  className="px-6 py-2.5 rounded-xl bg-[#1C1917] text-white text-sm font-semibold hover:bg-[#333] cursor-pointer"
                >
                  التحدي التالي
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
