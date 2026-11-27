'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Globe,
  Code2,
  Megaphone,
  Video,
  BarChart2,
  ArrowRight,
  Sparkles,
  ChevronRight,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Layers,
  Zap,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export interface HallwayService {
  id: string;
  category: string;
  title: string;
  subtitle: string;
  description: string;
  commission: string;
  yieldBadge: string;
  isHighTicket: boolean;
  accentColor: {
    primary: string;
    border: string;
    bg: string;
    badge: string;
    glow: string;
  };
  icon: React.ElementType;
  keyPoints: string[];
  mockupKind: 'web' | 'software' | 'seo' | 'video' | 'ads';
}

const SERVICES_DATA: HallwayService[] = [
  {
    id: 'web-dev',
    category: 'HIGH-TICKET CORE SERVICE',
    title: 'Website Development',
    subtitle: 'Next.js 14 Corporate Portals & E-Commerce',
    description:
      'High-performance corporate platforms, headless e-commerce storefronts, and conversion-optimized landing architectures built for sub-second load times.',
    commission: '₹1,500 – ₹2,000',
    yieldBadge: 'HIGH REVENUE YIELD',
    isHighTicket: true,
    accentColor: {
      primary: 'text-blue-500 dark:text-blue-400',
      border: 'border-blue-500/30 dark:border-blue-400/30',
      bg: 'bg-blue-500/10 dark:bg-blue-500/[0.08]',
      badge: 'bg-blue-500/15 text-blue-600 dark:text-blue-300 border-blue-500/30',
      glow: 'rgba(59, 130, 246, 0.25)',
    },
    icon: Globe,
    keyPoints: [
      'Next.js 14 App Router & React Server Components',
      'Core Web Vitals 99+ guaranteed page performance',
      'Enterprise CMS, Stripe & Razorpay checkout funnels',
    ],
    mockupKind: 'web',
  },
  {
    id: 'software-dev',
    category: 'HIGH-TICKET CORE SERVICE',
    title: 'Software Development',
    subtitle: 'Bespoke SaaS Platforms & Internal Cloud ERPs',
    description:
      'Full-stack tailored SaaS products, internal business automation engines, multi-tenant databases, and mission-critical API ecosystems.',
    commission: '₹1,500 – ₹2,000',
    yieldBadge: 'HIGH REVENUE YIELD',
    isHighTicket: true,
    accentColor: {
      primary: 'text-indigo-500 dark:text-indigo-400',
      border: 'border-indigo-500/30 dark:border-indigo-400/30',
      bg: 'bg-indigo-500/10 dark:bg-indigo-500/[0.08]',
      badge: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border-indigo-500/30',
      glow: 'rgba(99, 102, 241, 0.25)',
    },
    icon: Code2,
    keyPoints: [
      'Multi-tenant cloud architecture with granular RBAC',
      'PostgreSQL & Supabase real-time database clusters',
      'Automated webhook pipelines, billing & ERP telemetry',
    ],
    mockupKind: 'software',
  },
  {
    id: 'digital-marketing',
    category: 'GROWTH RETAINER',
    title: 'Digital Marketing',
    subtitle: 'Data-Driven Search Acquisition & Technical SEO',
    description:
      'Organic search ranking dominance, domain authority engineering, keyword positioning, and full-funnel organic customer acquisition.',
    commission: 'Up to ₹1,000',
    yieldBadge: 'FAST-TURNAROUND RETAINER',
    isHighTicket: false,
    accentColor: {
      primary: 'text-purple-500 dark:text-purple-400',
      border: 'border-purple-500/30 dark:border-purple-400/30',
      bg: 'bg-purple-500/10 dark:bg-purple-500/[0.08]',
      badge: 'bg-purple-500/15 text-purple-600 dark:text-purple-300 border-purple-500/30',
      glow: 'rgba(168, 85, 247, 0.25)',
    },
    icon: Megaphone,
    keyPoints: [
      'Technical SEO audit & Core Web Vitals schema tuning',
      'High-intent commercial keyword rankings on Google',
      'Conversion Rate Optimization (CRO) heatmap funnels',
    ],
    mockupKind: 'seo',
  },
  {
    id: 'content-creation',
    category: 'COMMERCIAL MEDIA',
    title: 'Content Creation',
    subtitle: 'Studio Video Reels, Brand Visuals & Copywriting',
    description:
      'High-impact visual brand assets, cinematic commercial video reels, product photo assets, and corporate copywriting that closes deals.',
    commission: 'Up to ₹1,000',
    yieldBadge: 'CREATIVE DELIVERABLE',
    isHighTicket: false,
    accentColor: {
      primary: 'text-amber-500 dark:text-amber-400',
      border: 'border-amber-500/30 dark:border-amber-400/30',
      bg: 'bg-amber-500/10 dark:bg-amber-500/[0.08]',
      badge: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30',
      glow: 'rgba(245, 158, 11, 0.25)',
    },
    icon: Video,
    keyPoints: [
      'Studio 4K commercial videos & viral Instagram Reels',
      'Brand design guidelines, pitch decks & typography',
      'Executive B2B copywriting & service one-pagers',
    ],
    mockupKind: 'video',
  },
  {
    id: 'meta-ads',
    category: 'PAID PERFORMANCE ENGINE',
    title: 'Meta Advertising Funnels',
    subtitle: 'Precision Paid Social Acquisition via Meta CAPI',
    description:
      'Targeted Facebook and Instagram paid ad campaigns with server-side Conversions API (CAPI) telemetry, generating qualified appointments and customer purchases.',
    commission: 'Up to ₹1,000',
    yieldBadge: 'PERFORMANCE MARKETING',
    isHighTicket: false,
    accentColor: {
      primary: 'text-emerald-500 dark:text-emerald-400',
      border: 'border-emerald-500/30 dark:border-emerald-400/30',
      bg: 'bg-emerald-500/10 dark:bg-emerald-500/[0.08]',
      badge: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30',
      glow: 'rgba(16, 185, 129, 0.25)',
    },
    icon: BarChart2,
    keyPoints: [
      'Server-side Meta Conversions API (CAPI) pixel tracking',
      'Hyper-segmented custom & lookalike audience models',
      'Average 4.6x verified ROAS across client ad accounts',
    ],
    mockupKind: 'ads',
  },
];

/** Mockup Visual Components for each service discipline */
const ServiceMockup: React.FC<{ kind: HallwayService['mockupKind'] }> = ({ kind }) => {
  if (kind === 'web') {
    return (
      <div className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-900/90 text-slate-100 p-3 font-mono text-[11px] shadow-inner select-none overflow-hidden">
        {/* Browser header */}
        <div className="flex items-center justify-between pb-2 border-b border-white/10 mb-2.5">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
            <span className="ml-2 text-[10px] text-slate-400 truncate">portal.clientbrand.com</span>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
            <span>● 99.8% Speed</span>
          </div>
        </div>
        {/* Mini Layout representation */}
        <div className="space-y-2">
          <div className="h-14 rounded-lg bg-gradient-to-r from-blue-600/30 via-indigo-600/20 to-transparent p-2 border border-blue-500/20 flex flex-col justify-between">
            <div className="h-2 w-28 bg-blue-400/60 rounded" />
            <div className="flex justify-between items-end">
              <div className="h-1.5 w-16 bg-slate-400/40 rounded" />
              <div className="h-4 px-2 rounded bg-blue-500 text-[9px] text-white font-sans font-bold flex items-center">
                Launch
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <div className="rounded bg-white/[0.04] p-1.5 border border-white/5">
              <div className="text-[9px] text-slate-400">Core Vitals</div>
              <div className="text-xs font-bold text-emerald-400">99 / 100</div>
            </div>
            <div className="rounded bg-white/[0.04] p-1.5 border border-white/5">
              <div className="text-[9px] text-slate-400">FCP Latency</div>
              <div className="text-xs font-bold text-blue-400">0.38s</div>
            </div>
            <div className="rounded bg-white/[0.04] p-1.5 border border-white/5">
              <div className="text-[9px] text-slate-400">Conversion</div>
              <div className="text-xs font-bold text-purple-400">+42.8%</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'software') {
    return (
      <div className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-950/90 text-slate-100 p-3 font-mono text-[11px] shadow-inner select-none overflow-hidden">
        {/* Terminal Header */}
        <div className="flex items-center justify-between pb-2 border-b border-white/10 mb-2.5">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-slate-600" />
            <span className="text-[10px] text-indigo-400">usolve-core-daemon // v3.4.0</span>
          </div>
          <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-full">
            <span>● 99.99% Cloud Uptime</span>
          </div>
        </div>
        {/* Terminal logs */}
        <div className="space-y-1 text-[10px] text-slate-300 font-mono">
          <div className="flex items-center gap-1 text-slate-400">
            <span className="text-indigo-400 font-bold">$</span> docker compose up -d multi-tenant-db
          </div>
          <div className="text-emerald-400/90">[INFO] PostgreSQL cluster ready on port 5432</div>
          <div className="text-indigo-300/80">[AUTH] RBAC JWT tokens provisioned (12ms)</div>
          <div className="text-slate-400 flex items-center justify-between pt-1">
            <span>REST API Latency: <strong className="text-emerald-400">14ms</strong></span>
            <span className="text-indigo-400 font-bold">200 OK</span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'seo') {
    return (
      <div className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-900/90 text-slate-100 p-3 font-mono text-[11px] shadow-inner select-none overflow-hidden">
        {/* SEO Header */}
        <div className="flex items-center justify-between pb-2 border-b border-white/10 mb-2.5">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-purple-400 font-bold">Google Search Console</span>
          </div>
          <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
            +142% Traffic
          </span>
        </div>
        {/* Growth visual sparkline */}
        <div className="space-y-2">
          <div className="h-10 rounded bg-purple-950/40 border border-purple-500/20 p-1.5 flex items-end gap-1">
            <div className="w-1/6 h-[30%] bg-purple-500/40 rounded-t" />
            <div className="w-1/6 h-[45%] bg-purple-500/50 rounded-t" />
            <div className="w-1/6 h-[55%] bg-purple-500/60 rounded-t" />
            <div className="w-1/6 h-[70%] bg-purple-500/70 rounded-t" />
            <div className="w-1/6 h-[85%] bg-purple-500/80 rounded-t" />
            <div className="w-1/6 h-[100%] bg-purple-400 rounded-t" />
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-[10px]">
            <div className="rounded bg-white/[0.04] p-1 border border-white/5">
              <span className="text-slate-400">Position #1:</span> <strong className="text-emerald-400">28 Keywords</strong>
            </div>
            <div className="rounded bg-white/[0.04] p-1 border border-white/5">
              <span className="text-slate-400">Organic CTR:</span> <strong className="text-purple-400">8.4% (Top Tier)</strong>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'video') {
    return (
      <div className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-900/90 text-slate-100 p-3 font-mono text-[11px] shadow-inner select-none overflow-hidden">
        {/* Video Player Header */}
        <div className="flex items-center justify-between pb-2 border-b border-white/10 mb-2.5">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-[10px] text-amber-400 font-bold">4K Studio Cut • 60 FPS</span>
          </div>
          <span className="text-[10px] text-amber-400 font-semibold bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
            4.8M Viral Views
          </span>
        </div>
        {/* Video audio timeline visualizer */}
        <div className="space-y-2">
          <div className="h-10 rounded bg-amber-950/30 border border-amber-500/20 p-2 flex items-center justify-between">
            <div className="flex items-center gap-0.5 w-full">
              {[4, 8, 14, 20, 12, 6, 18, 24, 16, 10, 14, 22, 18, 8, 12, 16, 24, 14, 6].map((h, idx) => (
                <div
                  key={idx}
                  className="flex-1 bg-amber-400/80 rounded-full"
                  style={{ height: `${h}px` }}
                />
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-400">
            <span>Format: 9:16 Vertical Reel</span>
            <span className="text-amber-400 font-bold">Studio Mastered</span>
          </div>
        </div>
      </div>
    );
  }

  // Meta Ads
  return (
    <div className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-900/90 text-slate-100 p-3 font-mono text-[11px] shadow-inner select-none overflow-hidden">
      {/* Ads Telemetry Header */}
      <div className="flex items-center justify-between pb-2 border-b border-white/10 mb-2.5">
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] text-emerald-400 font-bold">Meta Ads Manager (CAPI)</span>
        </div>
        <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
          ● Active Campaign
        </span>
      </div>
      {/* Campaign Stats */}
      <div className="grid grid-cols-3 gap-1.5 text-center">
        <div className="rounded bg-white/[0.04] p-1.5 border border-white/5">
          <div className="text-[9px] text-slate-400">ROAS</div>
          <div className="text-xs font-bold text-emerald-400">4.62x</div>
        </div>
        <div className="rounded bg-white/[0.04] p-1.5 border border-white/5">
          <div className="text-[9px] text-slate-400">CPL</div>
          <div className="text-xs font-bold text-blue-400">₹340 / lead</div>
        </div>
        <div className="rounded bg-white/[0.04] p-1.5 border border-white/5">
          <div className="text-[9px] text-slate-400">Conv. Rate</div>
          <div className="text-xs font-bold text-emerald-400">14.2%</div>
        </div>
      </div>
    </div>
  );
};

export const ServicesHallway3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isClient, setIsClient] = useState(false);

  // RAF smoothing state
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Compute smooth scroll progression through the hallway
  useEffect(() => {
    if (!isClient) return;

    const onScroll = () => {
      const el = containerRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const totalScrollable = rect.height - viewportHeight;

      if (totalScrollable <= 0) return;

      // Progress 0 when container top hits viewport top, 1 when container bottom reaches viewport bottom
      const scrolled = -rect.top;
      const progress = Math.max(0, Math.min(1, scrolled / totalScrollable));
      targetProgressRef.current = progress;
    };

    const updateSmooth = () => {
      // Lerp smoothing (butter smooth deceleration)
      const diff = targetProgressRef.current - currentProgressRef.current;
      if (Math.abs(diff) > 0.0001) {
        currentProgressRef.current += diff * 0.12;
      } else {
        currentProgressRef.current = targetProgressRef.current;
      }

      setScrollProgress(currentProgressRef.current);

      // Determine currently focused card
      const count = SERVICES_DATA.length;
      // Map progress to card index with slight entrance & exit margins
      const rawCardIndex = currentProgressRef.current * (count - 0.2);
      const clampedIndex = Math.max(0, Math.min(count - 1, Math.round(rawCardIndex)));
      setActiveIndex(clampedIndex);

      rafIdRef.current = requestAnimationFrame(updateSmooth);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();
    rafIdRef.current = requestAnimationFrame(updateSmooth);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, [isClient]);

  // Jump to specific card in the hallway on click
  const scrollToCard = useCallback((cardIndex: number) => {
    const el = containerRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const scrollTop = window.scrollY;
    const totalScrollable = rect.height - window.innerHeight;
    const count = SERVICES_DATA.length;

    // Progress target for this card
    const targetP = cardIndex / (count - 0.2);
    const targetScrollY = scrollTop + rect.top + targetP * totalScrollable;

    window.scrollTo({
      top: targetScrollY,
      behavior: 'smooth',
    });
  }, []);

  return (
    <section
      id="associate-program"
      ref={containerRef}
      className="relative w-full bg-[#07080e] text-slate-100 transition-colors duration-300"
      style={{ height: '420vh' }}
      aria-label="High-Ticket Services 3D Hallway Walkthrough"
    >
      {/* ───────────────────────────────────────────────────────────
          STICKY VIEWPORT STAGE (Pinned while scrolling hallway)
      ─────────────────────────────────────────────────────────── */}
      <div
        ref={stageRef}
        className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between select-none"
        style={{
          perspective: '1000px',
          perspectiveOrigin: '50% 50%',
        }}
      >
        {/* ─────────────────────────────────────────────────────────
            1. ARCHITECTURAL HALLWAY BACKGROUND & DEPTH LIGHTING
        ───────────────────────────────────────────────────────── */}
        {/* Deep ambient radial corridor light at the vanishing end */}
        <div
          className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden"
          aria-hidden="true"
        >
          {/* Vanishing Portal Light */}
          <div
            className="w-[380px] h-[380px] sm:w-[500px] sm:h-[500px] rounded-full blur-[110px] transition-all duration-700 opacity-60"
            style={{
              background: `radial-gradient(circle, ${
                SERVICES_DATA[activeIndex]?.accentColor.glow || 'rgba(59, 130, 246, 0.25)'
              } 0%, rgba(99, 102, 241, 0.12) 50%, transparent 80%)`,
              transform: `scale(${1 + scrollProgress * 0.4})`,
            }}
          />

          {/* Perspective Floor Plane with metallic specular grid */}
          <div
            className="absolute bottom-0 w-full h-[45vh] pointer-events-none opacity-25"
            style={{
              background:
                'linear-gradient(to top, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
              transform: 'perspective(500px) rotateX(68deg) translateZ(-40px)',
              transformOrigin: 'bottom center',
              maskImage: 'linear-gradient(to top, black 20%, transparent 95%)',
              WebkitMaskImage: 'linear-gradient(to top, black 20%, transparent 95%)',
            }}
          />

          {/* Perspective Ceiling Rail */}
          <div
            className="absolute top-0 w-full h-[25vh] pointer-events-none opacity-15"
            style={{
              background:
                'linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
              transform: 'perspective(500px) rotateX(-68deg) translateZ(-40px)',
              transformOrigin: 'top center',
              maskImage: 'linear-gradient(to bottom, black 20%, transparent 95%)',
              WebkitMaskImage: 'linear-gradient(to bottom, black 20%, transparent 95%)',
            }}
          />

          {/* Converging Guide Laser Lines (Hallway Rails) */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse 65% 55% at 50% 50%, transparent 60%, rgba(0,0,0,0.8) 100%)',
            }}
          />
        </div>

        {/* ─────────────────────────────────────────────────────────
            2. TOP HEADER HUD / TITLE
        ───────────────────────────────────────────────────────── */}
        <div className="relative z-30 pt-8 sm:pt-10 px-4 sm:px-8 text-center max-w-4xl mx-auto transition-opacity duration-500">
          <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/30 mb-2 px-3 py-1 text-[11px] font-semibold tracking-wider uppercase">
            3D Walkthrough • What We Build
          </Badge>
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight">
            High-Ticket Services You Can Refer.
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-400 max-w-2xl mx-auto line-clamp-2">
            Scroll down the hallway to explore each high-converting technical discipline and your verified commission payout.
          </p>
        </div>

        {/* ─────────────────────────────────────────────────────────
            3. THE 3D CARDS HALLWAY WALKTHROUGH
        ───────────────────────────────────────────────────────── */}
        <div
          className="relative flex-1 w-full flex items-center justify-center overflow-visible"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {SERVICES_DATA.map((service, index) => {
            // Camera position along Z-axis
            const count = SERVICES_DATA.length;
            const focalGap = 650; // Distance between successive cards along Z
            const focalP = 1000; // Perspective focal depth
            const cameraZ = scrollProgress * (count - 0.2) * focalGap;

            // Delta depth of this card relative to camera
            const deltaZ = index * focalGap - cameraZ;

            // Perspective scale factor: P / (P + dz)
            const isAhead = deltaZ > 0;
            const scale = Math.max(0.15, focalP / (focalP + deltaZ));

            // Alternating wall side: -1 (left wall), 1 (right wall)
            const side = index % 2 === 0 ? -1 : 1;

            // Lateral spread on desktop vs mobile
            // When card reaches focus (deltaZ ~ 0), it moves toward center viewing position
            const focusT = Math.max(0, 1 - Math.abs(deltaZ) / (focalGap * 0.9));
            // On desktop: hang on walls (spread ~ 26vw), subtle center shift when in focus
            // On mobile: narrow spread so it remains perfectly legible on small screens
            const isMobile = typeof window !== 'undefined' ? window.innerWidth < 640 : false;
            const baseSpread = isMobile ? 12 : 240;
            const xOffset = side * (baseSpread * (1 - focusT * 0.35)) * scale;

            // Organic vertical offset along hallway
            const verticalOffsets = [-15, 12, -10, 16, -8];
            const yOffset = (verticalOffsets[index] || 0) * scale;

            // Wall tilt angle (rotates inward towards center corridor)
            // As card reaches active focus, it squares up (tilt diminishes to 3 deg) for optimal reading
            const baseTilt = -side * (isMobile ? 8 : 16);
            const tilt = baseTilt * (1 - focusT * 0.85);

            // Opacity & Atmospheric Depth Fog
            let opacity = 1;
            let blurPx = 0;

            if (deltaZ > 0) {
              // Approaching from far hallway distance
              const farCut = focalGap * 3.5;
              if (deltaZ > farCut) {
                opacity = 0;
              } else {
                const distRatio = deltaZ / farCut;
                opacity = Math.max(0, Math.min(1, 1 - Math.pow(distRatio, 1.4)));
                blurPx = distRatio * 7;
              }
            } else {
              // Passed by the camera into the foreground
              const nearCut = -focalP * 0.55;
              if (deltaZ < nearCut) {
                opacity = 0;
              } else {
                const passRatio = deltaZ / nearCut;
                opacity = Math.max(0, Math.min(1, 1 - passRatio));
                blurPx = passRatio * 4;
              }
            }

            // Occlusion layer: closer cards stack in front of farther cards
            const zIndex = 20000 - Math.round(deltaZ / 4);
            const isCardActive = activeIndex === index;

            return (
              <div
                key={service.id}
                className="absolute pointer-events-auto transition-filter duration-200"
                style={{
                  zIndex,
                  opacity: Math.max(0, Math.min(1, opacity)),
                  filter: blurPx > 0.5 ? `blur(${blurPx.toFixed(1)}px)` : 'none',
                  transform: `translate3d(${xOffset.toFixed(1)}px, ${yOffset.toFixed(
                    1
                  )}px, 0) scale(${scale.toFixed(3)}) perspective(1000px) rotateY(${tilt.toFixed(1)}deg)`,
                  transformOrigin: 'center center',
                  willChange: 'transform, opacity, filter',
                  visibility: opacity < 0.02 ? 'hidden' : 'visible',
                }}
              >
                {/* ───────────────────────────────────────────────────
                    THE METALLIC SERVICE CARD CONTAINER
                ─────────────────────────────────────────────────── */}
                <div
                  className={`relative w-[320px] sm:w-[390px] md:w-[420px] rounded-2xl border transition-all duration-300 p-5 sm:p-6 backdrop-blur-xl ${
                    isCardActive
                      ? 'border-white/30 bg-[#0d0e17]/95 shadow-[0_0_35px_rgba(0,0,0,0.8)]'
                      : 'border-white/[0.08] bg-[#0c0d15]/85 shadow-2xl'
                  }`}
                  style={{
                    boxShadow: isCardActive
                      ? `0 10px 40px -10px ${service.accentColor.glow}, 0 0 1px 1px rgba(255,255,255,0.15)`
                      : undefined,
                  }}
                >
                  {/* Active Specular Light Glow Pass */}
                  {isCardActive && (
                    <div
                      className="absolute inset-0 rounded-2xl pointer-events-none overflow-hidden"
                      aria-hidden="true"
                    >
                      <div className="absolute -top-1/2 left-0 right-0 h-full bg-gradient-to-b from-white/10 to-transparent opacity-60" />
                    </div>
                  )}

                  {/* Card Header: Icon, Category Badge & Deal Commission */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center border ${service.accentColor.bg} ${service.accentColor.border}`}
                      >
                        <service.icon className={`w-6 h-6 ${service.accentColor.primary}`} />
                      </div>
                      <div>
                        <span className="text-[10px] font-mono font-semibold tracking-wider text-slate-400 block uppercase">
                          {service.category}
                        </span>
                        <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight leading-tight">
                          {service.title}
                        </h3>
                      </div>
                    </div>
                  </div>

                  {/* Rich UI Discipline Mockup */}
                  <div className="mb-4">
                    <ServiceMockup kind={service.mockupKind} />
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-300 leading-relaxed mb-4">
                    {service.description}
                  </p>

                  {/* Bullet Points */}
                  <div className="space-y-1.5 mb-5 border-t border-white/[0.06] pt-3">
                    {service.keyPoints.map((point, pIdx) => (
                      <div key={pIdx} className="flex items-center gap-2 text-[11px] text-slate-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
                        <span className="truncate">{point}</span>
                      </div>
                    ))}
                  </div>

                  {/* Bottom Footer: Commission Yield & CTA */}
                  <div className="flex items-center justify-between pt-3 border-t border-white/[0.08]">
                    <div>
                      <div className="text-[10px] font-mono text-slate-400 uppercase">
                        Standard Commission
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-base sm:text-lg font-extrabold font-mono ${service.accentColor.primary}`}>
                          {service.commission}
                        </span>
                        <span className="text-[10px] text-slate-400">/ closed deal</span>
                      </div>
                    </div>

                    <Link href="/join-us">
                      <Button
                        size="sm"
                        className={`text-xs font-semibold px-3.5 py-1.5 rounded-lg border transition-all ${
                          isCardActive
                            ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-md hover:scale-105'
                            : 'bg-white/10 hover:bg-white/20 text-slate-200 border-white/10'
                        }`}
                      >
                        Refer Client
                        <ChevronRight className="w-3.5 h-3.5 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* ───────────────────────────────────────────────────
                    METALLIC FLOOR REFLECTION (Mirrored with fade mask)
                ─────────────────────────────────────────────────── */}
                <div
                  className="hidden md:block w-full rounded-2xl pointer-events-none mt-2 opacity-25"
                  style={{
                    transform: 'scaleY(-0.7) blur(1.5px)',
                    transformOrigin: 'top center',
                    maskImage: 'linear-gradient(to top, rgba(0,0,0,0.3) 0%, transparent 60%)',
                    WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.3) 0%, transparent 60%)',
                    filter: 'grayscale(30%)',
                  }}
                  aria-hidden="true"
                >
                  <div className="w-full h-24 rounded-2xl bg-gradient-to-b from-white/10 via-white/5 to-transparent border border-white/5" />
                </div>
              </div>
            );
          })}
        </div>

        {/* ─────────────────────────────────────────────────────────
            4. BOTTOM TELEMETRY DOCK / HALLWAY NAVIGATION CONTROLS
        ───────────────────────────────────────────────────────── */}
        <div className="relative z-30 pb-6 sm:pb-8 px-4 flex flex-col items-center gap-3">
          {/* Active Service Telemetry Pill */}
          <div className="flex items-center gap-3 px-4 py-2 rounded-full border border-white/10 bg-[#0c0d16]/90 backdrop-blur-md shadow-xl text-xs font-mono">
            <span className="text-blue-400 font-bold">
              0{activeIndex + 1} / 0{SERVICES_DATA.length}
            </span>
            <span className="text-white/20">|</span>
            <span className="text-white font-medium truncate max-w-[180px] sm:max-w-xs">
              {SERVICES_DATA[activeIndex]?.title}
            </span>
            <span className="text-white/20">|</span>
            <span className="text-emerald-400 font-semibold font-mono">
              {SERVICES_DATA[activeIndex]?.commission}
            </span>
          </div>

          {/* Interactive Navigation Dots (Clickable to jump to any card in the corridor) */}
          <div className="flex items-center gap-2">
            {SERVICES_DATA.map((srv, idx) => {
              const isSelected = activeIndex === idx;
              return (
                <button
                  key={srv.id}
                  onClick={() => scrollToCard(idx)}
                  className={`group relative py-1.5 px-2 rounded-full transition-all flex items-center justify-center focus:outline-none focus:ring-1 focus:ring-blue-400`}
                  title={`Jump to ${srv.title}`}
                  aria-label={`Jump to service ${idx + 1}: ${srv.title}`}
                >
                  <span
                    className={`block rounded-full transition-all duration-300 ${
                      isSelected
                        ? 'w-8 h-2 bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]'
                        : 'w-2 h-2 bg-white/20 group-hover:bg-white/50'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Subtle scroll hint */}
          <div className="text-[11px] text-slate-500 flex items-center gap-1.5 animate-pulse">
            <span>Scroll down to walk the hallway</span>
            <span className="text-xs">↓</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesHallway3D;
