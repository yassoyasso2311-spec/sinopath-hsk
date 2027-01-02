'use client';

import React, { useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  GraduationCap,
  MessageCircle,
  Palette,
  Play,
  Turtle,
  Volume2,
} from 'lucide-react';
import { DIALOGUES, IMMERSION_PACKS } from '@/data/immersion';
import { speakChinese } from '@/lib/audio';
import { useFocus } from '@/lib/focus';
import { usePlecoPopup } from '@/components/PlecoPopup';
import { getToneColor, ToneLegend } from '@/components/ToneText';
import { PracticeRecorderButton } from '@/components/PracticeRecorderModal';
import type { ClickableToken } from '@/types/learning';

export default function ImmersionPage() {
  const { openWordById, openByHanzi } = usePlecoPopup();
  const { bindLessonContext } = useFocus();
  const [tab, setTab] = useState<'sentences' | 'dialogues'>('sentences');

  useEffect(() => {
    queueMicrotask(() => {
      bindLessonContext({ label: 'الانغماس والمحادثة اليومية', hskLevel: 1 }, false);
    });
  }, [bindLessonContext]);
  const [showPinyin, setShowPinyin] = useState(true);
  const [showArabic, setShowArabic] = useState(true);
  const [toneColors, setToneColors] = useState(true);
  const [slowMode, setSlowMode] = useState(false);
  const [activePackId, setActivePackId] = useState(IMMERSION_PACKS[0].id);
  const [activeDialogueId, setActiveDialogueId] = useState(DIALOGUES[0].id);
  const [playingLineIdx, setPlayingLineIdx] = useState<number | null>(null);

  const activePack = IMMERSION_PACKS.find((p) => p.id === activePackId) ?? IMMERSION_PACKS[0];
  const activeDialogue = DIALOGUES.find((d) => d.id === activeDialogueId) ?? DIALOGUES[0];

  const handleTokenClick = (tok: ClickableToken) => {
    if (tok.isPunctuation) return;
    if (tok.wordId) openWordById(tok.wordId);
    else openByHanzi(tok.hanzi, tok.pinyin, tok.tone);
  };

  const playFullDialogue = () => {
    const lines = activeDialogue.lines;
    const playAt = (index: number) => {
      if (index >= lines.length) {
        setPlayingLineIdx(null);
        return;
      }
      setPlayingLineIdx(index);
      speakChinese(lines[index].fullText, {
        slow: slowMode,
        onEnd: () => {
          window.setTimeout(() => playAt(index + 1), 350);
        },
      });
    };
    playAt(0);
  };

  const renderTokens = (tokens: ClickableToken[]) => (
    <div dir="ltr" className="flex flex-wrap items-end gap-x-1 gap-y-2 leading-none">
      {tokens.map((tok, i) => {
        if (tok.isPunctuation) {
          return (
            <span key={i} className="font-zh text-2xl sm:text-3xl text-[#78716C] pb-0.5">
              {tok.hanzi}
            </span>
          );
        }
        return (
          <button
            key={i}
            type="button"
            onClick={() => handleTokenClick(tok)}
            className="flex flex-col items-center px-1.5 py-1 rounded-lg hover:bg-[#FBECE9]/70 transition-colors cursor-pointer group"
            title="اضغط لفتح بطاقة القاموس الفوري"
          >
            {showPinyin && (
              <span className="text-[11px] font-medium text-[#78716C] group-hover:text-[#C83E2B] mb-1">
                {tok.pinyin}
              </span>
            )}
            <span
              className="font-zh text-2xl sm:text-3xl font-bold"
              style={{ color: toneColors ? getToneColor(tok.tone) : '#1C1917' }}
            >
              {tok.hanzi}
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#1D4ED8]">مقتبس من Immersive Chinese + Talk Chineasy</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1">الانغماس التدريجي والمحادثات</h1>
          <p className="text-sm text-[#57534E] mt-1">
            اخفِ الـ Pinyin والترجمة لتختبر قراءتك الحقيقية، واضغط على أي كلمة لفتح القاموس الفوري!
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#F3EDE3] border border-[#E7E0D5] self-start">
          <button
            type="button"
            onClick={() => setTab('sentences')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
              tab === 'sentences' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'
            }`}
          >
            <GraduationCap className="h-4 w-4" />
            <span>جمل i+1</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('dialogues')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
              tab === 'dialogues' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'
            }`}
          >
            <MessageCircle className="h-4 w-4" />
            <span>المحادثات اليومية</span>
          </button>
        </div>
      </div>

      {/* Live Reading Controls Toolbar */}
      <div className="paper-card p-3.5 sm:p-4 bg-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPinyin((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              showPinyin ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-[#FAF7F2] text-[#57534E] border-[#E7E0D5]'
            }`}
          >
            {showPinyin ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span>Pinyin</span>
          </button>
          <button
            type="button"
            onClick={() => setShowArabic((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              showArabic ? 'bg-[#1D7A63] text-white border-[#1D7A63]' : 'bg-[#FAF7F2] text-[#57534E] border-[#E7E0D5]'
            }`}
          >
            {showArabic ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span>الترجمة العربية</span>
          </button>
          <button
            type="button"
            onClick={() => setToneColors((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              toneColors ? 'bg-[#FBECE9] text-[#C83E2B] border-[#C83E2B]/30' : 'bg-[#FAF7F2] text-[#57534E] border-[#E7E0D5]'
            }`}
          >
            <Palette className="h-3.5 w-3.5" />
            <span>ألوان النغمات</span>
          </button>
          <button
            type="button"
            onClick={() => setSlowMode((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              slowMode ? 'bg-[#FBF2E6] text-[#B45309] border-[#D9822B]/30' : 'bg-[#FAF7F2] text-[#57534E] border-[#E7E0D5]'
            }`}
          >
            <Turtle className="h-3.5 w-3.5" />
            <span>{slowMode ? 'صوت بطيء' : 'سرعة طبيعية'}</span>
          </button>
        </div>

        <ToneLegend />
      </div>

      {/* Tab 1: Graded i+1 Sentences */}
      {tab === 'sentences' && (
        <div className="space-y-5">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {IMMERSION_PACKS.map((pack) => (
              <button
                key={pack.id}
                type="button"
                onClick={() => setActivePackId(pack.id)}
                className={`shrink-0 px-4 py-2 rounded-xl border text-xs sm:text-sm font-semibold cursor-pointer transition-all ${
                  activePackId === pack.id
                    ? 'bg-[#C83E2B] text-white border-[#C83E2B]'
                    : 'bg-white text-[#57534E] border-[#E7E0D5] hover:border-[#C83E2B]'
                }`}
              >
                {pack.levelTag}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <div className="px-1">
              <h2 className="text-lg font-bold text-[#1C1917]">{activePack.titleAr}</h2>
              <p className="text-xs sm:text-sm text-[#78716C]">{activePack.subtitleAr}</p>
            </div>

            {activePack.sentences.map((sent, idx) => (
              <div key={sent.id} className="paper-card p-5 bg-white space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] font-bold text-[#78716C] block mb-2">
                      جملة {idx + 1} · اضغط على أي كلمة للشرح الفوري
                    </span>
                    {renderTokens(sent.tokens)}
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakChinese(sent.fullText, { slow: slowMode })}
                      className="h-10 w-10 rounded-xl bg-[#FBECE9] text-[#C83E2B] flex items-center justify-center hover:bg-[#C83E2B] hover:text-white transition-colors cursor-pointer"
                      aria-label="تشغيل الجملة"
                    >
                      <Volume2 className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => speakChinese(sent.fullText, { slow: true })}
                      className="h-9 w-10 rounded-xl bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E] flex items-center justify-center hover:bg-[#F3EDE3] transition-colors cursor-pointer"
                      aria-label="تشغيل بطيء"
                    >
                      <Turtle className="h-4 w-4" />
                    </button>
                    <PracticeRecorderButton
                      lessonId="immersion"
                      hanzi={sent.fullText}
                      pinyin={sent.tokens.filter((t) => !t.isPunctuation).map((t) => t.pinyin).join(' ')}
                      arabic={sent.arabic}
                      kind="sentence"
                    />
                  </div>
                </div>

                {showArabic && (
                  <p className="text-sm sm:text-base font-medium text-[#57534E] pt-3 border-t border-[#E7E0D5]">
                    {sent.arabic}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Real-life Spoken Dialogues (Talk Chineasy) */}
      {tab === 'dialogues' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-2.5">
            {DIALOGUES.map((dlg) => {
              const active = activeDialogueId === dlg.id;
              return (
                <button
                  key={dlg.id}
                  type="button"
                  onClick={() => {
                    setActiveDialogueId(dlg.id);
                    setPlayingLineIdx(null);
                  }}
                  className={`w-full p-4 rounded-2xl border text-right transition-all cursor-pointer ${
                    active
                      ? 'bg-[#1C1917] text-white border-[#1C1917]'
                      : 'bg-white text-[#1C1917] border-[#E7E0D5] hover:border-[#C83E2B]'
                  }`}
                >
                  <p dir="ltr" className={`font-zh text-sm font-bold text-right ${active ? 'text-[#FDE68A]' : 'text-[#C83E2B]'}`}>
                    {dlg.titleZh}
                  </p>
                  <p className="text-sm font-bold mt-0.5">{dlg.titleAr}</p>
                  <p className={`text-xs mt-1 ${active ? 'text-white/70' : 'text-[#78716C]'}`}>{dlg.settingAr}</p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 paper-card p-5 sm:p-6 bg-white space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E0D5] pb-4">
              <div>
                <h2 className="text-xl font-bold text-[#1C1917]">{activeDialogue.titleAr}</h2>
                <p className="text-xs text-[#78716C] mt-0.5">{activeDialogue.settingAr}</p>
              </div>
              <button
                type="button"
                onClick={playFullDialogue}
                className="px-4 py-2.5 rounded-xl bg-[#C83E2B] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#A63020] cursor-pointer seal-shadow"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>تشغيل الحوار كاملاً</span>
              </button>
            </div>

            <div className="space-y-4">
              {activeDialogue.lines.map((line, i) => {
                const isActiveLine = playingLineIdx === i;
                return (
                  <div
                    key={i}
                    className={`p-4 rounded-2xl border transition-all ${
                      line.role === 'a'
                        ? 'bg-[#FAF7F2] border-[#E7E0D5] ml-4 sm:ml-10'
                        : 'bg-[#E8F4F0]/55 border-[#1D7A63]/20 mr-4 sm:mr-10'
                    } ${isActiveLine ? 'ring-2 ring-[#C83E2B]/40' : ''}`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold text-[#57534E]">
                        {line.speakerAr} <span className="font-zh text-[#78716C]">({line.speaker})</span>
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => speakChinese(line.fullText, { slow: slowMode })}
                          className="p-1.5 rounded-lg bg-white border border-[#E7E0D5] text-[#C83E2B] hover:bg-[#C83E2B] hover:text-white transition-colors cursor-pointer"
                          aria-label="نطق الجملة"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                        <PracticeRecorderButton
                          lessonId={activeDialogue.id}
                          hanzi={line.fullText}
                          pinyin={line.tokens.filter((t) => !t.isPunctuation).map((t) => t.pinyin).join(' ')}
                          arabic={line.arabic}
                          kind="dialogue"
                          size="sm"
                        />
                      </div>
                    </div>
                    {renderTokens(line.tokens)}
                    {showArabic && (
                      <p className="text-sm text-[#57534E] mt-2.5 pt-2 border-t border-[#E7E0D5]/70">
                        {line.arabic}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="p-4 rounded-2xl bg-[#FBF2E6] border border-[#D9822B]/25 text-sm">
              <strong className="text-[#B45309]">ملاحظة ثقافية (Talk Chineasy): </strong>
              <span className="text-[#57534E]">{activeDialogue.culturalTipAr}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
