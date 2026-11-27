'use client';

import React, { useRef, useEffect, useState } from 'react';
import { Sparkles, CheckCircle2 } from 'lucide-react';

interface SingleLineQuoteProps {
  badge?: string;
  headline: string;
  subtitle: string;
  theme?: 'metallic' | 'emerald' | 'indigo';
}

export function KineticTextReveal({
  badge,
  headline,
  subtitle,
  theme = 'metallic',
}: SingleLineQuoteProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;

      const start = viewportHeight * 0.85;
      const end = viewportHeight * 0.35;
      const progress = Math.max(0, Math.min(1, (start - rect.top) / (start - end)));

      setScrollProgress(progress);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const words = headline.split(' ');

  const gradientClass =
    theme === 'emerald'
      ? 'from-emerald-500 via-teal-400 to-cyan-400 dark:from-emerald-300 dark:via-teal-200 dark:to-cyan-300'
      : theme === 'indigo'
      ? 'from-blue-600 via-indigo-500 to-purple-500 dark:from-blue-400 dark:via-indigo-300 dark:to-purple-300'
      : 'from-slate-900 via-slate-700 to-slate-900 dark:from-white dark:via-slate-200 dark:to-slate-400';

  return (
    <div
      ref={containerRef}
      className="relative py-14 sm:py-20 my-4 overflow-hidden select-none transition-colors duration-300"
    >
      <div className="container relative z-10 mx-auto max-w-5xl 2xl:max-w-6xl px-4 sm:px-6 lg:px-8 text-center">
        {badge && (
          <div
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 dark:border-white/10 bg-slate-100 dark:bg-white/[0.04] px-3 py-1 text-[11px] font-mono font-medium text-slate-700 dark:text-slate-300 mb-4 transition-all duration-500"
            style={{
              opacity: Math.min(1, scrollProgress * 1.5),
              transform: `translateY(${(1 - Math.min(1, scrollProgress * 1.5)) * 12}px)`,
            }}
          >
            <Sparkles className="h-3 w-3 text-slate-500 dark:text-slate-400" />
            <span className="tracking-widest uppercase">{badge}</span>
          </div>
        )}

        {/* Single-Line Big Text with Scroll-Blur Illumination */}
        <div className="flex flex-wrap justify-center items-center gap-x-2.5 sm:gap-x-4 gap-y-1 sm:gap-y-2 max-w-4xl mx-auto">
          {words.map((word, index) => {
            const wordStart = (index / words.length) * 0.7;
            const wordEnd = wordStart + 0.3;
            const wordProgress = Math.max(
              0,
              Math.min(1, (scrollProgress - wordStart) / (wordEnd - wordStart))
            );

            const isRevealed = wordProgress >= 0.95;
            const blurAmount = (1 - wordProgress) * 8;
            const opacity = 0.25 + wordProgress * 0.75;

            return (
              <span
                key={index}
                className={`text-3xl sm:text-5xl md:text-6xl 2xl:text-7xl font-black tracking-tight inline-block transition-transform duration-300 ${
                  isRevealed
                    ? `bg-gradient-to-r ${gradientClass} bg-clip-text text-transparent drop-shadow-[0_2px_12px_rgba(255,255,255,0.15)]`
                    : 'text-slate-400/30 dark:text-white/20'
                }`}
                style={{
                  filter: `blur(${blurAmount}px)`,
                  opacity,
                  transform: `translate3d(0, ${(1 - wordProgress) * 12}px, 0)`,
                  willChange: 'filter, opacity, transform',
                }}
              >
                {word}
              </span>
            );
          })}
        </div>

        {/* Crisp, Single-Line Subtitle */}
        {subtitle && (
          <p
            className="mt-3 sm:mt-4 text-sm sm:text-base md:text-lg font-medium text-slate-600 dark:text-slate-300 max-w-2xl mx-auto transition-all duration-700"
            style={{
              opacity: Math.max(0, (scrollProgress - 0.45) * 2),
              filter: `blur(${Math.max(0, (1 - (scrollProgress - 0.45) * 2) * 6)}px)`,
              transform: `translate3d(0, ${Math.max(0, (1 - (scrollProgress - 0.45) * 2) * 14)}px, 0)`,
            }}
          >
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

export default KineticTextReveal;
