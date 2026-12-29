import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'داو سينو DaoSino — طريقك لإتقان الصينية',
    short_name: 'DaoSino',
    description:
      'منصة عربية متكاملة لتعلم اللغة الصينية وفق المعيار العالمي الرسمي HSK 3.0 مع بومودورو التكيفي والعمل دون إنترنت.',
    start_url: '/',
    display: 'standalone',
    dir: 'rtl',
    lang: 'ar',
    background_color: '#FAF7F2',
    theme_color: '#C83E2B',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
    ],
  };
}
