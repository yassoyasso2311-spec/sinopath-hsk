'use client';

import React from 'react';
import Link from 'next/link';
import { Compass, GraduationCap, Map, Target } from 'lucide-react';

interface PartTabsBarProps {
  active: 'focus' | 'roadmap' | 'hsk1' | 'hsk2' | 'other';
}

const ITEMS = [
  {
    id: 'focus' as const,
    href: '/',
    tag: 'تهيئة مستقلة',
    title: 'التهيئة والتركيز',
    sub: 'بومودورو · منع التشتت · الساعات · التقويم',
    icon: Target,
  },
  {
    id: 'roadmap' as const,
    href: '/roadmap',
    tag: 'مسار شامل',
    title: 'الخريطة العامة (HSK 1–9)',
    sub: 'GF0025-2021 · 11,092 كلمة · 3,000 رمز',
    icon: Compass,
  },
  {
    id: 'hsk1' as const,
    href: '/hsk1',
    tag: 'المستوى ١',
    title: 'HSK 1 · التأسيسي',
    sub: '500 كلمة · 300 رمز · 48 قاعدة · 25 يومًا',
    icon: Map,
  },
  {
    id: 'hsk2' as const,
    href: '/hsk2',
    tag: 'المستوى ٢',
    title: 'HSK 2 · التواصلي',
    sub: '772 كلمة جديدة · 300 رمز · 12 يومًا',
    icon: GraduationCap,
  },
];

export function PartTabsBar({ active }: PartTabsBarProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
      {ITEMS.map((part) => {
        const Icon = part.icon;
        const isCurrent = active === part.id;
        return (
          <Link
            key={part.id}
            href={part.href}
            className={`px-3.5 py-3 rounded-2xl border transition-all flex items-center gap-3 ${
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
                {part.tag}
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
