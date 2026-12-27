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
  title: 'سينو — تعلم الصينية بنظام HSK 3.0 الجديد مع بومودورو ومنع التشتت',
  description:
    'منصة عربية متكاملة لتعلم الصينية من الصفر: مركز التهيئة وبومودورو ومنع التشتت والتقويم، يليه المستوى الأول HSK 1 مقسماً بالأيام و6 مراحل لكل درس (كلمات، جمل، تحدث صوت/فيديو، كتابة، قواعد، امتحان)، ثم HSK 2+.',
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
