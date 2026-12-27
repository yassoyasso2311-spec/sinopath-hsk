'use client';

import React from 'react';
import Link from 'next/link';
import { GraduationCap, Map, Target } from 'lucide-react';

interface PartTabsBarProps {
  active: 'focus' | 'hsk1' | 'hsk2';
}

const PARTS = [
  {
    id: 'focus' as const,
    href: '/',
    step: 'الجزء ١',
    title: 'التهيئة والتركيز',
    sub: 'بومودورو · منع التشتت · الساعات · التقويم',
    icon: Target,
  },
  {
    id: 'hsk1' as const,
    href: '/hsk1',
    step: 'الجزء ٢',
    title: 'المستوى الأول HSK 1',
    sub: '18 يوماً · 6 مراحل لكل درس',
    icon: Map,
  },
  {
    id: 'hsk2' as const,
    href: '/hsk2',
    step: 'الجزء ٣',
    title: 'المستوى الثاني HSK 2+',
    sub: 'أيام HSK 2 · خريطة HSK 3–9',
    icon: GraduationCap,
  },
];

export function PartTabsBar({ active }: PartTabsBarProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
      {PARTS.map((part) => {
        const Icon = part.icon;
        const isCurrent = active === part.id;
        return (
          <Link
            key={part.id}
            href={part.href}
            className={`px-4 py-3 rounded-2xl border transition-all flex items-center gap-3 ${
              isCurrent
                ? 'bg-[#1C1917] text-white border-[#1C1917] shadow-sm'
                : 'bg-white text-[#1C1917] border-[#E7E0D5] hover:border-[#C83E2B]'
            }`}
          >
            <div
              className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
                isCurrent ? 'bg-[#C83E2B] text-white' : 'bg-[#FAF7F2] text-[#C83E2B]'
              }`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className={`text-[10px] font-bold ${isCurrent ? 'text-[#FDE68A]' : 'text-[#78716C]'}`}>
                {part.step}
              </p>
              <p className="text-sm font-bold truncate">{part.title}</p>
              <p className={`text-[11px] truncate ${isCurrent ? 'text-white/75' : 'text-[#78716C]'}`}>
                {part.sub}
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
