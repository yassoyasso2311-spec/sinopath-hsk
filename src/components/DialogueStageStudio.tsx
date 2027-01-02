'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Lightbulb,
  MessageSquare,
  Play,
  Square,
  Turtle,
  Users,
  Volume2,
} from 'lucide-react';
import type { LessonDialogue } from '@/types/learning';
import { speakChinese } from '@/lib/audio';
import { usePlecoPopup } from '@/components/PlecoPopup';
import { PracticeRecorderButton } from '@/components/PracticeRecorderModal';

interface DialogueStageStudioProps {
  lessonId?: string;
  dialogue: LessonDialogue;
  onCompleteStage?: () => void;
}

export function DialogueStageStudio({ lessonId = 'dialogue', dialogue, onCompleteStage }: DialogueStageStudioProps) {
  const { openByHanzi } = usePlecoPopup();

  const [showPinyin, setShowPinyin] = useState(true);
  const [showArabic, setShowArabic] = useState(true);
  const [rolePlayMode, setRolePlayMode] = useState(false);
  const [revealedLines, setRevealedLines] = useState<Record<number, boolean>>({});
  const [playingIdx, setPlayingIdx] = useState<number | null>(null);
  const [markedDone, setMarkedDone] = useState(false);
  const [interacted, setInteracted] = useState(false);

  const playRunRef = useRef(0);

  useEffect(() => {
    return () => {
      playRunRef.current += 1;
    };
  }, []);

  const stopPlayback = () => {
    playRunRef.current += 1;
    setPlayingIdx(null);
  };

  const handlePlayAll = async () => {
    setInteracted(true);
    if (playingIdx !== null) {
      stopPlayback();
      return;
    }
    const runId = ++playRunRef.current;
    for (let i = 0; i < dialogue.lines.length; i += 1) {
      if (playRunRef.current !== runId) break;
      setPlayingIdx(i);
      speakChinese(dialogue.lines[i].hanzi);
      const waitMs = Math.max(2200, dialogue.lines[i].hanzi.length * 360);
      await new Promise((resolve) => setTimeout(resolve, waitMs));
    }
    if (playRunRef.current === runId) {
      setPlayingIdx(null);
    }
  };

  const toggleRevealLine = (idx: number) => {
    setInteracted(true);
    setRevealedLines((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="space-y-5">
      {/* Header Controls */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D5] space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#1D7A63]">
              <MessageSquare className="h-4 w-4" />
              <span>{dialogue.settingAr}</span>
            </div>
            <h3 className="text-lg font-bold text-[#1C1917] flex items-center gap-2 flex-wrap mt-1">
              <span>{dialogue.titleAr}</span>
              <span dir="ltr" className="font-zh text-base text-[#C83E2B]">
                {dialogue.titleZh}
              </span>
            </h3>
          </div>

          <button
            type="button"
            onClick={handlePlayAll}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors ${
              playingIdx !== null
                ? 'bg-[#C83E2B] text-white'
                : 'bg-[#1D7A63] text-white hover:bg-[#166250]'
            }`}
          >
            {playingIdx !== null ? (
              <>
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>إيقاف التشغيل</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>تشغيل الحوار كاملاً</span>
              </>
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              setInteracted(true);
              setRolePlayMode((v) => !v);
              setRevealedLines({});
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer ${
              rolePlayMode
                ? 'bg-[#C83E2B] text-white border-[#C83E2B]'
                : 'bg-white text-[#57534E] border-[#E7E0D5]'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>{rolePlayMode ? 'تمثيل الدور: مفعّل (دورك = ب)' : 'وضع تمثيل الدور (Role-Play)'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPinyin((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1 cursor-pointer ${
              showPinyin ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-white text-[#57534E] border-[#E7E0D5]'
            }`}
          >
            {showPinyin ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span>Pinyin</span>
          </button>

          <button
            type="button"
            onClick={() => setShowArabic((v) => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1 cursor-pointer ${
              showArabic ? 'bg-[#1D7A63] text-white border-[#1D7A63]' : 'bg-white text-[#57534E] border-[#E7E0D5]'
            }`}
          >
            {showArabic ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span>العربية</span>
          </button>
        </div>
      </div>

      {/* Chat Bubbles */}
      <div className="space-y-3">
        {dialogue.lines.map((line, idx) => {
          const isA = line.role === 'a';
          const isPlaying = playingIdx === idx;
          const hiddenForRolePlay = rolePlayMode && !isA && !revealedLines[idx];

          return (
            <div
              key={`${line.hanzi}-${idx}`}
              className={`flex ${isA ? 'justify-start' : 'justify-end'}`}
            >
              <div
                className={`w-full sm:max-w-[85%] rounded-2xl p-4 border transition-all space-y-2 ${
                  isPlaying
                    ? 'bg-[#FBECE9] border-[#C83E2B] ring-2 ring-[#C83E2B]/15'
                    : isA
                    ? 'bg-white border-[#E7E0D5]'
                    : 'bg-[#E8F4F0]/65 border-[#1D7A63]/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold">
                    <span
                      className={`px-2 py-0.5 rounded-md ${
                        isA ? 'bg-[#F3EDE3] text-[#1C1917]' : 'bg-[#1D7A63] text-white'
                      }`}
                    >
                      {line.speakerAr}
                    </span>
                    <span dir="ltr" className="font-zh text-[#78716C]">{line.speakerZh}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setInteracted(true);
                        speakChinese(line.hanzi);
                      }}
                      className="h-8 w-8 rounded-lg bg-[#FAF7F2] border border-[#E7E0D5] text-[#C83E2B] flex items-center justify-center hover:bg-[#C83E2B] hover:text-white cursor-pointer"
                      aria-label="نطق الجملة"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setInteracted(true);
                        speakChinese(line.hanzi, { slow: true });
                      }}
                      className="h-8 w-8 rounded-lg bg-[#FAF7F2] border border-[#E7E0D5] text-[#57534E] flex items-center justify-center hover:bg-[#F3EDE3] cursor-pointer"
                      aria-label="نطق بطيء"
                    >
                      <Turtle className="h-3.5 w-3.5" />
                    </button>
                    <PracticeRecorderButton
                      lessonId={lessonId}
                      hanzi={line.hanzi}
                      pinyin={line.pinyin}
                      arabic={line.arabic}
                      kind="dialogue"
                      size="sm"
                      onOpen={() => setInteracted(true)}
                    />
                  </div>
                </div>

                {hiddenForRolePlay ? (
                  <div className="p-3 rounded-xl bg-white/80 border border-dashed border-[#1D7A63]/40 text-center space-y-2">
                    <p className="text-xs font-semibold text-[#57534E]">
                      دورك الآن! حاول قول الرد بالصينية ({showArabic ? `«${line.arabic}»` : 'استعن بالمعنى أو اكشف الجملة'})
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <PracticeRecorderButton
                        lessonId={lessonId}
                        hanzi={line.hanzi}
                        pinyin={line.pinyin}
                        arabic={line.arabic}
                        kind="dialogue"
                        showLabel
                        label="سجّل ردّك بالصوت/الفيديو"
                        onOpen={() => setInteracted(true)}
                      />
                      <button
                        type="button"
                        onClick={() => toggleRevealLine(idx)}
                        className="px-3.5 py-1.5 rounded-lg bg-[#1D7A63] text-white text-xs font-bold cursor-pointer hover:bg-[#166250]"
                      >
                        تحدّثت دوري — اكشف الإجابة
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p dir="ltr" className="font-zh text-xl sm:text-2xl font-bold text-[#1C1917] text-right leading-relaxed">
                      {Array.from(line.hanzi).map((ch, ci) =>
                        /[\u4e00-\u9fff]/.test(ch) ? (
                          <button
                            key={`${ch}-${ci}`}
                            type="button"
                            onClick={() => openByHanzi(ch)}
                            className="hover:text-[#C83E2B] hover:underline cursor-pointer"
                            title="اضغط لفتح القاموس الفوري"
                          >
                            {ch}
                          </button>
                        ) : (
                          <span key={`p-${ci}`}>{ch}</span>
                        )
                      )}
                    </p>
                    {showPinyin && (
                      <p dir="ltr" className="text-xs font-semibold text-[#78716C] text-right">
                        {line.pinyin}
                      </p>
                    )}
                    {showArabic && (
                      <p className="text-sm text-[#57534E] pt-0.5">{line.arabic}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Cultural Tip */}
      <div className="p-4 rounded-2xl bg-[#FBF2E6] border border-[#D9822B]/30 flex items-start gap-3">
        <Lightbulb className="h-5 w-5 text-[#D9822B] shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-[#1C1917] leading-relaxed">
          <strong className="text-[#B45309]">ملاحظة ثقافية وتطبيقية: </strong>
          {dialogue.culturalTipAr}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="button"
          disabled={!interacted && !markedDone}
          onClick={() => {
            setMarkedDone(true);
            onCompleteStage?.();
          }}
          className={`px-5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition-colors ${
            markedDone
              ? 'bg-[#E8F4F0] text-[#1D7A63] border border-[#1D7A63]/30 cursor-pointer'
              : interacted
              ? 'bg-[#1D7A63] text-white hover:bg-[#166250] cursor-pointer'
              : 'bg-[#E7E0D5] text-[#78716C] cursor-not-allowed'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>
            {markedDone
              ? 'تم تسجيل ممارسة الحوار ✓'
              : interacted
              ? 'أتممت ممارسة الحوار ✓'
              : 'استمع لجملة أو فعّل تمثيل الدور أولاً'}
          </span>
        </button>
        <span className="text-xs text-[#78716C]">اضغط على أي رمز صيني لفتح بطاقة القاموس الفوري (Pleco).</span>
      </div>
    </div>
  );
}
