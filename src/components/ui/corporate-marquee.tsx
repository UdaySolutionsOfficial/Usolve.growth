'use client';

import React from 'react';
import {
  Banknote,
  Zap,
  ShieldCheck,
  TrendingUp,
  Award,
  Sparkles,
  Users,
  CheckCircle2,
  Lock,
  Globe,
} from 'lucide-react';

interface MarqueeItem {
  icon: React.ElementType;
  label: string;
  detail: string;
  badge: string;
  accent: string;
}

const MARQUEE_ITEMS: MarqueeItem[] = [
  {
    icon: Banknote,
    label: 'Guaranteed Weekly Friday Deposits',
    detail: 'Direct Bank & UPI Transfer',
    badge: '100% Payout Rate',
    accent: '#10b981', // Emerald
  },
  {
    icon: Zap,
    label: 'Up to ₹2,000 / Closed Client',
    detail: 'Tier 2 Permanent Accelerator',
    badge: 'High Yield',
    accent: '#38bdf8', // Sky Cyan
  },
  {
    icon: ShieldCheck,
    label: '100% Cryptographic Audit Trail',
    detail: 'Immutable Lead Lock',
    badge: 'Enterprise Security',
    accent: '#818cf8', // Indigo
  },
  {
    icon: Users,
    label: '435+ Active Growth Partners',
    detail: 'Nationwide Network',
    badge: 'Verified Scale',
    accent: '#c084fc', // Purple
  },
  {
    icon: Award,
    label: '₹10,000 Milestone Bonus at 5 Clients',
    detail: 'Retroactive Lump Sum',
    badge: 'Instant Unlock',
    accent: '#fbbf24', // Amber
  },
  {
    icon: Globe,
    label: 'Custom Web & Enterprise Software',
    detail: 'USolve Pitches, Closes & Builds',
    badge: 'High Conversion',
    accent: '#34d399', // Mint
  },
  {
    icon: TrendingUp,
    label: 'High-ROI Meta & Google Ad Funnels',
    detail: 'Full Fulfillment Engine',
    badge: 'Turnkey Delivery',
    accent: '#f43f5e', // Rose
  },
  {
    icon: CheckCircle2,
    label: 'Zero Quotas • Zero Registration Fees',
    detail: '100% Free Forever Access',
    badge: 'Zero Risk',
    accent: '#10b981', // Emerald
  },
  {
    icon: Lock,
    label: 'Official Associate Digital Credential',
    detail: 'Instant Cryptographic ID',
    badge: 'Live Status',
    accent: '#60a5fa', // Blue
  },
];

export function CorporateMarquee() {
  return (
    <div className="relative w-full border-y border-white/[0.08] bg-[#050609]/95 backdrop-blur-xl py-3.5 sm:py-4 overflow-hidden z-20 select-none">
      {/* Edge gradient masks for smooth fade in/out */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-20 sm:w-36 bg-gradient-to-r from-[#070709] via-[#070709]/80 to-transparent z-10"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 w-20 sm:w-36 bg-gradient-to-l from-[#070709] via-[#070709]/80 to-transparent z-10"
        aria-hidden="true"
      />

      {/* Infinite scrolling dual-track */}
      <div className="flex overflow-hidden">
        <div className="animate-marquee flex items-center gap-4 sm:gap-6">
          {MARQUEE_ITEMS.concat(MARQUEE_ITEMS).map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="group/item inline-flex items-center gap-2.5 rounded-full border border-white/[0.07] bg-white/[0.025] hover:bg-white/[0.06] hover:border-white/20 px-3.5 sm:px-4 py-1.5 transition-all duration-200 cursor-default"
              >
                <div
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: `${item.accent}20`,
                    color: item.accent,
                  }}
                >
                  <Icon className="h-3 w-3" />
                </div>

                <span className="text-xs sm:text-sm font-semibold text-white tracking-tight whitespace-nowrap">
                  {item.label}
                </span>

                <span className="text-white/20 text-xs">•</span>

                <span className="text-[11px] sm:text-xs text-slate-400 font-normal whitespace-nowrap">
                  {item.detail}
                </span>

                <span
                  className="hidden md:inline-flex rounded-full px-2 py-0.5 text-[10px] font-mono font-medium tracking-wide border whitespace-nowrap"
                  style={{
                    color: item.accent,
                    borderColor: `${item.accent}40`,
                    backgroundColor: `${item.accent}12`,
                  }}
                >
                  {item.badge}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default CorporateMarquee;
