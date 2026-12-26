'use client';

interface ChineasyArtProps {
  charKey: string;
  size?: number;
}

/**
 * Custom minimalist editorial SVG illustrations connecting ancient Chinese
 * pictographic origins to modern Hanzi forms (Chineasy visual mnemonic method).
 */
export function ChineasyArt({ charKey, size = 112 }: ChineasyArtProps) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 120 120',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    className: 'select-none',
  };

  switch (charKey) {
    case '火':
      return (
        <svg {...common}>
          <path d="M60 16 C50 38 78 52 72 78 C68 92 50 100 38 88 C28 76 38 56 46 46 C44 58 50 64 52 54 C54 42 46 30 60 16Z" fill="#FDE8E2" />
          <path d="M60 22 C74 44 82 60 76 80 C72 94 50 98 42 84 C34 72 44 52 60 22Z" fill="#D9822B" fillOpacity="0.25" />
          <path d="M36 48 L42 64 M84 48 L78 64 M60 26 C59 62 46 84 26 98 M58 58 C64 78 78 88 94 98" stroke="#C83E2B" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case '水':
      return (
        <svg {...common}>
          <path d="M22 72 Q40 52 60 72 T98 72 L98 100 L22 100Z" fill="#DBEAFE" fillOpacity="0.7" />
          <path d="M60 16 V94 Q60 102 48 96" stroke="#1D4ED8" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M24 52 H44 L26 84" stroke="#1D4ED8" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M92 40 L74 58 M68 52 L96 86" stroke="#1D4ED8" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case '山':
      return (
        <svg {...common}>
          <path d="M16 96 L38 48 L56 76 L60 24 L82 68 L104 96Z" fill="#1D7A63" fillOpacity="0.16" />
          <path d="M60 22 V92 M26 52 V92 H94 V52" stroke="#1D7A63" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case '木':
      return (
        <svg {...common}>
          <circle cx="60" cy="40" r="24" fill="#1D7A63" fillOpacity="0.16" />
          <path d="M26 48 H94 M60 18 V102 M60 50 L26 92 M60 50 L94 92" stroke="#78350F" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case '林':
      return (
        <svg {...common}>
          <circle cx="38" cy="42" r="18" fill="#1D7A63" fillOpacity="0.18" />
          <circle cx="82" cy="42" r="18" fill="#1D7A63" fillOpacity="0.22" />
          <path d="M18 48 H54 M38 22 V98 M38 50 L18 86 M38 50 L54 80" stroke="#1D7A63" strokeWidth="6" strokeLinecap="round" />
          <path d="M64 48 H102 M82 22 V98 M82 50 L64 84 M82 50 L102 86" stroke="#15803D" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );
    case '森':
      return (
        <svg {...common}>
          <circle cx="60" cy="30" r="16" fill="#1D7A63" fillOpacity="0.22" />
          <circle cx="34" cy="72" r="15" fill="#15803D" fillOpacity="0.16" />
          <circle cx="86" cy="72" r="15" fill="#15803D" fillOpacity="0.16" />
          <path d="M40 34 H80 M60 14 V58 M60 36 L40 54 M60 36 L80 54" stroke="#1D7A63" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M18 76 H48 M33 60 V102 M33 76 L18 96 M33 76 L48 94" stroke="#15803D" strokeWidth="5" strokeLinecap="round" />
          <path d="M72 76 H102 M87 60 V102 M87 76 L72 96 M87 76 L102 94" stroke="#15803D" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case '日':
      return (
        <svg {...common}>
          <circle cx="60" cy="60" r="40" fill="#FBF2E6" />
          <rect x="36" y="26" width="48" height="68" rx="6" fill="#D9822B" fillOpacity="0.18" stroke="#D9822B" strokeWidth="7" />
          <path d="M36 60 H84" stroke="#D9822B" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );
    case '月':
      return (
        <svg {...common}>
          <path d="M76 22 A36 36 0 1 0 76 98 A26 26 0 1 1 76 22Z" fill="#FEF3C7" stroke="#B45309" strokeWidth="2" />
          <path d="M42 26 V72 Q42 94 26 98 M42 26 H78 V92 Q78 98 66 94 M42 50 H78 M42 72 H78" stroke="#1C1917" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case '明':
      return (
        <svg {...common}>
          <circle cx="36" cy="56" r="22" fill="#FDE68A" fillOpacity="0.6" />
          <rect x="22" y="34" width="28" height="44" rx="4" stroke="#D9822B" strokeWidth="6" />
          <path d="M22 56 H50" stroke="#D9822B" strokeWidth="5.5" />
          <path d="M62 24 V74 Q62 94 48 98 M62 24 H94 V92 Q94 98 82 94 M62 48 H94 M62 70 H94" stroke="#1D4ED8" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case '人':
      return (
        <svg {...common}>
          <circle cx="60" cy="24" r="9" fill="#C83E2B" fillOpacity="0.22" />
          <path d="M60 24 C56 58 40 82 22 98 M58 48 C68 68 82 84 98 98" stroke="#1C1917" strokeWidth="8" strokeLinecap="round" />
        </svg>
      );
    case '从':
      return (
        <svg {...common}>
          <circle cx="40" cy="26" r="7" fill="#C83E2B" fillOpacity="0.25" />
          <circle cx="78" cy="26" r="7" fill="#1D7A63" fillOpacity="0.25" />
          <path d="M40 28 C38 56 28 78 16 94 M40 50 L54 88" stroke="#C83E2B" strokeWidth="6.5" strokeLinecap="round" />
          <path d="M78 28 C76 56 66 78 54 94 M78 50 L98 94" stroke="#1D7A63" strokeWidth="6.5" strokeLinecap="round" />
        </svg>
      );
    case '口':
      return (
        <svg {...common}>
          <rect x="28" y="34" width="64" height="52" rx="14" fill="#FBECE9" />
          <rect x="30" y="32" width="60" height="56" rx="4" stroke="#C83E2B" strokeWidth="8" strokeLinejoin="round" />
        </svg>
      );
    case '女':
      return (
        <svg {...common}>
          <circle cx="58" cy="22" r="8" fill="#7E22CE" fillOpacity="0.18" />
          <path d="M56 22 L42 66 Q66 76 86 96 M78 46 Q68 80 28 96 M22 46 H98" stroke="#7E22CE" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case '子':
      return (
        <svg {...common}>
          <circle cx="60" cy="30" r="14" fill="#D9822B" fillOpacity="0.18" />
          <path d="M36 26 H82 L60 44 V92 Q60 100 44 94 M24 58 H96" stroke="#1D4ED8" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case '好':
      return (
        <svg {...common}>
          <path d="M40 22 L28 66 Q44 74 54 88 M50 46 Q46 76 20 92 M16 46 H54" stroke="#C83E2B" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M64 26 H98 L82 44 V90 Q82 98 68 92 M58 58 H104" stroke="#1D7A63" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case '心':
      return (
        <svg {...common}>
          <path d="M60 94 C20 70 20 34 42 34 C54 34 60 46 60 46 C60 46 66 34 78 34 C100 34 100 70 60 94Z" fill="#FBECE9" />
          <path d="M26 56 L20 74 M40 44 V78 Q40 90 66 90 Q84 90 88 76 M58 34 L66 48 M88 46 L102 64" stroke="#C83E2B" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case '手':
      return (
        <svg {...common}>
          <path d="M84 22 Q58 32 32 34 M28 52 H88 M18 68 H102 M60 30 V94 Q60 102 44 96" stroke="#B45309" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case '目':
      return (
        <svg {...common}>
          <ellipse cx="60" cy="60" rx="44" ry="20" fill="#DBEAFE" fillOpacity="0.55" />
          <rect x="38" y="20" width="44" height="80" rx="5" stroke="#1C1917" strokeWidth="7" />
          <path d="M38 46 H82 M38 72 H82" stroke="#1C1917" strokeWidth="6.5" />
        </svg>
      );
    case '门':
      return (
        <svg {...common}>
          <rect x="30" y="34" width="60" height="62" fill="#F3EDE3" />
          <path d="M36 20 L46 32 M28 36 V96 M56 26 H92 V92 Q92 98 80 94" stroke="#78350F" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case '雨':
      return (
        <svg {...common}>
          <path d="M22 26 H98 M24 44 H96 V94 Q96 100 84 96 M24 44 V96 M60 26 V94" stroke="#1D4ED8" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M38 56 L46 64 M38 74 L46 82 M72 56 L80 64 M72 74 L80 82" stroke="#3B82F6" strokeWidth="6.5" strokeLinecap="round" />
        </svg>
      );
    case '大':
      return (
        <svg {...common}>
          <circle cx="60" cy="24" r="9" fill="#C83E2B" fillOpacity="0.2" />
          <path d="M20 46 H100 M60 20 C58 58 42 82 22 98 M60 48 C70 70 84 86 98 98" stroke="#1C1917" strokeWidth="7.5" strokeLinecap="round" />
        </svg>
      );
    case '天':
      return (
        <svg {...common}>
          <path d="M18 22 Q60 12 102 22" stroke="#1D4ED8" strokeWidth="6" strokeLinecap="round" opacity="0.45" />
          <path d="M32 30 H88 M22 52 H98 M60 30 C58 62 42 82 24 98 M60 54 C70 74 84 86 98 98" stroke="#1D4ED8" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );
    case '家':
      return (
        <svg {...common}>
          <path d="M20 38 L60 16 L100 38" fill="#FBECE9" />
          <path d="M58 18 L62 28 M24 32 V48 M24 32 H96 V46" stroke="#C83E2B" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M36 52 H84 M60 52 C52 62 38 68 28 70 M54 58 C68 68 68 88 54 98 M58 66 C48 78 36 86 24 92 M66 64 L92 92 M88 58 L70 72" stroke="#1C1917" strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case '中':
    default:
      return (
        <svg {...common}>
          <rect x="28" y="38" width="64" height="36" rx="4" fill="#FBECE9" stroke="#C83E2B" strokeWidth="7.5" strokeLinejoin="round" />
          <path d="M60 16 V104" stroke="#1C1917" strokeWidth="8" strokeLinecap="round" />
        </svg>
      );
  }
}
