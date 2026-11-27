'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Home, UserPlus, Gamepad2, Compass, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { NinjaRunner } from '@/components/ui/ninja-runner';
import { PublicHeader } from '@/components/navigation/public-header';
import { PublicFooter } from '@/components/navigation/public-footer';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-[#070709] text-slate-900 dark:text-white transition-colors duration-300 w-full overflow-x-hidden relative">
      {/* Fixed Header */}
      <PublicHeader />

      {/* Main 404 Content */}
      <main className="flex-1 flex flex-col items-center justify-center pt-24 sm:pt-28 pb-16 px-4 relative z-10">
        {/* Soft Ambient Aurora Glow */}
        <div
          className="pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-blue-600/10 dark:bg-blue-600/15 blur-[120px] rounded-full"
          aria-hidden="true"
        />

        <div className="w-full max-w-4xl mx-auto flex flex-col items-center text-center space-y-6">
          {/* Badge */}
          <Badge
            variant="outline"
            className="px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 border-blue-500/30 bg-blue-500/10 backdrop-blur-md"
          >
            HTTP 404 • Page Not Found
          </Badge>

          {/* Large Title */}
          <div className="space-y-2">
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight">
              Lost in the Cloud?
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-xl mx-auto leading-relaxed">
              The page you are looking for has moved or does not exist. While you are here, enjoy a quick round of the interactive USolve Ninja mini-game!
            </p>
          </div>

          {/* ───────────────────────────────────────────────────────────
              NINJA RUNNER ARCADE CABINET
          ─────────────────────────────────────────────────────────── */}
          <div className="w-full max-w-2xl rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#0c0d15]/90 backdrop-blur-xl shadow-2xl p-4 sm:p-6 overflow-hidden">
            {/* Arcade Frame Top Bar */}
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-200/60 dark:border-white/[0.08] text-[11px] font-mono text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Gamepad2 className="h-3.5 w-3.5 text-cyan-500" />
                  USOLVE NINJA ARCADE
                </span>
              </div>
              <span className="text-[10px] tracking-wide">JUMP: SPACE / TAP</span>
            </div>

            {/* Game Screen Container */}
            <div className="relative w-full h-[180px] sm:h-[220px] rounded-2xl bg-slate-900/90 dark:bg-[#05060a] border border-slate-800/80 dark:border-white/[0.06] overflow-hidden shadow-inner">
              <NinjaRunner
                groundY={780}
                ninjaColor1="#00d2ff"
                ninjaColor2="#3847ff"
                obstacleColor1="#3847ff"
                obstacleColor2="#00d2ff"
                soundEnabled={true}
              />
            </div>

            {/* Bottom Controls Indicator */}
            <div className="flex items-center justify-center gap-4 pt-3 text-[11px] text-slate-500 dark:text-slate-400">
              <span>⌨️ Space / Enter / ArrowUp to Jump</span>
              <span>•</span>
              <span>📱 Tap Screen on Mobile</span>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2 w-full sm:w-auto">
            <Button
              asChild
              size="lg"
              className="w-full sm:w-auto px-7 py-5 text-sm font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl shadow-lg border border-blue-400/30 transition-all hover:scale-[1.02]"
            >
              <Link href="/" prefetch={true} className="flex items-center gap-2">
                <Home className="h-4 w-4" />
                <span>Return to Home</span>
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              size="lg"
              className="w-full sm:w-auto px-7 py-5 text-sm font-semibold rounded-xl border-slate-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.04] text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08]"
            >
              <Link href="/join-us" prefetch={true} className="flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-blue-500 dark:text-blue-400" />
                <span>Become an Associate</span>
              </Link>
            </Button>
          </div>

          {/* Quick Helpful Directory Links */}
          <div className="pt-4 border-t border-slate-200/60 dark:border-white/[0.08] w-full max-w-lg">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
              Explore Popular Pages
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-slate-700 dark:text-slate-300">
              <Link href="/how-it-works" prefetch={true} className="hover:text-blue-500 transition-colors">
                How It Works
              </Link>
              <span>•</span>
              <Link href="/#timeline" className="hover:text-blue-500 transition-colors">
                Journey Timeline
              </Link>
              <span>•</span>
              <Link href="/#commission-math" className="hover:text-blue-500 transition-colors">
                Commission Math
              </Link>
              <span>•</span>
              <Link href="/faq" prefetch={true} className="hover:text-blue-500 transition-colors">
                FAQs
              </Link>
              <span>•</span>
              <Link href="/contact" prefetch={true} className="hover:text-blue-500 transition-colors">
                Contact Solutions
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <PublicFooter />
    </div>
  );
}
