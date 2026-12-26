'use client';

import type { ToneNumber } from '@/types/learning';
import { TONE_META } from '@/data/pinyin';

export function getToneColor(tone: ToneNumber | number | undefined): string {
  if (tone === 1) return TONE_META[1].color;
  if (tone === 2) return TONE_META[2].color;
  if (tone === 3) return TONE_META[3].color;
  if (tone === 4) return TONE_META[4].color;
  return TONE_META[5].color;
}

interface ToneTextProps {
  text: string;
  tones?: ToneNumber[];
  colored?: boolean;
  className?: string;
}

export function ToneText({ text, tones, colored = true, className = '' }: ToneTextProps) {
  if (!colored || !tones || tones.length === 0) {
    return (
      <span dir="ltr" className={`font-zh inline-block ${className}`}>
        {text}
      </span>
    );
  }

  const chars = Array.from(text);
  return (
    <span dir="ltr" className={`font-zh inline-flex items-baseline ${className}`}>
      {chars.map((ch, idx) => {
        const tone = tones[Math.min(idx, tones.length - 1)] ?? 5;
        return (
          <span key={`${ch}-${idx}`} style={{ color: getToneColor(tone) }}>
            {ch}
          </span>
        );
      })}
    </span>
  );
}

export function ToneLegend() {
  const tones: ToneNumber[] = [1, 2, 3, 4, 5];
  const labels: Record<ToneNumber, string> = {
    1: 'نغمة 1',
    2: 'نغمة 2',
    3: 'نغمة 3',
    4: 'نغمة 4',
    5: 'محايدة',
  };
  return (
    <div className="flex flex-wrap items-center gap-3 text-xs text-[#57534E]">
      {tones.map((t) => (
        <span key={t} className="inline-flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-full inline-block"
            style={{ backgroundColor: getToneColor(t) }}
          />
          <span>{labels[t]}</span>
        </span>
      ))}
    </div>
  );
}
