'use client';

import React from 'react';

interface MarqueeItem {
  type: 'quote' | 'ledger' | 'milestone';
  content: string;
  source: string;
  meta?: string;
  tagColor?: string;
}

const HUMAN_STORIES: MarqueeItem[] = [
  {
    type: 'quote',
    content: '“Closed my 5th client on Wednesday — the ₹10,000 milestone bonus hit my HDFC account Friday morning.”',
    source: 'Rahul V.',
    meta: 'Mumbai Associate',
    tagColor: '#34d399',
  },
  {
    type: 'ledger',
    content: 'Direct NEFT Settlement: ₹18,50,000+ disbursed across 435+ active partners nationwide.',
    source: 'Live Friday Ledger',
    meta: '100% Cryptographic Audit',
    tagColor: '#38bdf8',
  },
  {
    type: 'quote',
    content: '“Zero cold calling or slides. I simply introduced our family dental clinic that needed a Meta Ads funnel.”',
    source: 'Dr. K. Nair',
    meta: 'Partner #US-GA-88419',
    tagColor: '#818cf8',
  },
  {
    type: 'milestone',
    content: 'Nexus Logistics Warehouse ERP signed — ₹2,000 instant commission settlement queued for Friday.',
    source: 'Commercial Pipeline',
    meta: 'Turnkey Fulfillment',
    tagColor: '#f59e0b',
  },
  {
    type: 'quote',
    content: '“USolve demoed the software and closed the deal in 48 hours. I collected ₹2,000 for a 2-minute WhatsApp intro.”',
    source: 'Ananya S.',
    meta: 'Hyderabad Associate',
    tagColor: '#c084fc',
  },
  {
    type: 'ledger',
    content: 'Guaranteed ₹2,000 per deal on every closed client — zero quotas, zero upfront investment, forever.',
    source: 'Partner Guarantee',
    meta: 'Zero Guesswork',
    tagColor: '#10b981',
  },
  {
    type: 'quote',
    content: '“No meetings, no quota pressure, and no technical headaches. The cleanest side-income protocol in tech.”',
    source: 'Vikram M.',
    meta: 'Pune Partner',
    tagColor: '#fb7185',
  },
];

export function CorporateMarquee() {
  return (
    <div className="relative w-full py-8 sm:py-14 overflow-hidden select-none z-20 pointer-events-auto">
      {/* Tilted Marquee Ribbon Container — Chic -2deg angle crossing between hero and associate credential */}
      <div className="relative -rotate-[2deg] sm:-rotate-[2.2deg] scale-[1.05] sm:scale-[1.06] w-[112%] -left-[6%] origin-center transition-transform duration-300">
        {/* Obsidian Glass Ribbon Track */}
        <div className="relative border-y border-blue-500/30 dark:border-indigo-500/40 bg-slate-900/90 dark:bg-gradient-to-r dark:from-[#060710] dark:via-[#0c0f26] dark:to-[#060710] py-3.5 sm:py-4.5 shadow-[0_16px_50px_rgba(0,0,0,0.5),0_0_30px_rgba(56,71,255,0.18)] backdrop-blur-2xl overflow-hidden">
          {/* Subtle Top & Bottom Hairline Accents */}
          <div className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-indigo-400/50 to-transparent" />

          {/* Left and Right Fade Gradient Masks */}
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-24 sm:w-48 bg-gradient-to-r from-slate-900 dark:from-[#070709] via-slate-900/80 dark:via-[#070709]/80 to-transparent z-10"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-y-0 right-0 w-24 sm:w-48 bg-gradient-to-l from-slate-900 dark:from-[#070709] via-slate-900/80 dark:via-[#070709]/80 to-transparent z-10"
            aria-hidden="true"
          />

          {/* Continuous Infinite Scroller (Dual Track for 100% Seamless Loop) */}
          <div className="flex overflow-hidden">
            <div className="animate-marquee flex items-center gap-10 sm:gap-14 whitespace-nowrap">
              {HUMAN_STORIES.concat(HUMAN_STORIES).map((item, idx) => {
                return (
                  <div key={idx} className="inline-flex items-center gap-4 sm:gap-6">
                    {/* Source / Category Tag */}
                    <span
                      className="font-mono text-[11px] sm:text-xs tracking-wider uppercase px-2.5 py-0.5 rounded-md border font-semibold"
                      style={{
                        color: item.tagColor || '#38bdf8',
                        borderColor: `${item.tagColor}40`,
                        backgroundColor: `${item.tagColor}15`,
                      }}
                    >
                      {item.source}
                    </span>

                    {/* Human Quote / Statement */}
                    <span className="text-sm sm:text-base font-medium text-slate-100 tracking-normal drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">
                      {item.content}
                    </span>

                    {/* Meta indicator */}
                    {item.meta && (
                      <span className="text-xs font-mono text-slate-400 dark:text-slate-400 hidden md:inline-block">
                        [{item.meta}]
                      </span>
                    )}

                    {/* Handcrafted Glyph Separator */}
                    <span className="text-cyan-400/80 text-sm font-bold select-none ml-2">
                      ✦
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
