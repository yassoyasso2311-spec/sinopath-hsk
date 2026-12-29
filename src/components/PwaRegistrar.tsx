'use client';

import React, { useEffect, useState } from 'react';
import { Download, WifiOff } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function PwaRegistrar() {
  const [isOffline, setIsOffline] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const syncOnline = () => {
      setIsOffline(!navigator.onLine);
    };
    queueMicrotask(syncOnline);

    window.addEventListener('online', syncOnline);
    window.addEventListener('offline', syncOnline);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    return () => {
      window.removeEventListener('online', syncOnline);
      window.removeEventListener('offline', syncOnline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
  };

  if (!isOffline && !installPrompt) return null;

  return (
    <div className="space-y-0">
      {isOffline && (
        <div className="bg-[#FBF2E6] border-b border-[#D9822B]/35 px-4 py-2 text-center text-xs font-bold text-[#B45309] flex items-center justify-center gap-2">
          <WifiOff className="h-3.5 w-3.5 shrink-0" />
          <span>أنت تعمل الآن دون إنترنت — بياناتك وبطاقاتك محفوظة محلياً</span>
        </div>
      )}
      {installPrompt && (
        <div className="bg-[#E8F4F0]/80 border-b border-[#1D7A63]/25 px-4 py-1.5 flex items-center justify-center gap-3 text-xs font-semibold text-[#1D7A63]">
          <span>يمكنك تثبيت تطبيق DaoSino على جهازك للوصول السريع والعمل دون إنترنت.</span>
          <button
            type="button"
            onClick={handleInstall}
            className="px-2.5 py-1 rounded-lg bg-[#1D7A63] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer hover:bg-[#166250]"
          >
            <Download className="h-3 w-3" />
            <span>تثبيت التطبيق</span>
          </button>
        </div>
      )}
    </div>
  );
}
