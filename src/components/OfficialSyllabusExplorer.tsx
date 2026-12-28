'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  PenTool,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import { speakChinese } from '@/lib/audio';
import { HanziStrokePad } from '@/components/HanziStrokePad';

interface SyllabusWord {
  id: string;
  hanzi: string;
  officialForm: string;
  pinyin: string;
  pos: string;
  en: string;
}

interface SyllabusChar {
  char: string;
  traditional: string;
  writingLevel: string;
  strokes: number;
  examples: string;
}

interface SyllabusGrammar {
  no: string;
  group: string;
  category: string;
  details: string;
  content: string;
}

interface SyllabusPayload {
  level: string;
  words: SyllabusWord[];
  chars: SyllabusChar[];
  grammar: SyllabusGrammar[];
}

interface OfficialSyllabusExplorerProps {
  levelKey: '2' | '3' | '4' | '5' | '6' | '7-9';
  grammarVideoId?: string;
  grammarVideoTitle?: string;
  grammarVideoChannel?: string;
}

export function OfficialSyllabusExplorer({
  levelKey,
  grammarVideoId,
  grammarVideoTitle,
  grammarVideoChannel,
}: OfficialSyllabusExplorerProps) {
  const [payload, setPayload] = useState<SyllabusPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [tab, setTab] = useState<'words' | 'chars' | 'grammar'>('words');
  const [query, setQuery] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(60);
  const [selectedChar, setSelectedChar] = useState<SyllabusChar | null>(null);
  const [showVideo, setShowVideo] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/hsk-syllabus/level-${levelKey}.json`)
      .then((res) => {
        if (!res.ok) throw new Error('تعذر تحميل القائمة الرسمية.');
        return res.json() as Promise<SyllabusPayload>;
      })
      .then((json) => {
        if (!active) return;
        setPayload(json);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'خطأ في التحميل');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [levelKey]);

  const q = query.trim().toLowerCase();

  const filteredWords = useMemo(() => {
    if (!payload) return [];
    if (!q) return payload.words;
    return payload.words.filter(
      (w) =>
        w.hanzi.includes(q) ||
        w.pinyin.toLowerCase().includes(q) ||
        w.en.toLowerCase().includes(q) ||
        w.id.toLowerCase().includes(q)
    );
  }, [payload, q]);

  const filteredChars = useMemo(() => {
    if (!payload) return [];
    if (!q) return payload.chars;
    return payload.chars.filter(
      (c) => c.char.includes(q) || c.examples.includes(q) || c.traditional.includes(q)
    );
  }, [payload, q]);

  const filteredGrammar = useMemo(() => {
    if (!payload) return [];
    if (!q) return payload.grammar;
    return payload.grammar.filter(
      (g) =>
        g.group.includes(q) ||
        g.category.includes(q) ||
        g.details.includes(q) ||
        g.content.includes(q)
    );
  }, [payload, q]);

  if (loading) {
    return (
      <div className="paper-card p-8 bg-white text-center text-sm text-[#78716C]">
        جارٍ تحميل القائمة الرسمية المعتمدة (GF0025-2021) لمستوى HSK {levelKey}...
      </div>
    );
  }

  if (error || !payload) {
    return (
      <div className="paper-card p-8 bg-white text-center text-sm text-[#C83E2B]">
        {error ?? 'تعذّر تحميل بيانات المستوى.'}
      </div>
    );
  }

  return (
    <section className="paper-card p-5 sm:p-6 bg-white space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E0D5] pb-4">
        <div>
          <h2 className="text-lg font-bold text-[#1C1917]">
            المستودع الرسمي الكامل لـ HSK {levelKey} (GF0025-2021)
          </h2>
          <p className="text-xs text-[#78716C] mt-0.5">
            تصفّح واستمع لكل الكلمات ({payload.words.length})، الرموز ({payload.chars.length})، ونقاط القواعد ({payload.grammar.length}) الرسمية لهذا المستوى.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#F3EDE3] border border-[#E7E0D5]">
          <button
            type="button"
            onClick={() => {
              setTab('words');
              setVisibleLimit(60);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              tab === 'words' ? 'bg-[#1C1917] text-white' : 'text-[#57534E]'
            }`}
          >
            الكلمات ({payload.words.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('chars');
              setVisibleLimit(60);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              tab === 'chars' ? 'bg-[#1C1917] text-white' : 'text-[#57534E]'
            }`}
          >
            الرموز ({payload.chars.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('grammar');
              setVisibleLimit(100);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              tab === 'grammar' ? 'bg-[#1C1917] text-white' : 'text-[#57534E]'
            }`}
          >
            القواعد ({payload.grammar.length})
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="h-4 w-4 text-[#78716C] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث بالرمز الصيني أو Pinyin أو المعنى..."
          className="w-full pr-10 pl-9 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-sm focus:outline-none focus:border-[#C83E2B]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#78716C] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* WORDS TAB */}
      {tab === 'words' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {filteredWords.slice(0, visibleLimit).map((w) => (
              <div
                key={w.id}
                className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] flex items-center justify-between gap-3 hover:border-[#C83E2B]"
              >
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="font-zh text-lg font-bold text-[#1C1917]">{w.hanzi}</span>
                    <span dir="ltr" className="text-xs font-semibold text-[#C83E2B]">{w.pinyin}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-[#57534E] mt-0.5">
                    <span className="px-1.5 py-0.5 rounded bg-white border border-[#E7E0D5] text-[10px]">
                      {w.pos || 'عبارة'}
                    </span>
                    <span className="truncate" dir="ltr">{w.en || w.officialForm}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => speakChinese(w.hanzi)}
                  className="h-9 w-9 rounded-xl bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center shrink-0 hover:bg-[#C83E2B] hover:text-white cursor-pointer"
                  aria-label="نطق الكلمة"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          {filteredWords.length > visibleLimit && (
            <button
              type="button"
              onClick={() => setVisibleLimit((v) => v + 80)}
              className="w-full py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-xs font-bold text-[#1C1917] hover:bg-[#F3EDE3] cursor-pointer"
            >
              عرض المزيد ({filteredWords.length - visibleLimit} كلمة متبقية)
            </button>
          )}
        </div>
      )}

      {/* CHARS TAB */}
      {tab === 'chars' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
            {filteredChars.slice(0, visibleLimit).map((c) => (
              <button
                key={c.char}
                type="button"
                onClick={() => setSelectedChar(c)}
                className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] hover:border-[#C83E2B] text-center cursor-pointer transition-all"
              >
                <p className="font-zh text-2xl font-bold text-[#1C1917]">{c.char}</p>
                <p className="text-[10px] text-[#78716C] mt-0.5">{c.strokes > 0 ? `${c.strokes} حركة` : 'رمز'}</p>
              </button>
            ))}
          </div>

          {filteredChars.length > visibleLimit && (
            <button
              type="button"
              onClick={() => setVisibleLimit((v) => v + 100)}
              className="w-full py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-xs font-bold text-[#1C1917] hover:bg-[#F3EDE3] cursor-pointer"
            >
              عرض المزيد ({filteredChars.length - visibleLimit} رمز متبقٍ)
            </button>
          )}

          {selectedChar && (
            <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4" onClick={() => setSelectedChar(null)}>
              <div
                className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 border border-[#E7E0D5] shadow-xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-[#1D7A63]">HSK {levelKey} · {selectedChar.strokes} حركات</p>
                    <h3 className="font-zh text-3xl font-bold text-[#1C1917]">{selectedChar.char}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakChinese(selectedChar.char, { slow: true })}
                      className="p-2 rounded-xl bg-[#FBECE9] text-[#C83E2B] cursor-pointer"
                      aria-label="نطق الرمز"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedChar(null)}
                      className="p-2 rounded-xl bg-[#FAF7F2] text-[#57534E] cursor-pointer"
                      aria-label="إغلاق"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                {levelKey === '2' && (
                  <div className="flex justify-center">
                    <HanziStrokePad char={selectedChar.char} size={220} />
                  </div>
                )}
                {levelKey !== '2' && (
                  <p className="text-xs text-[#57534E] bg-[#FAF7F2] p-3 rounded-xl flex items-center gap-2">
                    <PenTool className="h-4 w-4 text-[#C83E2B] shrink-0" />
                    <span>الرمز التقليدي: <span className="font-zh font-bold">{selectedChar.traditional}</span> · مستوى الكتابة اليدوية: {selectedChar.writingLevel || 'قراءة'}</span>
                  </p>
                )}
                {selectedChar.examples && (
                  <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5]">
                    <p className="text-[11px] font-bold text-[#78716C] mb-1">أمثلة استخدام رسمية:</p>
                    <p className="font-zh text-sm text-[#1C1917]">{selectedChar.examples}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* GRAMMAR TAB */}
      {tab === 'grammar' && (
        <div className="space-y-4">
          {grammarVideoId && (
            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-[#C83E2B]">فيديو شرح قواعد HSK {levelKey} بالعربي</p>
                  <p className="text-sm font-bold text-[#1C1917]">{grammarVideoTitle}</p>
                  <p className="text-xs text-[#78716C]">{grammarVideoChannel}</p>
                </div>
                {!showVideo && (
                  <button
                    type="button"
                    onClick={() => setShowVideo(true)}
                    className="px-4 py-2 rounded-xl bg-[#C83E2B] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <BookOpen className="h-4 w-4" />
                    <span>تشغيل الفيديو هنا</span>
                  </button>
                )}
              </div>
              {showVideo && (
                <div className="aspect-video w-full rounded-xl overflow-hidden bg-black">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${grammarVideoId}`}
                    title={grammarVideoTitle ?? `HSK ${levelKey} Arabic grammar`}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              )}
            </div>
          )}

          <div className="space-y-2.5">
            {filteredGrammar.slice(0, visibleLimit).map((g, i) => (
              <div key={`${g.no}-${i}`} className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-2 py-0.5 rounded bg-[#1C1917] text-white font-bold">#{g.no}</span>
                  <span className="font-zh font-bold text-[#1D7A63]">{g.group} · {g.category}</span>
                  {g.details && <span className="font-zh text-[#57534E]">{g.details}</span>}
                </div>
                {g.content && <p className="font-zh text-sm text-[#1C1917] pt-1">{g.content}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
