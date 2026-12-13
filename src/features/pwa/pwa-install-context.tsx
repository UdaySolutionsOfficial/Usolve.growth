'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface PwaInstallContextValue {
  isSupported: boolean;
  isInstalled: boolean;
  isIosSafari: boolean;
  hasNativePrompt: boolean;
  isPromptDismissed: boolean;
  showIosGuide: boolean;
  setShowIosGuide: (open: boolean) => void;
  dismissPrompt: () => void;
  triggerInstall: () => Promise<'accepted' | 'dismissed' | 'ios_guide' | 'unavailable'>;
}

const PwaInstallContext = createContext<PwaInstallContextValue>({
  isSupported: false,
  isInstalled: false,
  isIosSafari: false,
  hasNativePrompt: false,
  isPromptDismissed: true,
  showIosGuide: false,
  setShowIosGuide: () => {},
  dismissPrompt: () => {},
  triggerInstall: async () => 'unavailable',
});

const DISMISS_STORAGE_KEY = 'usolve_pwa_install_dismissed';

export function PwaInstallProvider({ children }: { children: React.ReactNode }) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIosSafari, setIsIosSafari] = useState(false);
  const [isPromptDismissed, setIsPromptDismissed] = useState(true);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Register service worker for PWA installability
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    const checkStandalone = () =>
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;

    if (checkStandalone()) {
      setIsInstalled(true);
      return;
    }

    const dismissed = window.localStorage.getItem(DISMISS_STORAGE_KEY) === '1';
    setIsPromptDismissed(dismissed);

    // Detect iOS Safari (supports "Add to Home Screen" without beforeinstallprompt)
    const ua = window.navigator.userAgent;
    const isIos = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/i.test(ua);
    if (isIos && isSafari) {
      setIsIosSafari(true);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const dismissPrompt = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(DISMISS_STORAGE_KEY, '1');
    }
    setIsPromptDismissed(true);
  }, []);

  const triggerInstall = useCallback(async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
        setDeferredPrompt(null);
      }
      return outcome;
    }

    if (isIosSafari) {
      setShowIosGuide(true);
      return 'ios_guide';
    }

    return 'unavailable';
  }, [deferredPrompt, isIosSafari]);

  const isSupported = !isInstalled && (Boolean(deferredPrompt) || isIosSafari);

  return (
    <PwaInstallContext.Provider
      value={{
        isSupported,
        isInstalled,
        isIosSafari,
        hasNativePrompt: Boolean(deferredPrompt),
        isPromptDismissed,
        showIosGuide,
        setShowIosGuide,
        dismissPrompt,
        triggerInstall,
      }}
    >
      {children}
    </PwaInstallContext.Provider>
  );
}

export function usePwaInstall() {
  return useContext(PwaInstallContext);
}
