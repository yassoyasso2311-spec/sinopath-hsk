'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';
import Link from 'next/link';
import { Bookmark, BookmarkCheck, PenTool, Turtle, Volume2, X } from 'lucide-react';
import { ALL_VOCAB, ALL_VOCAB_BY_HANZI, ALL_VOCAB_BY_ID } from '@/data/catalog';
import { CHARACTER_BY_CHAR } from '@/data/characters';
import { speakChinese } from '@/lib/audio';
import { useLearning } from '@/lib/store';
import { ToneText, getToneColor } from './ToneText';
import type { ToneNumber, VocabWord } from '@/types/learning';

interface PopupTarget {
  word?: VocabWord;
  hanzi: string;
  pinyin?: string;
  tone?: ToneNumber;
}

interface PlecoContextValue {
  openWordById: (wordId: string) => void;
  openWord: (word: VocabWord) => void;
  openByHanzi: (hanzi: string, fallbackPinyin?: string, fallbackTone?: ToneNumber) => void;
  closePopup: () => void;
}

const PlecoContext = createContext<PlecoContextValue | null>(null);

export function PlecoPopupProvider({ children }: { children: React.ReactNode }) {
  const [target, setTarget] = useState<PopupTarget | null>(null);
  const { data, toggleSavedWord } = useLearning();

  const openWord = useCallback((word: VocabWord) => {
    setTarget({ word, hanzi: word.hanzi, pinyin: word.pinyin, tone: word.tones[0] });
  }, []);

  const openWordById = useCallback((wordId: string) => {
    const word = ALL_VOCAB_BY_ID[wordId];
    if (word) {
      setTarget({ word, hanzi: word.hanzi, pinyin: word.pinyin, tone: word.tones[0] });
    }
  }, []);

  const openByHanzi = useCallback((hanzi: string, fallbackPinyin?: string, fallbackTone?: ToneNumber) => {
    const clean = hanzi.replace(/[^\u4e00-\u9fff]/g, '');
    if (!clean) return;
    const exact =
      ALL_VOCAB_BY_HANZI[clean] ??
      ALL_VOCAB.find((w) => w.hanzi === clean[0]) ??
      ALL_VOCAB.find((w) => w.hanzi.includes(clean));
    if (exact) {
      setTarget({ word: exact, hanzi: exact.hanzi, pinyin: exact.pinyin, tone: exact.tones[0] });
    } else {
      setTarget({ hanzi: clean, pinyin: fallbackPinyin, tone: fallbackTone ?? 5 });
    }
  }, []);

  const closePopup = useCallback(() => setTarget(null), []);

  const firstChar = target ? Array.from(target.hanzi)[0] : '';
  const charMeta = firstChar ? CHARACTER_BY_CHAR[firstChar] : undefined;
  const isSaved = target?.word ? data.savedWords.includes(target.word.id) : false;

  return (
    <PlecoContext.Provider value={{ openWordById, openWord, openByHanzi, closePopup }}>
      {children}

      {target && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1C1917]/35 backdrop-blur-[2px] p-3 sm:p-6"
          onClick={closePopup}
          role="dialog"
          aria-modal="true"
          aria-label="بطاقة القاموس الفوري"
        >
          <div
            className="paper-card w-full max-w-md p-5 sm:p-6 bg-[#FFFFFF] animate-fade-in relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closePopup}
              aria-label="إغلاق البطاقة"
              className="absolute left-4 top-4 h-9 w-9 rounded-full border border-[#E7E0D5] flex items-center justify-center text-[#57534E] hover:bg-[#F3EDE3] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 text-xs font-medium text-[#78716C] mb-3">
              <span className="inline-block h-2 w-2 rounded-full bg-[#C83E2B]" />
              <span>قاموس داو سينو DaoSino الفوري · Pleco</span>
              {target.word && (
                <span className="px-2 py-0.5 rounded-md bg-[#F3EDE3] text-[#57534E]">
                  HSK {target.word.hskLevel} · {target.word.pos}
                </span>
              )}
            </div>

            <div className="flex items-start justify-between gap-4 border-b border-[#E7E0D5] pb-4">
              <div>
                <div className="text-5xl font-bold leading-tight">
                  <ToneText
                    text={target.hanzi}
                    tones={target.word?.tones ?? (target.tone ? [target.tone] : [5])}
                  />
                </div>
                {(target.word?.pinyin || target.pinyin) && (
                  <p
                    dir="ltr"
                    className="mt-1.5 text-lg font-semibold tracking-wide"
                    style={{ color: getToneColor(target.word?.tones[0] ?? target.tone) }}
                  >
                    {target.word?.pinyin ?? target.pinyin}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    speakChinese(target.hanzi, {
                      fallbackTones: target.word?.tones ?? (target.tone ? [target.tone] : undefined),
                    })
                  }
                  className="h-10 w-10 rounded-xl bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center hover:bg-[#C83E2B] hover:text-white transition-colors cursor-pointer"
                  title="نطق طبيعي"
                >
                  <Volume2 className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    speakChinese(target.hanzi, {
                      slow: true,
                      fallbackTones: target.word?.tones ?? (target.tone ? [target.tone] : undefined),
                    })
                  }
                  className="h-10 w-10 rounded-xl bg-[#F3EDE3] text-[#57534E] flex items-center justify-center hover:bg-[#E7E0D5] transition-colors cursor-pointer"
                  title="نطق بطيء"
                >
                  <Turtle className="h-5 w-5" />
                </button>
              </div>
            </div>

            {target.word ? (
              <div className="mt-4 space-y-3.5">
                <div>
                  <p className="text-xl font-bold text-[#1C1917]">{target.word.arabic}</p>
                  {target.word.english && target.word.english.trim() !== target.word.arabic.trim() && (
                    <p dir="ltr" className="text-sm text-[#78716C] text-right mt-0.5">
                      {target.word.english}
                    </p>
                  )}
                </div>

                {target.word.measureWord && (
                  <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#FBF2E6] border border-[#D9822B]/25 text-sm">
                    <span className="text-[#57534E]">أداة العد (量词):</span>
                    <span className="font-semibold text-[#1C1917] inline-flex items-center gap-2">
                      <span className="font-zh text-lg text-[#D9822B]">{target.word.measureWord.hanzi}</span>
                      <span dir="ltr" className="text-xs text-[#78716C]">({target.word.measureWord.pinyin})</span>
                      <span className="text-xs text-[#57534E]">{target.word.measureWord.arabic}</span>
                    </span>
                  </div>
                )}

                {charMeta && (
                  <div className="p-3 rounded-xl bg-[#E8F4F0] border border-[#1D7A63]/20 text-sm">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-[#1D7A63]">تحليل الرمز {charMeta.char}</span>
                      <span className="text-xs text-[#57534E]">{charMeta.radicalNameAr} ({charMeta.radical}) · {charMeta.strokes} حركات</span>
                    </div>
                    <p className="text-[#1C1917]/85 leading-relaxed">{charMeta.mnemonicAr}</p>
                  </div>
                )}

                <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5]">
                  <div className="flex items-center justify-between gap-2">
                    <p dir="ltr" className="font-zh text-base font-medium text-[#1C1917]">
                      {target.word.example.hanzi}
                    </p>
                    <button
                      type="button"
                      onClick={() => speakChinese(target.word!.example.hanzi)}
                      className="p-1.5 rounded-lg text-[#78716C] hover:text-[#C83E2B] hover:bg-white transition-colors cursor-pointer"
                      aria-label="نطق المثال"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p dir="ltr" className="text-xs text-[#78716C] text-right mt-1">
                    {target.word.example.pinyin}
                  </p>
                  <p className="text-sm text-[#57534E] mt-1">{target.word.example.arabic}</p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => toggleSavedWord(target.word!.id)}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer border ${
                      isSaved
                        ? 'bg-[#E8F4F0] text-[#1D7A63] border-[#1D7A63]/30'
                        : 'bg-[#FAF7F2] text-[#1C1917] border-[#E7E0D5] hover:bg-[#F3EDE3]'
                    }`}
                  >
                    {isSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                    <span>{isSaved ? 'محفوظة للمراجعة' : 'أضف للمراجعة'}</span>
                  </button>
                  <Link
                    href={`/characters?char=${encodeURIComponent(firstChar)}`}
                    onClick={closePopup}
                    className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-semibold bg-[#C83E2B] text-white hover:bg-[#A63020] transition-colors"
                  >
                    <PenTool className="h-4 w-4" />
                    <span>تدرّب على كتابته</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <p className="text-sm text-[#57534E]">
                  {charMeta ? charMeta.mnemonicAr : 'اضغط للتدرب على رسم هذا الرمز أو الاستماع لنطقه.'}
                </p>
                <Link
                  href={`/characters?char=${encodeURIComponent(firstChar)}`}
                  onClick={closePopup}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold bg-[#C83E2B] text-white hover:bg-[#A63020] transition-colors"
                >
                  <PenTool className="h-4 w-4" />
                  <span>فتح في استوديو الرموز والكتابة</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </PlecoContext.Provider>
  );
}

export function usePlecoPopup(): PlecoContextValue {
  const ctx = useContext(PlecoContext);
  if (!ctx) {
    throw new Error('usePlecoPopup must be used inside PlecoPopupProvider');
  }
  return ctx;
}
