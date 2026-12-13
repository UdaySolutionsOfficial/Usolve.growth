'use client';

import React, { useState } from 'react';
import { Download, Smartphone, X, Share, PlusSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePwaInstall } from '@/features/pwa/pwa-install-context';

export function PortalInstallPrompt() {
  const {
    isSupported,
    isInstalled,
    isIosSafari,
    isPromptDismissed,
    showIosGuide,
    setShowIosGuide,
    dismissPrompt,
    triggerInstall,
  } = usePwaInstall();

  const [isInstalling, setIsInstalling] = useState(false);

  // Never show popup if PWA install isn't supported on this device/browser or already installed
  if (!isSupported || isInstalled) return null;

  const showInitialPopup = !isPromptDismissed && !showIosGuide;

  const handleInstallClick = async () => {
    setIsInstalling(true);
    try {
      const result = await triggerInstall();
      if (result === 'dismissed') {
        dismissPrompt();
      }
    } finally {
      setIsInstalling(false);
    }
  };

  return (
    <>
      {showInitialPopup && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in-50">
          <div className="relative w-full max-w-sm rounded-2xl border border-border bg-card p-5 shadow-2xl space-y-4">
            <button
              onClick={dismissPrompt}
              aria-label="Close install prompt"
              className="absolute right-3 top-3 rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3.5 pr-6">
              <div className="h-12 w-12 rounded-xl border border-border/80 bg-[#020617] p-1.5 flex items-center justify-center shrink-0">
                <img
                  src="/assets/brand/icon-192.png"
                  alt="USolve App Icon"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground">Install USolve Portal App</h3>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Quick access to referrals, live notifications, and weekly payouts on your home screen.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <Button
                size="sm"
                onClick={handleInstallClick}
                disabled={isInstalling}
                className="flex-1 gap-2 text-xs"
              >
                <Download className="h-3.5 w-3.5" />
                {isIosSafari ? 'How to Install' : 'Install App'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={dismissPrompt}
                className="flex-1 text-xs"
              >
                Continue on Web
              </Button>
            </div>
          </div>
        </div>
      )}

      {showIosGuide && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in-50">
          <div className="relative w-full max-w-sm rounded-2xl border border-border bg-card p-5 shadow-2xl space-y-4">
            <button
              onClick={() => {
                setShowIosGuide(false);
                dismissPrompt();
              }}
              aria-label="Close iOS install instructions"
              className="absolute right-3 top-3 rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2.5">
              <Smartphone className="h-5 w-5 text-primary" />
              <h3 className="text-sm font-bold text-foreground">Install on iPhone / iPad</h3>
            </div>

            <ol className="space-y-2.5 text-xs text-muted-foreground">
              <li className="flex items-center gap-2.5 rounded-lg border border-border/60 bg-muted/30 p-2.5">
                <Share className="h-4 w-4 text-primary shrink-0" />
                <span>
                  1. Tap the <strong className="text-foreground">Share</strong> icon in Safari&apos;s toolbar.
                </span>
              </li>
              <li className="flex items-center gap-2.5 rounded-lg border border-border/60 bg-muted/30 p-2.5">
                <PlusSquare className="h-4 w-4 text-primary shrink-0" />
                <span>
                  2. Scroll down and tap <strong className="text-foreground">Add to Home Screen</strong>.
                </span>
              </li>
            </ol>

            <Button
              size="sm"
              onClick={() => {
                setShowIosGuide(false);
                dismissPrompt();
              }}
              className="w-full text-xs"
            >
              Got it, Continue on Web
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
