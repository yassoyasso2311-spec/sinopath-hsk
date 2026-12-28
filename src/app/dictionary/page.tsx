'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  BookmarkCheck,
  PenTool,
  Search,
  Turtle,
  Volume2,
  X,
} from 'lucide-react';
import { ALL_VOCAB } from '@/data/catalog';
import { CHARACTER_BY_CHAR } from '@/data/characters';
import { speakChinese } from '@/lib/audio';
import { useLearning } from '@/lib/store';
import { ToneLegend, ToneText, getToneColor } from '@/components/ToneText';

export default function DictionaryPage() {
  const { data, toggleSavedWord } = useLearning();
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<number>(0);
  const [unitFilter, setUnitFilter] = useState<number>(0);
  const [colored, setColored] = useState(true);
  const [selectedId, setSelectedId] = useState<string>(ALL_VOCAB[0].id);

  const hsk1Count = useMemo(() => ALL_VOCAB.filter((w) => w.hskLevel === 1).length, []);
  const hsk2Count = useMemo(() => ALL_VOCAB.filter((w) => w.hskLevel === 2).length, []);

  const filteredWords = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_VOCAB.filter((w) => {
      if (levelFilter !== 0 && w.hskLevel !== levelFilter) return false;
      if (unitFilter !== 0 && w.unit !== unitFilter) return false;
      if (!q) return true;
      return (
        w.hanzi.includes(q) ||
        w.pinyin.toLowerCase().includes(q) ||
        w.pinyinPlain.toLowerCase().includes(q) ||
        w.arabic.toLowerCase().includes(q) ||
        w.english.toLowerCase().includes(q) ||
        (w.officialId?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [query, levelFilter, unitFilter]);

  const selectedWord =
    filteredWords.find((w) => w.id === selectedId) ?? filteredWords[0] ?? ALL_VOCAB[0];
  const isSaved = data.savedWords.includes(selectedWord.id);

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#1D7A63]">
            القاموس الرسمي · HSK 1 ({hsk1Count} كلمة) + HSK 2 ({hsk2Count} كلمة أساسية)
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1">القاموس الذكي الفوري</h1>
          <p className="text-sm text-[#57534E] mt-1">
            ابحث بالهانزي أو Pinyin (بدون علامات نغمات) أو بالعربية أو الإنجليزية مع تلوين النغمات.
          </p>
        </div>
        <ToneLegend />
      </div>

      {/* Search & Filters */}
      <div className="paper-card p-4 bg-white space-y-3">
        <div className="relative">
          <Search className="h-5 w-5 text-[#78716C] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="مثال: ماء  أو  nihao  أو  你好  أو  L1-0001..."
            className="w-full pr-12 pl-10 py-3 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-sm sm:text-base text-[#1C1917] focus:outline-none focus:border-[#C83E2B]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute left-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[#78716C] hover:bg-[#E7E0D5] cursor-pointer"
              aria-label="مسح البحث"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 0, label: `الكل (${ALL_VOCAB.length})` },
              { id: 1, label: `HSK 1 (${hsk1Count})` },
              { id: 2, label: `HSK 2 (${hsk2Count})` },
            ].map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                onClick={() => {
                  setLevelFilter(lvl.id);
                  setUnitFilter(0);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  levelFilter === lvl.id
                    ? 'bg-[#1D7A63] text-white'
                    : 'bg-[#E8F4F0] text-[#1D7A63] border border-[#1D7A63]/20'
                }`}
              >
                {lvl.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setColored((v) => !v)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
              colored ? 'bg-[#FBECE9] text-[#C83E2B] border-[#C83E2B]/30' : 'bg-[#FAF7F2] text-[#57534E] border-[#E7E0D5]'
            }`}
          >
            {colored ? 'ألوان النغمات: مفعلة' : 'ألوان النغمات: متوقفة'}
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => setUnitFilter(u)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                unitFilter === u
                  ? 'bg-[#C83E2B] text-white'
                  : 'bg-[#FAF7F2] text-[#57534E] border border-[#E7E0D5]'
              }`}
            >
              {u === 0 ? 'كل الوحدات' : `وحدة ${u}`}
            </button>
          ))}
        </div>
      </div>

      {/* Master / Detail View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 paper-card p-3 bg-white max-h-[600px] overflow-y-auto space-y-1.5">
          {filteredWords.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#78716C]">
              لا توجد نتائج مطابقة لـ «{query}». جرّب البحث بالعربية أو بدون علامات نغمات.
            </div>
          ) : (
            filteredWords.map((w) => {
              const active = selectedWord.id === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setSelectedId(w.id)}
                  className={`w-full px-3.5 py-3 rounded-xl border text-right flex items-center justify-between gap-3 transition-all cursor-pointer ${
                    active
                      ? 'bg-[#FBECE9]/75 border-[#C83E2B]'
                      : 'bg-transparent border-transparent hover:bg-[#FAF7F2]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ToneText text={w.hanzi} tones={w.tones} colored={colored} className="text-2xl font-bold shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#1C1917] truncate">{w.arabic}</p>
                      <p dir="ltr" className="text-xs text-[#78716C] text-right truncate">{w.pinyin}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#F3EDE3] text-[#57534E] shrink-0">
                    L{w.hskLevel}·و{w.unit}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="lg:col-span-7 paper-card p-6 sm:p-7 bg-white space-y-5 h-fit sticky top-20">
          <div className="flex items-start justify-between gap-4 border-b border-[#E7E0D5] pb-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#78716C] mb-2">
                <span className="px-2 py-0.5 rounded bg-[#E8F4F0] text-[#1D7A63] font-bold">
                  HSK {selectedWord.hskLevel}
                </span>
                {selectedWord.officialId && (
                  <span dir="ltr" className="px-2 py-0.5 rounded bg-[#EFF6FF] text-[#1D4ED8] font-bold">
                    {selectedWord.officialId}
                  </span>
                )}
                <span className="px-2 py-0.5 rounded bg-[#F3EDE3] text-[#57534E] font-semibold">
                  {selectedWord.pos}
                </span>
                <span>الوحدة {selectedWord.unit}</span>
              </div>
              <ToneText text={selectedWord.hanzi} tones={selectedWord.tones} colored={colored} className="text-6xl font-bold" />
              <p
                dir="ltr"
                className="text-xl font-bold text-right mt-1.5"
                style={{ color: colored ? getToneColor(selectedWord.tones[0]) : '#1C1917' }}
              >
                {selectedWord.pinyin}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => speakChinese(selectedWord.hanzi, { fallbackTones: selectedWord.tones })}
                className="h-11 w-11 rounded-xl bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center hover:bg-[#C83E2B] hover:text-white transition-colors cursor-pointer"
                aria-label="نطق الكلمة"
              >
                <Volume2 className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => speakChinese(selectedWord.hanzi, { slow: true, fallbackTones: selectedWord.tones })}
                className="h-11 w-11 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E] flex items-center justify-center hover:bg-[#F3EDE3] cursor-pointer"
                aria-label="نطق بطيء"
              >
                <Turtle className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-[#1C1917]">{selectedWord.arabic}</h2>
            <p dir="ltr" className="text-sm text-[#78716C] text-right mt-0.5">{selectedWord.english}</p>
          </div>

          {selectedWord.measureWord && (
            <div className="p-3.5 rounded-xl bg-[#FBF2E6] border border-[#D9822B]/25 flex items-center justify-between text-sm">
              <span className="font-semibold text-[#B45309]">أداة العد (Measure Word)</span>
              <span className="inline-flex items-center gap-2 font-bold text-[#1C1917]">
                <span className="font-zh text-xl text-[#D9822B]">{selectedWord.measureWord.hanzi}</span>
                <span dir="ltr" className="text-xs text-[#78716C]">({selectedWord.measureWord.pinyin})</span>
                <span className="text-xs text-[#57534E]">{selectedWord.measureWord.arabic}</span>
              </span>
            </div>
          )}

          {selectedWord.radicalNote && (
            <div className="p-3.5 rounded-xl bg-[#E8F4F0]/70 border border-[#1D7A63]/20 text-sm text-[#1C1917]">
              <strong className="text-[#1D7A63]">ملاحظة بصرية: </strong>
              {selectedWord.radicalNote}
            </div>
          )}

          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#78716C]">مثال تطبيقي</span>
              <button
                type="button"
                onClick={() => speakChinese(selectedWord.example.hanzi)}
                className="p-1.5 rounded-lg text-[#C83E2B] hover:bg-white cursor-pointer"
                aria-label="نطق المثال"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>
            <p dir="ltr" className="font-zh text-xl font-bold text-[#1C1917] text-right">{selectedWord.example.hanzi}</p>
            <p dir="ltr" className="text-xs text-[#78716C] text-right">{selectedWord.example.pinyin}</p>
            <p className="text-sm text-[#57534E] pt-1">{selectedWord.example.arabic}</p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#78716C]">تفكيك الرموز (اضغط للتدرب على الكتابة):</p>
            <div className="flex flex-wrap gap-2">
              {Array.from(selectedWord.hanzi).map((ch, idx) => {
                const meta = CHARACTER_BY_CHAR[ch];
                return (
                  <Link
                    key={`${ch}-${idx}`}
                    href={`/characters?char=${encodeURIComponent(ch)}`}
                    className="px-3.5 py-2 rounded-xl bg-white border border-[#E7E0D5] hover:border-[#C83E2B] flex items-center gap-2 transition-colors"
                  >
                    <span className="font-zh text-2xl font-bold text-[#1C1917]">{ch}</span>
                    {meta && (
                      <div className="text-xs text-right">
                        <p className="font-bold text-[#1C1917]">{meta.arabic.split('/')[0]}</p>
                        <p className="text-[10px] text-[#78716C]">{meta.strokes} حركات</p>
                      </div>
                    )}
                    <PenTool className="h-3.5 w-3.5 text-[#C83E2B]" />
                  </Link>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleSavedWord(selectedWord.id)}
            className={`w-full py-3 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 border cursor-pointer transition-colors ${
              isSaved
                ? 'bg-[#E8F4F0] text-[#1D7A63] border-[#1D7A63]/30'
                : 'bg-[#C83E2B] text-white border-[#C83E2B] hover:bg-[#A63020]'
            }`}
          >
            {isSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
            <span>{isSaved ? 'محفوظة في البطاقات الذكية' : 'أضف للبطاقات الذكية (SRS)'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
