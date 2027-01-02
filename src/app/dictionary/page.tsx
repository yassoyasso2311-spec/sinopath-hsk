'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  BookmarkCheck,
  Database,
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
import { PracticeRecorderButton } from '@/components/PracticeRecorderModal';

interface OfficialSyllabusWord {
  id: string;
  hanzi: string;
  officialForm: string;
  pinyin: string;
  pos: string;
  en: string;
  levelKey: string;
}

const LEVEL_KEYS = ['1', '2', '3', '4', '5', '6', '7-9'] as const;
const officialCache = new Map<string, OfficialSyllabusWord[]>();

function normalizePinyin(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ü/gi, 'v')
    .replace(/[\s'-]+/g, '')
    .toLowerCase();
}

export default function DictionaryPage() {
  const { data, toggleSavedWord } = useLearning();
  const [dictMode, setDictMode] = useState<'curated' | 'official'>('curated');
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<number>(0);
  const [unitFilter, setUnitFilter] = useState<number>(0);
  const [colored, setColored] = useState(true);
  const [selectedId, setSelectedId] = useState<string>(ALL_VOCAB[0].id);

  // Official 11,092-word mode state
  const [officialLevel, setOfficialLevel] = useState<string>('all');
  const [officialWords, setOfficialWords] = useState<OfficialSyllabusWord[]>([]);
  const [officialLoading, setOfficialLoading] = useState(false);
  const [officialError, setOfficialError] = useState<string | null>(null);
  const [visibleLimit, setVisibleLimit] = useState(80);
  const [selectedOfficialId, setSelectedOfficialId] = useState<string | null>(null);

  const hsk1Count = useMemo(() => ALL_VOCAB.filter((w) => w.hskLevel === 1).length, []);
  const hsk2Count = useMemo(() => ALL_VOCAB.filter((w) => w.hskLevel === 2).length, []);

  const curatedByHanzi = useMemo(() => {
    const map = new Map<string, (typeof ALL_VOCAB)[number]>();
    ALL_VOCAB.forEach((w) => {
      if (!map.has(w.hanzi)) map.set(w.hanzi, w);
    });
    return map;
  }, []);

  useEffect(() => {
    if (dictMode !== 'official') return;
    let active = true;
    const keysToLoad = officialLevel === 'all' ? [...LEVEL_KEYS] : [officialLevel];
    const missing = keysToLoad.filter((k) => !officialCache.has(k));

    if (missing.length === 0) {
      queueMicrotask(() => {
        if (!active) return;
        const merged = keysToLoad.flatMap((k) => officialCache.get(k) ?? []);
        setOfficialWords(merged);
        setOfficialLoading(false);
        setOfficialError(null);
      });
      return () => {
        active = false;
      };
    }

    queueMicrotask(() => {
      if (!active) return;
      setOfficialLoading(true);
      setOfficialError(null);
    });

    Promise.all(
      missing.map(async (k) => {
        const res = await fetch(`/hsk-syllabus/level-${k}.json`);
        if (!res.ok) throw new Error(`تعذّر تحميل كلمات مستوى HSK ${k}.`);
        const json = (await res.json()) as { words: Omit<OfficialSyllabusWord, 'levelKey'>[] };
        const tagged = json.words.map((w) => ({ ...w, levelKey: k }));
        officialCache.set(k, tagged);
      })
    )
      .then(() => {
        if (!active) return;
        const merged = keysToLoad.flatMap((k) => officialCache.get(k) ?? []);
        setOfficialWords(merged);
        setOfficialLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setOfficialError(err instanceof Error ? err.message : 'خطأ أثناء تحميل المعجم الرسمي.');
        setOfficialLoading(false);
      });

    return () => {
      active = false;
    };
  }, [dictMode, officialLevel]);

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

  const filteredOfficialWords = useMemo(() => {
    if (dictMode !== 'official') return [];
    const q = query.trim().toLowerCase();
    if (!q) return officialWords;
    const qNorm = normalizePinyin(q);
    return officialWords.filter((w) => {
      const ar = curatedByHanzi.get(w.hanzi)?.arabic.toLowerCase() ?? '';
      return (
        w.hanzi.includes(q) ||
        w.officialForm.includes(q) ||
        w.id.toLowerCase().includes(q) ||
        w.pinyin.toLowerCase().includes(q) ||
        (qNorm.length > 0 && normalizePinyin(w.pinyin).includes(qNorm)) ||
        (w.en && w.en.toLowerCase().includes(q)) ||
        (ar && ar.includes(q))
      );
    });
  }, [dictMode, officialWords, query, curatedByHanzi]);

  const selectedWord =
    filteredWords.find((w) => w.id === selectedId) ?? filteredWords[0] ?? ALL_VOCAB[0];
  const isSaved = data.savedWords.includes(selectedWord.id);

  const selectedOfficial =
    filteredOfficialWords.find((w) => w.id === selectedOfficialId) ?? filteredOfficialWords[0] ?? null;
  const selectedOfficialCurated = selectedOfficial ? curatedByHanzi.get(selectedOfficial.hanzi) : undefined;

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#1D7A63]">
            القاموس الذكي · المعيار العالمي الرسمي HSK 3.0 (GF0025-2021)
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1">القاموس الذكي الفوري</h1>
          <p className="text-sm text-[#57534E] mt-1">
            ابحث بالهانزي أو Pinyin (بدون علامات نغمات) أو المعرف الرسمي أو بالعربية عبر 11,092 كلمة.
          </p>
        </div>
        <ToneLegend />
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-[#F3EDE3] border border-[#E7E0D5]">
        <button
          type="button"
          onClick={() => setDictMode('curated')}
          className={`flex-1 min-w-[200px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all ${
            dictMode === 'curated' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E] hover:text-[#1C1917]'
          }`}
        >
          <Bookmark className="h-4 w-4 text-[#C83E2B]" />
          <span>المعجم العربي المفصّل ({ALL_VOCAB.length} كلمة)</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setDictMode('official');
            setVisibleLimit(80);
          }}
          className={`flex-1 min-w-[220px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all ${
            dictMode === 'official' ? 'bg-white text-[#1D7A63] shadow-sm' : 'text-[#57534E] hover:text-[#1C1917]'
          }`}
        >
          <Database className="h-4 w-4 text-[#1D7A63]" />
          <span>المستودع الرسمي الشامل HSK 1–9 (11,092 كلمة)</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="paper-card p-4 bg-white space-y-3">
        <div className="relative">
          <Search className="h-5 w-5 text-[#78716C] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleLimit(80);
            }}
            placeholder={
              dictMode === 'official'
                ? 'ابحث في 11,092 كلمة: مثال 安排 أو anpai أو L3-0002 أو ماء...'
                : 'مثال: ماء  أو  nihao  أو  你好  أو  L1-0001...'
            }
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

        {dictMode === 'curated' ? (
          <>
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
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: 'الكل (11,092)' },
                { id: '1', label: 'HSK 1' },
                { id: '2', label: 'HSK 2' },
                { id: '3', label: 'HSK 3' },
                { id: '4', label: 'HSK 4' },
                { id: '5', label: 'HSK 5' },
                { id: '6', label: 'HSK 6' },
                { id: '7-9', label: 'HSK 7–9' },
              ].map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => {
                    setOfficialLevel(lvl.id);
                    setVisibleLimit(80);
                    setSelectedOfficialId(null);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                    officialLevel === lvl.id
                      ? 'bg-[#1D7A63] text-white'
                      : 'bg-[#FAF7F2] text-[#57534E] border border-[#E7E0D5] hover:border-[#1D7A63]'
                  }`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>
            <span className="text-xs font-semibold text-[#78716C]">
              النتائج: {filteredOfficialWords.length.toLocaleString('en-US')}
            </span>
          </div>
        )}
      </div>

      {/* CURATED MASTER / DETAIL */}
      {dictMode === 'curated' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 paper-card p-3 bg-white max-h-[600px] overflow-y-auto space-y-1.5">
            {filteredWords.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#78716C]">
                لا توجد نتائج مطابقة لـ «{query}». جرّب المستودع الرسمي الشامل (11,092 كلمة) بالأعلى!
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
                <PracticeRecorderButton
                  lessonId="dictionary"
                  hanzi={selectedWord.hanzi}
                  pinyin={selectedWord.pinyin}
                  arabic={selectedWord.arabic}
                  tones={selectedWord.tones}
                  kind="word"
                />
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
      )}

      {/* OFFICIAL 11,092-WORD MASTER / DETAIL */}
      {dictMode === 'official' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 paper-card p-3 bg-white max-h-[620px] overflow-y-auto space-y-1.5">
            {officialLoading ? (
              <div className="p-10 text-center text-sm text-[#78716C]">
                جارٍ تحميل مفردات HSK 3.0 الرسمية...
              </div>
            ) : officialError ? (
              <div className="p-8 text-center text-sm text-[#C83E2B]">{officialError}</div>
            ) : filteredOfficialWords.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#78716C]">
                لا توجد نتائج مطابقة لـ «{query}». جرّب البحث بالهانزي أو Pinyin بدون نغمات أو المعرف (مثل L3-0002).
              </div>
            ) : (
              <>
                {filteredOfficialWords.slice(0, visibleLimit).map((w) => {
                  const active = selectedOfficial?.id === w.id;
                  const curated = curatedByHanzi.get(w.hanzi);
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setSelectedOfficialId(w.id)}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-right flex items-center justify-between gap-3 transition-all cursor-pointer ${
                        active
                          ? 'bg-[#E8F4F0]/75 border-[#1D7A63]'
                          : 'bg-transparent border-transparent hover:bg-[#FAF7F2]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-zh text-2xl font-bold text-[#1C1917] shrink-0">{w.hanzi}</span>
                        <div className="min-w-0">
                          <p dir="ltr" className="text-xs font-bold text-[#1D7A63] text-right truncate">{w.pinyin}</p>
                          <p className="text-xs text-[#57534E] truncate">
                            {curated ? curated.arabic : w.en || 'مفردة رسمية في معيار GF0025-2021'}
                          </p>
                        </div>
                      </div>
                      <span dir="ltr" className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#F3EDE3] text-[#57534E] shrink-0">
                        HSK {w.levelKey}
                      </span>
                    </button>
                  );
                })}
                {filteredOfficialWords.length > visibleLimit && (
                  <button
                    type="button"
                    onClick={() => setVisibleLimit((v) => v + 80)}
                    className="w-full py-2.5 mt-2 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-xs font-bold text-[#1C1917] hover:border-[#1D7A63] cursor-pointer"
                  >
                    عرض المزيد ({filteredOfficialWords.length - visibleLimit} كلمة متبقية)
                  </button>
                )}
              </>
            )}
          </div>

          <div className="lg:col-span-6 paper-card p-6 bg-white space-y-5 h-fit sticky top-20">
            {selectedOfficial ? (
              <>
                <div className="flex items-start justify-between gap-4 border-b border-[#E7E0D5] pb-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#78716C] mb-2">
                      <span className="px-2 py-0.5 rounded bg-[#E8F4F0] text-[#1D7A63] font-bold">
                        HSK {selectedOfficial.levelKey}
                      </span>
                      <span dir="ltr" className="px-2 py-0.5 rounded bg-[#EFF6FF] text-[#1D4ED8] font-bold">
                        {selectedOfficial.id}
                      </span>
                      {selectedOfficial.pos && (
                        <span className="px-2 py-0.5 rounded bg-[#F3EDE3] text-[#57534E] font-semibold">
                          {selectedOfficial.pos}
                        </span>
                      )}
                    </div>
                    <p className="font-zh text-5xl sm:text-6xl font-bold text-[#1C1917]">{selectedOfficial.hanzi}</p>
                    <p dir="ltr" className="text-xl font-bold text-[#1D7A63] text-right mt-1.5">
                      {selectedOfficial.pinyin}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakChinese(selectedOfficial.hanzi)}
                      className="h-11 w-11 rounded-xl bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center hover:bg-[#C83E2B] hover:text-white cursor-pointer"
                      aria-label="نطق الكلمة"
                    >
                      <Volume2 className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => speakChinese(selectedOfficial.hanzi, { slow: true })}
                      className="h-11 w-11 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E] flex items-center justify-center hover:bg-[#F3EDE3] cursor-pointer"
                      aria-label="نطق بطيء"
                    >
                      <Turtle className="h-5 w-5" />
                    </button>
                    <PracticeRecorderButton
                      lessonId={`hsk${selectedOfficial.levelKey}-dict`}
                      hanzi={selectedOfficial.hanzi}
                      pinyin={selectedOfficial.pinyin}
                      arabic={selectedOfficialCurated?.arabic ?? selectedOfficial.en ?? ''}
                      kind="word"
                    />
                  </div>
                </div>

                {selectedOfficialCurated ? (
                  <div className="space-y-3">
                    <div>
                      <h2 className="text-2xl font-bold text-[#1C1917]">{selectedOfficialCurated.arabic}</h2>
                      <p dir="ltr" className="text-sm text-[#78716C] text-right">{selectedOfficialCurated.english}</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-1">
                      <p dir="ltr" className="font-zh text-lg font-bold text-[#1C1917] text-right">
                        {selectedOfficialCurated.example.hanzi}
                      </p>
                      <p dir="ltr" className="text-xs text-[#78716C] text-right">{selectedOfficialCurated.example.pinyin}</p>
                      <p className="text-sm text-[#57534E]">{selectedOfficialCurated.example.arabic}</p>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] text-sm text-[#57534E] leading-relaxed space-y-1">
                    {selectedOfficial.en ? (
                      <>
                        <p className="text-xs font-bold text-[#1D7A63]">المعنى المرجعي (CC-CEDICT):</p>
                        <p dir="ltr" className="text-base font-bold text-[#1C1917] text-right">{selectedOfficial.en}</p>
                      </>
                    ) : (
                      <p>
                        هذه المفردة مُدرجة رسمياً ضمن قائمة معيار <strong>HSK 3.0 (GF0025-2021)</strong> لمستوى <strong>HSK {selectedOfficial.levelKey}</strong>. يمكنك الاستماع لنطقها الطبيعي والبطيء أو التدرب على رسم رموزها.
                      </p>
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#78716C]">استعراض وكتابة الرموز في الاستوديو:</p>
                  <div className="flex flex-wrap gap-2">
                    {Array.from(selectedOfficial.hanzi)
                      .filter((ch) => /[\u4e00-\u9fff]/.test(ch))
                      .map((ch, idx) => (
                        <Link
                          key={`${ch}-${idx}`}
                          href={`/characters?char=${encodeURIComponent(ch)}`}
                          className="px-3.5 py-2 rounded-xl bg-white border border-[#E7E0D5] hover:border-[#1D7A63] flex items-center gap-2 transition-colors"
                        >
                          <span className="font-zh text-2xl font-bold text-[#1C1917]">{ch}</span>
                          <PenTool className="h-3.5 w-3.5 text-[#1D7A63]" />
                        </Link>
                      ))}
                  </div>
                </div>
              </>
            ) : (
              <p className="text-sm text-[#78716C] text-center py-8">اختر أي كلمة من القائمة لاستعراض تفاصيلها.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
