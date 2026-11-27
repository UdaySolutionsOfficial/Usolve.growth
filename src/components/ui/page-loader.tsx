'use client';

import React, { useState, useEffect, startTransition } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';

interface PageLoaderProps {
  onComplete?: () => void;
  brandName?: string;
  tagline?: string;
  logoSrc?: string;
  durationMs?: number;
}

/**
 * Exact Framer-authored PageLoader component customized for USolve.
 * Source reference: https://framer.com/m/PageLoader-I9Yb.js@JuqlxTxD74BbkFgptD4t
 * Minimalist, elegant, high-contrast, zero-clutter.
 */
export function PageLoader({
  onComplete,
  brandName = 'USOLVE',
  tagline = 'GROWTH PLATFORM',
  logoSrc = '/assets/brand/logo-usolve-transparent.webp',
  durationMs = 1750,
}: PageLoaderProps) {
  const [progress, setProgress] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    const startTime = Date.now();
    const intervalTime = 30; // 30ms step for silky 60fps progress update

    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const rawPct = Math.min(100, (elapsed / durationMs) * 100);

      startTransition(() => {
        setProgress((prev) => {
          const next = Math.max(prev, rawPct);
          if (next >= 100) {
            clearInterval(timer);
            // Brief pause at 100% before smooth fade-out
            setTimeout(() => {
              setIsFinished(true);
              if (onComplete) onComplete();
            }, 180);
            return 100;
          }
          return next;
        });
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [durationMs, onComplete]);

  return (
    <AnimatePresence>
      {!isFinished && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 0.985,
            transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
          }}
          className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-[#070709] select-none pointer-events-auto"
        >
          {/* Ambient Sapphire Glow */}
          <div
            className="pointer-events-none absolute w-[420px] h-[420px] rounded-full blur-[130px] opacity-25"
            style={{
              background:
                'radial-gradient(circle, rgba(56, 110, 255, 0.45) 0%, rgba(6, 182, 212, 0.25) 50%, transparent 75%)',
            }}
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="relative z-10 flex flex-col items-center justify-center gap-6 sm:gap-7 px-6 text-center"
          >
            {/* Logo Image with Framer scale/pulse animation */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: [0.92, 1.04, 0.92], opacity: 1 }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="relative flex items-center justify-center"
            >
              <div className="absolute inset-0 rounded-full blur-xl bg-blue-500/20" />
              <Image
                src={logoSrc}
                alt="USolve"
                width={72}
                height={72}
                priority
                className="relative object-contain drop-shadow-[0_0_22px_rgba(56,110,255,0.45)]"
              />
            </motion.div>

            {/* Framer Brand & Tagline with Animated Separator */}
            <div className="flex items-center gap-3 sm:gap-4.5">
              <motion.span
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="text-2xl sm:text-3xl font-extrabold tracking-[0.16em] text-white"
              >
                {brandName}
              </motion.span>

              {/* Animated Vertical Line Separator */}
              <motion.div
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.4, delay: 0.35, ease: 'easeOut' }}
                className="w-[2px] h-6 sm:h-7 bg-gradient-to-b from-blue-400 to-cyan-400 shadow-[0_0_8px_rgba(56,189,248,0.6)] origin-center"
              />

              <motion.span
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="text-base sm:text-xl font-bold tracking-[0.14em] text-slate-300"
              >
                {tagline}
              </motion.span>
            </div>

            {/* Framer Progress Line */}
            <motion.div
              initial={{ opacity: 0, scaleX: 0 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              className="w-[240px] sm:w-[300px] h-[2px] bg-white/10 rounded-full overflow-hidden origin-left mt-2"
            >
              <div
                className="h-full bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400 rounded-full shadow-[0_0_12px_rgba(6,182,212,0.6)]"
                style={{ width: `${progress}%`, transition: 'width 0.05s linear' }}
              />
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default PageLoader;
