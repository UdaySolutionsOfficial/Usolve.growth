'use client';

import React from 'react';

interface MarqueeSegment {
  text: string;
  variant: 'solid' | 'gradient' | 'outline' | 'accent-gold' | 'accent-cyan';
  glyph: string;
  glyphColor: string;
}

const SEGMENTS: MarqueeSegment[] = [
  {
    text: 'GUARANTEED WEEKLY DIRECT DEPOSITS',
    variant: 'solid',
    glyph: '✦',
    glyphColor: '#10b981', // Emerald
  },
  {
    text: 'UP TO ₹2,000 PER CLOSED CLIENT',
    variant: 'gradient',
    glyph: '⚡',
    glyphColor: '#fbbf24', // Amber
  },
  {
    text: '100% CRYPTOGRAPHIC AUDIT TRAILS',
    variant: 'outline',
    glyph: '★',
    glyphColor: '#c084fc', // Lavender
  },
  {
    text: 'ZERO QUOTAS • ZERO REGISTRATION FEES',
    variant: 'solid',
    glyph: '◈',
    glyphColor: '#38bdf8', // Cyan
  },
  {
    text: '₹10,000 MILESTONE ACCELERATOR',
    variant: 'accent-gold',
    glyph: '✦',
    glyphColor: '#34d399', // Mint
  },
  {
    text: '435+ ACTIVE GROWTH ASSOCIATES',
    variant: 'accent-cyan',
    glyph: '⚡',
    glyphColor: '#818cf8', // Indigo
  },
  {
    text: 'INSTANT 60-SECOND PARTNER ONBOARDING',
    variant: 'solid',
    glyph: '★',
    glyphColor: '#f43f5e', // Rose
  },
  {
    text: 'WE PITCH, CLOSE & DELIVER — YOU COLLECT',
    variant: 'gradient',
    glyph: '✦',
    glyphColor: '#60a5fa', // Blue
  },
];

export function CorporateMarquee() {
  return (
    <div className="relative w-full py-8 sm:py-12 overflow-hidden select-none z-20 pointer-events-auto">
      {/* Tilted Marquee Ribbon Container */}
      <div className="relative -rotate-[1.6deg] sm:-rotate-[1.8deg] scale-[1.04] sm:scale-[1.05] w-[108%] -left-[4%] origin-center transition-transform duration-300">
        
        {/* Glowing Ribbon Track */}
        <div className="relative border-y border-indigo-500/40 bg-gradient-to-r from-[#070814] via-[#0d1028] to-[#070814] py-3.5 sm:py-4.5 shadow-[0_12px_40px_rgba(0,0,0,0.85),0_0_25px_rgba(56,71,255,0.2)] backdrop-blur-2xl overflow-hidden">
          
          {/* Subtle Top & Bottom Hairline Accents */}
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-blue-400/50 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-400/40 to-transparent" />

          {/* Left and Right Fade Gradient Masks */}
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-24 sm:w-44 bg-gradient-to-r from-[#070709] via-[#070709]/80 to-transparent z-10"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-y-0 right-0 w-24 sm:w-44 bg-gradient-to-l from-[#070709] via-[#070709]/80 to-transparent z-10"
            aria-hidden="true"
          />

          {/* Continuous Infinite Scroller (Dual Track for 100% Seamless Loop) */}
          <div className="flex overflow-hidden">
            <div className="animate-marquee flex items-center gap-8 sm:gap-12 whitespace-nowrap">
              {SEGMENTS.concat(SEGMENTS).map((seg, idx) => {
                return (
                  <div key={idx} className="inline-flex items-center gap-8 sm:gap-12">
                    {/* Editorial Text Statement */}
                    <span
                      className={`text-sm sm:text-base md:text-lg tracking-wider sm:tracking-widest transition-all duration-300 ${
                        seg.variant === 'solid'
                          ? 'font-extrabold text-white drop-shadow-[0_2px_10px_rgba(255,255,255,0.25)]'
                          : seg.variant === 'gradient'
                          ? 'font-black bg-gradient-to-r from-blue-400 via-indigo-300 to-emerald-400 bg-clip-text text-transparent drop-shadow-[0_2px_14px_rgba(56,71,255,0.4)]'
                          : seg.variant === 'outline'
                          ? 'font-extrabold text-transparent [-webkit-text-stroke:1.2px_rgba(255,255,255,0.65)] hover:[-webkit-text-stroke:1.2px_#ffffff] transition-colors'
                          : seg.variant === 'accent-gold'
                          ? 'font-black text-amber-300 drop-shadow-[0_2px_12px_rgba(251,191,36,0.35)]'
                          : 'font-extrabold text-sky-300 drop-shadow-[0_2px_12px_rgba(56,189,248,0.35)]'
                      }`}
                    >
                      {seg.text}
                    </span>

                    {/* Handcrafted Glyph Separator */}
                    <span
                      className="text-sm sm:text-base font-bold select-none transition-transform duration-300 hover:scale-125"
                      style={{ color: seg.glyphColor }}
                    >
                      {seg.glyph}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CorporateMarquee;
