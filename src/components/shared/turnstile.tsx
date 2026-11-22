'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useTheme } from '@/features/themes/theme-provider';
import { ShieldCheck, Loader2 } from 'lucide-react';

interface TurnstileProps {
  onVerify: (token: string) => void;
  onError?: () => void;
  onExpire?: () => void;
  action?: string;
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
          'error-callback'?: () => void;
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

// Official Cloudflare Always-Pass test key for development / testing
const CLOUDFLARE_ALWAYS_PASS_KEY = '1x00000000000000000000AA';

export function Turnstile({
  onVerify,
  onError,
  onExpire,
  action = 'submit',
  className,
}: TurnstileProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasRendered, setHasRendered] = useState(false);
  const { resolvedTheme } = useTheme();

  const siteKey =
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || CLOUDFLARE_ALWAYS_PASS_KEY;

  useEffect(() => {
    // Check if script is already present
    const existingScript = document.getElementById('cf-turnstile-script');
    if (!existingScript) {
      const script = document.createElement('script');
      script.id = 'cf-turnstile-script';
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.onload = () => setIsLoaded(true);
      document.head.appendChild(script);
    } else {
      if (window.turnstile) {
        setIsLoaded(true);
      } else {
        existingScript.addEventListener('load', () => setIsLoaded(true));
      }
    }
  }, []);

  useEffect(() => {
    if (!isLoaded || !containerRef.current || hasRendered) return;

    if (window.turnstile && containerRef.current) {
      try {
        const id = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          action,
          theme: resolvedTheme === 'dark' ? 'dark' : 'light',
          callback: (token: string) => {
            onVerify(token);
          },
          'error-callback': () => {
            if (onError) onError();
          },
          'expired-callback': () => {
            if (onExpire) onExpire();
          },
        });
        widgetIdRef.current = id;
        setHasRendered(true);
      } catch (err) {
        console.error('Turnstile render error:', err);
      }
    }

    return () => {
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
          widgetIdRef.current = null;
          setHasRendered(false);
        } catch {}
      }
    };
  }, [isLoaded, siteKey, resolvedTheme, action, onVerify, onError, onExpire, hasRendered]);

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
      <div className="flex items-center justify-center gap-1.5 mt-1.5 text-[10px] text-muted-foreground">
        <ShieldCheck className="h-3 w-3 text-emerald-500" />
        <span>Protected by Cloudflare Turnstile</span>
      </div>
    </div>
  );
}
