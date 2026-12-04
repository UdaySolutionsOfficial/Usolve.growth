'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useTheme } from '@/features/themes/theme-provider';
import { ShieldCheck, Loader2, AlertTriangle } from 'lucide-react';

interface TurnstileProps {
  onVerify: (token: string) => void;
  onError?: () => void;
  onExpire?: () => void;
  action?: string;
  resetTrigger?: number;
  className?: string;
}

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: string | HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          'error-callback'?: (errorCode?: string) => void;
          'expired-callback'?: () => void;
          theme?: 'light' | 'dark' | 'auto';
          action?: string;
        }
      ) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

// Official Cloudflare Always-Pass test key for fallback if no site key is configured
const CLOUDFLARE_ALWAYS_PASS_KEY = '1x00000000000000000000AA';

export function Turnstile({
  onVerify,
  onError,
  onExpire,
  action = 'submit',
  resetTrigger = 0,
  className,
}: TurnstileProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [widgetError, setWidgetError] = useState<string | null>(null);
  const { resolvedTheme } = useTheme();

  // Keep latest callbacks in refs so parent re-renders never destroy the widget
  const onVerifyRef = useRef(onVerify);
  const onErrorRef = useRef(onError);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onVerifyRef.current = onVerify;
    onErrorRef.current = onError;
    onExpireRef.current = onExpire;
  }, [onVerify, onError, onExpire]);

  const siteKey =
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || CLOUDFLARE_ALWAYS_PASS_KEY;

  // Load Cloudflare Turnstile script once
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (window.turnstile) {
      setIsLoaded(true);
      return;
    }

    const handleLoad = () => setIsLoaded(true);
    const existingScript = document.getElementById('cf-turnstile-script') as HTMLScriptElement | null;

    if (!existingScript) {
      const script = document.createElement('script');
      script.id = 'cf-turnstile-script';
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.addEventListener('load', handleLoad);
      document.head.appendChild(script);
      return () => script.removeEventListener('load', handleLoad);
    } else {
      existingScript.addEventListener('load', handleLoad);
      return () => existingScript.removeEventListener('load', handleLoad);
    }
  }, []);

  // Render widget when script is ready or theme/action/siteKey changes
  useEffect(() => {
    if (!isLoaded || !containerRef.current || !window.turnstile) return;

    setWidgetError(null);

    try {
      const id = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        action,
        theme: resolvedTheme === 'dark' ? 'dark' : 'light',
        callback: (token: string) => {
          setWidgetError(null);
          onVerifyRef.current(token);
        },
        'error-callback': (code?: string) => {
          setWidgetError(
            `Security challenge could not verify this host (${code || 'domain/network error'}). Ensure you are accessing via localhost or 127.0.0.1.`
          );
          if (onErrorRef.current) onErrorRef.current();
        },
        'expired-callback': () => {
          if (onExpireRef.current) onExpireRef.current();
        },
      });
      widgetIdRef.current = id;
    } catch (err) {
      console.error('Turnstile render error:', err);
      setWidgetError('Failed to load Cloudflare Turnstile widget.');
    }

    return () => {
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
          widgetIdRef.current = null;
        } catch {}
      }
    };
  }, [isLoaded, siteKey, resolvedTheme, action]);

  // Reset single-use token when requested by parent form
  useEffect(() => {
    if (resetTrigger > 0 && widgetIdRef.current && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current);
      } catch {}
    }
  }, [resetTrigger]);

  return (
    <div className={className}>
      <div ref={containerRef} className="min-h-[65px] flex items-center justify-center">
        {!isLoaded && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground p-3 rounded-lg border border-border/60 bg-muted/20">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            <span>Loading security verification...</span>
          </div>
        )}
      </div>
      {widgetError && (
        <div className="mt-2 flex items-center justify-center gap-1.5 text-[11px] text-amber-600 dark:text-amber-400 text-center">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span>{widgetError}</span>
        </div>
      )}
      <div className="flex items-center justify-center gap-1.5 mt-1.5 text-[10px] text-muted-foreground">
        <ShieldCheck className="h-3 w-3 text-emerald-500" />
        <span>Protected by Cloudflare Turnstile</span>
      </div>
    </div>
  );
}
