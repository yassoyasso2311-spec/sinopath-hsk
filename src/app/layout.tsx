import type { Metadata } from 'next';
import { IBM_Plex_Sans_Arabic, Noto_Sans_SC } from 'next/font/google';
import './globals.css';
import { LearningProvider } from '@/lib/store';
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
  title: 'سينو — تعلم اللغة الصينية بنظام HSK 3.0 الجديد',
  description:
    'منصة عربية متكاملة لتعلم اللغة الصينية من الصفر وفق نظام HSK 3.0 الجديد (بدءاً من HSK 1)، تجمع أفضل مزايا 17 تطبيقاً عالمياً: المسار التفاعلي، مختبر البينيين، الذاكرة البصرية، الكتابة بالحركات، الانغماس، البطاقات الذكية، المحاكاة، والقاموس الفوري.',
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
          <PlecoPopupProvider>
            <AppShell>{children}</AppShell>
          </PlecoPopupProvider>
        </LearningProvider>
      </body>
    </html>
  );
}
