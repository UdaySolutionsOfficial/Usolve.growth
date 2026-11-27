'use client';

import React, { useRef, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface KineticTextRevealProps {
  badge?: string;
  headlineWords: string[];
  quote: string;
  authorOrMeta?: string;
  ctaText?: string;
  ctaHref?: string;
  secondaryCtaText?: string;
  secondaryCtaHref?: string;
  theme?: 'blue-indigo' | 'emerald-cyan' | 'purple-rose';
}

export function KineticTextReveal({
  badge = 'JOIN USOLVE TODAY',
  headlineWords = [
    'Join',
    'USolve',
    'Today.',
    'Turn',
    'Everyday',
    'Introductions',
    'Into',
    'Weekly',
    'Direct',
    'Deposits.',
  ],
  quote = 'Every company you know needs modern software, web platforms, or digital marketing. You make the connection — USolve engineers close and fulfill the contract — and guaranteed commissions land in your bank every single Friday.',
  authorOrMeta = 'Verified Commercial Growth Protocol • 100% Free Forever',
  ctaText = 'Start Earning With Zero Risk',
  ctaHref = '/join-us',
  secondaryCtaText = 'Review How It Works',
  secondaryCtaHref = '#how-it-works',
  theme = 'blue-indigo',
}: KineticTextRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;

      // Start revealing when container top enters 85% of screen, finish when center reaches 45%
      const start = viewportHeight * 0.85;
      const end = viewportHeight * 0.25;
      const progress = Math.max(0, Math.min(1, (start - rect.top) / (start - end)));

      setScrollProgress(progress);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial check

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Theme gradients
  const gradientClass =
    theme === 'emerald-cyan'
      ? 'from-emerald-600 via-teal-500 to-cyan-500 dark:from-emerald-400 dark:via-teal-300 dark:to-cyan-400'
      : theme === 'purple-rose'
      ? 'from-purple-600 via-pink-500 to-rose-500 dark:from-purple-400 dark:via-pink-300 dark:to-rose-400'
      : 'from-blue-600 via-indigo-500 to-emerald-500 dark:from-blue-400 dark:via-indigo-300 dark:to-emerald-400';

  const glowColor =
    theme === 'emerald-cyan'
      ? 'rgba(16, 185, 129, 0.15)'
      : theme === 'purple-rose'
      ? 'rgba(168, 85, 247, 0.15)'
      : 'rgba(56, 71, 255, 0.15)';

  return (
    <section
      ref={containerRef}
      className="relative py-28 sm:py-36 md:py-44 border-y border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#07070a] overflow-hidden select-none transition-colors duration-300"
    >
      {/* Dynamic Background Ambient Aura */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[450px] rounded-full blur-[140px] transition-opacity duration-700"
        style={{
          backgroundColor: glowColor,
          opacity: 0.3 + scrollProgress * 0.7,
        }}
        aria-hidden="true"
      />

      <div className="container relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 text-center">
        {/* Subtle Badge */}
        {badge && (
          <div
            className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs font-semibold text-blue-600 dark:text-blue-300 backdrop-blur-md mb-8 sm:mb-10 transition-all duration-500"
            style={{
              opacity: Math.min(1, scrollProgress * 1.8),
              transform: `translateY(${(1 - Math.min(1, scrollProgress * 1.8)) * 16}px)`,
            }}
          >
            <Sparkles className="h-3.5 w-3.5 text-blue-500 dark:text-blue-400" />
            <span className="tracking-widest uppercase font-mono text-[11px] sm:text-xs">
              {badge}
            </span>
          </div>
        )}

        {/* Large Scroll-Illuminating Headline */}
        <div className="flex flex-wrap justify-center items-center gap-x-3 sm:gap-x-5 gap-y-2 sm:gap-y-4 max-w-5xl mx-auto leading-[1.05]">
          {headlineWords.map((word, index) => {
            // Calculate step-by-step threshold for each word to illuminate smoothly
            const totalWords = headlineWords.length;
            const wordStart = (index / totalWords) * 0.75;
            const wordEnd = wordStart + 0.25;
            const wordProgress = Math.max(
              0,
              Math.min(1, (scrollProgress - wordStart) / (wordEnd - wordStart))
            );

            const isFullyRevealed = wordProgress >= 0.99;
            const blurAmount = (1 - wordProgress) * 12;
            const opacity = 0.2 + wordProgress * 0.8;
            const translateY = (1 - wordProgress) * 16;

            return (
              <span
                key={index}
                className={`text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight inline-block transition-transform duration-300 ${
                  isFullyRevealed
                    ? `bg-gradient-to-r ${gradientClass} bg-clip-text text-transparent drop-shadow-[0_4px_24px_rgba(56,71,255,0.25)]`
                    : 'text-slate-400/40 dark:text-white/20'
                }`}
                style={{
                  filter: `blur(${blurAmount}px)`,
                  opacity,
                  transform: `translate3d(0, ${translateY}px, 0)`,
                  willChange: 'filter, opacity, transform',
                }}
              >
                {word}
              </span>
            );
          })}
        </div>

        {/* Inspirational Narrative Quote */}
        {quote && (
          <p
            className="mt-8 sm:mt-12 text-base sm:text-xl md:text-2xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto font-normal leading-relaxed transition-all duration-700"
            style={{
              opacity: Math.max(0, (scrollProgress - 0.4) * 1.66),
              filter: `blur(${Math.max(0, (1 - (scrollProgress - 0.4) * 1.66) * 8)}px)`,
              transform: `translate3d(0, ${Math.max(0, (1 - (scrollProgress - 0.4) * 1.66) * 20)}px, 0)`,
            }}
          >
            “{quote}”
          </p>
        )}

        {/* Verification Meta Note */}
        {authorOrMeta && (
          <div
            className="mt-6 flex items-center justify-center gap-2 text-xs sm:text-sm font-mono text-slate-500 dark:text-slate-400 transition-all duration-700"
            style={{
              opacity: Math.max(0, (scrollProgress - 0.55) * 2.2),
              transform: `translate3d(0, ${Math.max(0, (1 - (scrollProgress - 0.55) * 2.2) * 15)}px, 0)`,
            }}
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
            <span>{authorOrMeta}</span>
          </div>
        )}

        {/* Action Button Links */}
        {ctaText && (
          <div
            className="mt-10 sm:mt-12 flex flex-col sm:flex-row items-center justify-center gap-4 transition-all duration-700"
            style={{
              opacity: Math.max(0, (scrollProgress - 0.65) * 2.8),
              transform: `translate3d(0, ${Math.max(0, (1 - (scrollProgress - 0.65) * 2.8) * 20)}px, 0)`,
            }}
          >
            <Link href={ctaHref}>
              <Button
                size="lg"
                className="h-13 px-9 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl shadow-[0_0_30px_rgba(37,99,235,0.4)] transition-all hover:scale-[1.03] flex items-center gap-2 text-sm sm:text-base"
              >
                <span>{ctaText}</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>

            {secondaryCtaText && (
              <Link href={secondaryCtaHref}>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-13 px-8 border-slate-300 dark:border-white/15 bg-white dark:bg-white/[0.03] hover:bg-slate-100 dark:hover:bg-white/[0.08] text-slate-800 dark:text-slate-200 font-medium rounded-xl text-sm sm:text-base backdrop-blur-md"
                >
                  <span>{secondaryCtaText}</span>
                </Button>
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default KineticTextReveal;
