'use client';

import React from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { BrandLogo } from '@/components/shared/brand-logo';
import { Mail, ShieldCheck, ArrowUpRight, Sparkles } from 'lucide-react';

const Putty = dynamic(() => import('@/components/ui/putty'), {
  ssr: false,
  loading: () => (
    <div className="w-40 h-40 rounded-full bg-cyan-500/5 animate-pulse flex items-center justify-center">
      <div className="text-cyan-400/60 text-xs font-mono">Loading...</div>
    </div>
  ),
});

export function PublicFooter() {
  return (
    <footer className="relative border-t border-white/[0.08] bg-[#050608] text-slate-300 overflow-hidden mt-auto transition-colors duration-300">
      {/* Background Aurora Radial Glow at Bottom */}
      <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[420px] bg-[radial-gradient(ellipse_90%_70%_at_50%_100%,rgba(0,210,254,0.18),rgba(99,102,241,0.14),transparent_75%)]" />

      <div className="container relative z-10 mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        {/* Main Content Grid: Integrated Putty Mascot living seamlessly beside the footer links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 items-center pb-12 border-b border-white/[0.06]">
          {/* Column 1: Brand & Overview (lg:col-span-4) */}
          <div className="lg:col-span-4 space-y-4">
            <BrandLogo variant="public" size="lg" />
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              USolve is India’s premier commercial technology network. We turn everyday business introductions into guaranteed weekly direct bank deposits for partners and associates nationwide.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-3">
              <a
                href="mailto:contact@usolve.in"
                className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors"
              >
                <Mail className="h-3.5 w-3.5 text-cyan-400" />
                <span>contact@usolve.in</span>
              </a>
              <span className="text-slate-600">•</span>
              <span className="text-[11px] text-emerald-400/90 flex items-center gap-1.5 font-medium">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                100% Free Forever
              </span>
            </div>
          </div>

          {/* Column 2: Platform Essential Links (lg:col-span-2) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
              <Sparkles className="h-3 w-3 text-cyan-400" />
              Platform
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <a href="#credential" className="hover:text-white transition-colors">
                  Associate ID Pass
                </a>
              </li>
              <li>
                <a href="#timeline" className="hover:text-white transition-colors">
                  Journey Timeline
                </a>
              </li>
              <li>
                <a href="#commission-math" className="hover:text-white transition-colors">
                  Commission Math
                </a>
              </li>
              <li>
                <a href="#associate-program" className="hover:text-white transition-colors">
                  Services
                </a>
              </li>
              <li>
                <a href="#reviews" className="hover:text-white transition-colors">
                  Associate Reviews
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-white transition-colors">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: The Integrated Putty Mascot (lg:col-span-3, living naturally between the columns) */}
          <div className="lg:col-span-3 flex flex-col items-center justify-center text-center">
            <div className="relative w-44 h-44 sm:w-52 sm:h-52 flex items-center justify-center">
              <Putty
                color="#00D2FE"
                faceColor="#FFFFFF"
                background="transparent"
                tracking="page"
                curiosity={85}
                dozeAfter={16}
                showCaption={false}
                className="w-full h-full"
              />
            </div>
            <div className="text-[11px] font-mono text-slate-400 mt-1 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
              <span>Interactive Mascot • Follows Cursor</span>
            </div>
          </div>

          {/* Column 4: Associate Portals & Trust (lg:col-span-3) */}
          <div className="lg:col-span-3 space-y-3 lg:pl-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Portals & Legal
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link
                  href="/join-us"
                  className="text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1 transition-colors"
                >
                  Become an Associate
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </li>
              <li>
                <Link href="/portal" className="hover:text-white transition-colors">
                  Associate Portal Dashboard
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Partner Sign In
                </Link>
              </li>
              <li>
                <Link href="/associate-terms" className="hover:text-white transition-colors">
                  Associate Protocol Agreement
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer Middle Meta Bar */}
        <div className="pt-6 pb-2 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} USolve Growth Platform. All rights reserved.</p>
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>Guaranteed Automated Friday Bank Settlements (UPI / NEFT)</span>
          </div>
        </div>

        {/* Cinematic Big Text Typography Gradient Aurora: "USOLVE" */}
        <div className="relative mt-10 pt-4 overflow-hidden flex flex-col items-center justify-center pointer-events-none select-none">
          {/* Radiant Aurora Flare Behind Text */}
          <div className="absolute -bottom-10 w-4/5 h-36 bg-gradient-to-t from-cyan-400/25 via-blue-600/15 to-transparent blur-3xl rounded-full" />
          
          <h2 className="relative text-[16vw] sm:text-[18vw] font-black tracking-[-0.04em] leading-[0.8] uppercase text-transparent bg-clip-text bg-gradient-to-b from-white/[0.22] via-white/[0.08] to-cyan-400/[0.03] text-center drop-shadow-[0_0_40px_rgba(0,210,254,0.18)]">
            USOLVE
          </h2>
        </div>
      </div>
    </footer>
  );
}
