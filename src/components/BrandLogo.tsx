'use client';

import React from 'react';

interface BrandLogoProps {
  variant?: 'compact' | 'badge';
  size?: number;
  className?: string;
}

/**
 * Official DaoMing (داومينغ · 道明) Brand Mark — Concept #13:
 * Vermilion calligraphic Enso circle framing crisp ink 道 + golden auspicious cloud.
 * - `compact`: header emblem for sticky header beside straight bold wordmark (`DaoMing` / داومينغ)
 * - `badge`: full emblem with curved semicircular `DaoMing` arc beneath the circle
 */
export function BrandLogo({ variant = 'compact', size = 40, className = '' }: BrandLogoProps) {
  if (variant === 'badge') {
    const dim = size > 60 ? size : 148;
    return (
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 180 186"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        role="img"
        aria-label="DaoMing — داومينغ (道明)"
      >
        <defs>
          <path
            id="daoming-lower-arc"
            d="M 28 112 A 64 64 0 0 0 152 112"
            fill="none"
          />
        </defs>

        {/* Vermilion calligraphic Enso brushstroke circle */}
        <path
          d="M 118 33 A 54 54 0 1 0 143 87"
          stroke="#C83E2B"
          strokeWidth="10.5"
          strokeLinecap="round"
        />
        <path
          d="M 116 30 A 56.5 56.5 0 0 0 50 41"
          stroke="#C83E2B"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M 141.5 92 A 54.5 54.5 0 0 1 131 116"
          stroke="#C83E2B"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.45"
        />

        {/* Subtle auspicious golden cloud (祥云) upper right */}
        <g transform="translate(113, 39) scale(0.95)">
          <path
            d="M 6 20 C 1 20 0 14 5 12 C 4 6 12 3 17 8 C 20 3 30 5 29 12 C 34 11 40 16 44 14 C 40 19 34 21 27 20 L 6 20 Z"
            fill="#FAF7F2"
            stroke="#D9822B"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M 11 16 C 11 13 15 12 16 15 M 21 14 C 21 11 26 11 26 15"
            stroke="#D9822B"
            strokeWidth="1.9"
            strokeLinecap="round"
            fill="none"
          />
        </g>

        {/* Centered Chinese character 道 (Dao) */}
        <text
          x="90"
          y="107"
          textAnchor="middle"
          fill="#1C1917"
          fontSize="60"
          fontWeight="700"
          style={{ fontFamily: 'var(--font-zh-sc), "Noto Sans SC", serif' }}
        >
          道
        </text>

        {/* Curved DaoMing wordmark along lower semicircle arc */}
        <text
          fill="#1C1917"
          fontSize="19.5"
          fontWeight="700"
          letterSpacing="1.2"
          style={{ fontFamily: 'var(--font-arabic), system-ui, sans-serif' }}
        >
          <textPath href="#daoming-lower-arc" startOffset="50%" textAnchor="middle">
            DaoMing
          </textPath>
        </text>
        <text
          x="90"
          y="178"
          textAnchor="middle"
          fill="#78716C"
          fontSize="11.5"
          fontWeight="600"
          style={{ fontFamily: 'var(--font-arabic), system-ui, sans-serif' }}
        >
          داومينغ · 道明
        </text>
      </svg>
    );
  }

  // Compact header mark (crisp Enso + 道 + cloud emblem)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="شعار داومينغ DaoMing"
    >
      <circle cx="32" cy="32" r="30" fill="#FFFFFF" />
      <path
        d="M 43 13 A 22 22 0 1 0 53 34"
        stroke="#C83E2B"
        strokeWidth="4.8"
        strokeLinecap="round"
      />
      <path
        d="M 42 11.5 A 23.5 23.5 0 0 0 18 16"
        stroke="#C83E2B"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.55"
      />
      <g transform="translate(38, 12) scale(0.45)">
        <path
          d="M 6 20 C 1 20 0 14 5 12 C 4 6 12 3 17 8 C 20 3 30 5 29 12 C 34 11 40 16 44 14 C 40 19 34 21 27 20 L 6 20 Z"
          fill="#FFFFFF"
          stroke="#D9822B"
          strokeWidth="3.8"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </g>
      <text
        x="31.5"
        y="42.5"
        textAnchor="middle"
        fill="#1C1917"
        fontSize="27"
        fontWeight="700"
        style={{ fontFamily: 'var(--font-zh-sc), "Noto Sans SC", serif' }}
      >
        道
      </text>
    </svg>
  );
}
