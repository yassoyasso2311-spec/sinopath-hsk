import type { Metadata } from 'next';
import { IBM_Plex_Sans_Arabic, Noto_Sans_SC } from 'next/font/google';
import './globals.css';
import { LearningProvider } from '@/lib/store';
import { FocusProvider } from '@/lib/focus';
import { PlecoPopupProvider } from '@/components/PlecoPopup';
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
  title: 'داومينغ DaoMing — طريقك لإتقان الصينية بنظام HSK 3.0 العالمي',
  description:
    'منصة داومينغ (道明) العربية المتكاملة لتعلم اللغة الصينية وفق المعيار العالمي الرسمي HSK 3.0 (GF0025-2021): التهيئة والتركيز وبومودورو ومنع التشتت، الخريطة العامة للمستويات (HSK 1–9)، و500 كلمة و300 رمز و48 قاعدة في المستوى الأول مع فيديوهات عربية وتدريبات وكتب قراءة متدرّجة.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={`${ibmPlexArabic.variable} ${notoSansSc.variable}`}>
      <body className="antialiased min-h-screen bg-[#FAF7F2] text-[#1C1917]">
        <LearningProvider>
          <FocusProvider>
            <PlecoPopupProvider>
              <AppShell>{children}</AppShell>
            </PlecoPopupProvider>
          </FocusProvider>
        </LearningProvider>
      </body>
    </html>
  );
}
