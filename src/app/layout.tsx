import type { Metadata } from 'next';
import { IBM_Plex_Sans_Arabic, Noto_Sans_SC } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/lib/theme';
import { LearningProvider } from '@/lib/store';
import { FocusProvider } from '@/lib/focus';
import { PlecoPopupProvider } from '@/components/PlecoPopup';
import { PracticeRecorderProvider } from '@/components/PracticeRecorderModal';
import { AppShell } from '@/components/AppShell';

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-arabic',
  display: 'swap',
});

const notoSansSc = Noto_Sans_SC({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-zh-sc',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'داو سينو DaoSino — طريقك لإتقان الصينية بنظام HSK 3.0 العالمي',
  description:
    'منصة داو سينو (DaoSino) العربية المتكاملة لتعلم اللغة الصينية وفق المعيار العالمي الرسمي HSK 3.0 (GF0025-2021): التهيئة والتركيز وبومودورو العائم ومنع التشتت، الوضع الليلي، الخريطة العامة للمستويات (HSK 1–9)، و500 كلمة و300 رمز و48 قاعدة في المستوى الأول مع دروس منهجية مصورة بشرح متعمق لأساتذة مصريين متخصصين في اللغة الصينية وتدريبات تفاعلية.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={`${ibmPlexArabic.variable} ${notoSansSc.variable}`}
    >
      <body className="antialiased min-h-screen bg-[#FAF7F2] text-[#1C1917]">
        <ThemeProvider>
          <LearningProvider>
            <FocusProvider>
              <PlecoPopupProvider>
                <PracticeRecorderProvider>
                  <AppShell>{children}</AppShell>
                </PracticeRecorderProvider>
              </PlecoPopupProvider>
            </FocusProvider>
          </LearningProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
