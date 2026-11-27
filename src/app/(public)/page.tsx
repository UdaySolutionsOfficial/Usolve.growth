'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  ShieldCheck,
  Zap,
  Globe,
  Code2,
  Megaphone,
  Video,
  BarChart2,
  HelpCircle,
  ChevronDown,
  DollarSign,
  Briefcase,
  Layers,
  ArrowUpRight,
  Lock,
  Wallet,
  Building2,
  Cpu,
  Clock,
  Check,
  Award,
  CreditCard,
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import CorporateMarquee from '@/components/ui/corporate-marquee';
import AssociateJourneyTimeline from '@/components/ui/associate-journey-timeline';
import KineticTextReveal from '@/components/ui/kinetic-text-reveal';
import { ScrollReveal } from '@/components/ui/scroll-reveal';

// Blazing fast dynamic imports: Defer heavy Three.js & WebGL2 to client after instant initial paint
const LaserFlow = dynamic(() => import('@/components/ui/laser-flow'), {
  ssr: false,
});

const Lanyard = dynamic(() => import('@/components/ui/lanyard'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center animate-pulse">
      <div className="w-48 h-72 rounded-3xl bg-white/[0.03] border border-white/10" />
    </div>
  ),
});

export default function HomePage() {
  const cardRef = useRef<HTMLDivElement>(null);

  // Kinetic typography state
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // Calculator State
  const [calcClients, setCalcClients] = useState<number>(5);

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Milestone Math
  const isMilestone = calcClients >= 5;
  const ratePerClient = isMilestone ? 2000 : 1500;
  const totalEarnings = calcClients * ratePerClient;
  const weeklyEstimate = Math.round(totalEarnings / 4);
  const annualProjection = totalEarnings * 12;

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const usolveLetters = ['U', 'S', 'O', 'L', 'V', 'E'];

  return (
    <div className="relative min-h-screen bg-slate-50 dark:bg-[#070709] text-slate-900 dark:text-white transition-colors duration-300 selection:bg-blue-600/30 selection:text-blue-200">
      {/* ───────────────────────────────────────────────────────────
          1. HERO SECTION WITH LASERFLOW & KINETIC TEXT REVEAL
      ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-12 pb-24 md:pt-16 md:pb-32">
        {/* LaserFlow WebGL2 Light Canvas */}
        <div className="absolute inset-0 z-0 pointer-events-none opacity-85">
          <LaserFlow
            surfaceRef={cardRef}
            beamPosition={0.5}
            color="#3847ff"
            intensity={1.8}
            flare={1.5}
            spread={1.5}
            spill={1.0}
            fog={0.25}
            dust={1.6}
            revealRadius={240}
            revealOpacity={0.6}
          />
        </div>

        {/* Ambient Glow & Grid Accents */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(56,71,255,0.18),transparent_70%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.03)_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

        <div className="container relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
          {/* Top Protocol Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1 text-xs font-semibold text-blue-600 dark:text-blue-300 backdrop-blur-md mb-6 shadow-[0_0_15px_rgba(56,71,255,0.15)]">
            <span className="flex h-2 w-2 rounded-full bg-blue-500 dark:bg-blue-400 animate-pulse" />
            <span>COMMERCIAL ASSOCIATE REVENUE PROTOCOL</span>
            <span className="text-blue-400">•</span>
            <span className="text-slate-700 dark:text-white/80">100% FREE ACCESS</span>
          </div>

          {/* On-Load Super Kinetic Text Revealing of Company Name: USOLVE */}
          <div className="mb-3 select-none flex items-center justify-center gap-2 sm:gap-4 md:gap-6">
            {usolveLetters.map((char, i) => (
              <span
                key={i}
                className={`text-6xl sm:text-8xl md:text-9xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-slate-900 via-slate-700 to-slate-500 dark:from-white dark:via-slate-200 dark:to-slate-400 drop-shadow-[0_12px_24px_rgba(56,71,255,0.25)] transition-all duration-700 ${
                  mounted ? 'opacity-100 translate-y-0 scale-100 blur-0' : 'opacity-0 translate-y-8 scale-90 blur-md'
                }`}
                style={{
                  transitionDelay: `${i * 90}ms`,
                  display: 'inline-block',
                }}
              >
                {char}
              </span>
            ))}
          </div>

          <div className="text-xs sm:text-sm font-semibold tracking-[0.3em] uppercase text-blue-600 dark:text-blue-400 mb-6">
            GROWTH PARTNER OPERATING SYSTEM
          </div>

          {/* SaaS Headline */}
          <h1 className="max-w-4xl text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15] mb-6">
            Turn Real Business Referrals Into{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-500 dark:from-blue-400 dark:via-indigo-300 dark:to-emerald-400">
              Guaranteed Weekly Direct Deposits.
            </span>
          </h1>

          {/* SaaS Sub-headline in simple plain English */}
          <p className="max-w-2xl text-sm sm:text-base md:text-lg text-slate-600 dark:text-slate-300 leading-relaxed mb-8">
            You introduce businesses that need websites, software, digital marketing, or Meta ads.
            USolve pitches, closes, and delivers the work. You collect up to <strong className="text-slate-900 dark:text-white font-semibold">₹2,000 per closed client</strong> every single Friday.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto mb-12">
            <Link href="/join-us" className="w-full sm:w-auto">
              <Button
                size="lg"
                className="w-full sm:w-auto px-8 py-6 text-sm font-semibold bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl shadow-[0_0_30px_rgba(56,71,255,0.35)] border border-blue-400/30 transition-all hover:scale-[1.02] group"
              >
                Become a Growth Associate
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
            <Link href="#commission-math" className="w-full sm:w-auto">
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto px-6 py-6 text-sm font-medium border-slate-300 dark:border-white/10 bg-white/70 dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/[0.08] text-slate-800 dark:text-slate-200 rounded-xl backdrop-blur-md transition-all"
              >
                See Commission Math
              </Button>
            </Link>
          </div>

          {/* Platform Trust Pill Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 max-w-4xl w-full text-left mb-8">
            <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white/80 dark:bg-white/[0.02] backdrop-blur-md p-3.5 shadow-sm">
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1.5">
                <Wallet className="h-3.5 w-3.5 text-blue-500 dark:text-blue-400" />
                Total Disbursed
              </div>
              <div className="text-lg font-bold text-slate-900 dark:text-white tabular-nums">₹18,50,000+</div>
              <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">100% Verified Ledgers</div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white/80 dark:bg-white/[0.02] backdrop-blur-md p-3.5 shadow-sm">
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400" />
                Settlement Cycle
              </div>
              <div className="text-lg font-bold text-slate-900 dark:text-white">Every Friday</div>
              <div className="text-[11px] text-blue-600 dark:text-blue-400 font-medium">Direct Bank Deposit</div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white/80 dark:bg-white/[0.02] backdrop-blur-md p-3.5 shadow-sm">
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-purple-500 dark:text-purple-400" />
                Associate Network
              </div>
              <div className="text-lg font-bold text-slate-900 dark:text-white tabular-nums">435+ Active</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Nationwide Partners</div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white/80 dark:bg-white/[0.02] backdrop-blur-md p-3.5 shadow-sm">
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />
                Zero Investment
              </div>
              <div className="text-lg font-bold text-slate-900 dark:text-white">₹0 Joining Fee</div>
              <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">0 Quotas • 0 Cold Calls</div>
            </div>
          </div>

          {/* ───────────────────────────────────────────────────────────
              SURFACE CARD (Target of LaserFlow beam)
          ─────────────────────────────────────────────────────────── */}
          <div
            ref={cardRef}
            className="relative w-full max-w-4xl mx-auto rounded-2xl border border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0b0b0e]/95 backdrop-blur-2xl p-5 sm:p-7 text-left shadow-xl dark:shadow-2xl transition-all duration-300 animate-laser-glow border-t-2 border-t-indigo-500/80"
          >
            {/* macOS Chrome Header Bar */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-4 mb-5">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-red-500/80" />
                <span className="h-3 w-3 rounded-full bg-amber-500/80" />
                <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
                <span className="ml-2 text-xs font-mono text-slate-500 dark:text-slate-400 hidden sm:inline">
                  associate-telemetry.usolve.in/live-feed
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-ping" />
                  Live Settlement Engine
                </span>
              </div>
            </div>

            {/* Dashboard Telemetry Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-50/80 dark:bg-white/[0.02] p-4">
                <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Current Cycle Earnings</div>
                <div className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">₹26,000</div>
                <div className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1 font-medium">
                  <TrendingUp className="h-3 w-3" />
                  +₹10,000 Milestone Bonus Applied
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-50/80 dark:bg-white/[0.02] p-4">
                <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Verified Client Referrals</div>
                <div className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">13 Deals</div>
                <div className="text-xs text-blue-600 dark:text-blue-400 mt-1">8 Settled • 5 In Closing Pipeline</div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-50/80 dark:bg-white/[0.02] p-4">
                <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Active Rate Tier</div>
                <div className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 tabular-nums">₹2,000 / deal</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Tier 2 Accelerator (Permanent)</div>
              </div>
            </div>

            {/* Live Deals Pipeline Feed */}
            <div className="rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-100/60 dark:bg-[#070709]/80 overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-200 dark:border-white/[0.06] flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>Recent Referral Ledger</span>
                <span>Real-Time Payout Status</span>
              </div>
              <div className="divide-y divide-slate-200 dark:divide-white/[0.04] text-xs">
                <div className="px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-7 w-7 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 font-semibold">
                      A
                    </div>
                    <div>
                      <div className="font-medium text-slate-900 dark:text-white">Apollo Healthcare Labs</div>
                      <div className="text-slate-500 dark:text-slate-400 text-[11px]">Website & Booking Engine</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">+₹2,000</span>
                    <div className="text-[10px] text-emerald-600/80 dark:text-emerald-400/80 font-mono">Verified • Settling Fri</div>
                  </div>
                </div>

                <div className="px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-7 w-7 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-600 dark:text-purple-400 font-semibold">
                      M
                    </div>
                    <div>
                      <div className="font-medium text-slate-900 dark:text-white">Metro Dental Clinics</div>
                      <div className="text-slate-500 dark:text-slate-400 text-[11px]">Meta Advertising Lead Funnel</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">+₹2,000</span>
                    <div className="text-[10px] text-emerald-600/80 dark:text-emerald-400/80 font-mono">Client Invoiced</div>
                  </div>
                </div>

                <div className="px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-7 w-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-semibold">
                      N
                    </div>
                    <div>
                      <div className="font-medium text-slate-900 dark:text-white">Nexus Logistics Hub</div>
                      <div className="text-slate-500 dark:text-slate-400 text-[11px]">Custom Warehouse ERP Portal</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-blue-600 dark:text-blue-400 tabular-nums">+₹2,000</span>
                    <div className="text-[10px] text-blue-600/80 dark:text-blue-400/80 font-mono">Contract Signed</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────────────────────────────────────────────────
          1.5 HIGH-VALUE CORPORATE TRUST & SETTLEMENT MARQUEE
      ─────────────────────────────────────────────────────────── */}
      <CorporateMarquee />

      {/* ───────────────────────────────────────────────────────────
          2. OFFICIAL ASSOCIATE CREDENTIAL & 3D LANYARD SHOWCASE (#credential)
      ─────────────────────────────────────────────────────────── */}
      <section id="credential" className="relative pt-12 pb-24 md:pt-16 md:pb-32 border-t border-white/[0.08] bg-[#07080e] overflow-hidden">
        {/* Ambient background glow behind 3D lanyard */}
        <div
          className="absolute right-0 top-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-l from-blue-600/15 via-indigo-600/10 to-transparent blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Column: Inviting Text & Value Proposition */}
            <div className="lg:col-span-6 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-semibold text-indigo-400 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Official Associate Pass • Instant Digital ID</span>
              </div>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-[1.15]">
                Your Official Pass to{' '}
                <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
                  Commercial Freedom.
                </span>
              </h2>

              <div className="space-y-4 text-base sm:text-lg text-slate-300 font-normal leading-relaxed">
                <p>
                  When you register with USolve, you don't just get access to a CRM dashboard — you become an officially credentialed <strong className="text-white font-semibold">Growth Partner</strong>. Represent USolve's commercial technology services with pride and total confidence whenever speaking to local founders, business owners, doctors, and agency directors.
                </p>
                <p className="text-sm sm:text-base text-slate-400">
                  No cold calling. No technical requirements. Simply share your verified Associate ID, introduce businesses that need modern websites, software, digital marketing, or Meta ads, and collect up to <strong className="text-emerald-400 font-medium">₹2,000 per closed client</strong> every single Friday.
                </p>
              </div>

              {/* Feature Highlights Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                  <div className="flex items-center gap-2.5 text-white font-semibold text-sm mb-1">
                    <ShieldCheck className="h-4 w-4 text-blue-400" />
                    <span>Cryptographic Partner ID</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Every lead you submit is locked to your Partner ID with immutable audit trails.
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                  <div className="flex items-center gap-2.5 text-white font-semibold text-sm mb-1">
                    <CreditCard className="h-4 w-4 text-emerald-400" />
                    <span>Weekly Friday Transfers</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Automated direct bank deposits via UPI / NEFT with zero payout deduction fees.
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                  <div className="flex items-center gap-2.5 text-white font-semibold text-sm mb-1">
                    <Zap className="h-4 w-4 text-indigo-400" />
                    <span>Instant Digital Activation</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Zero waiting, zero interviews. Complete the 60-second signup and start referring immediately.
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                  <div className="flex items-center gap-2.5 text-white font-semibold text-sm mb-1">
                    <Award className="h-4 w-4 text-amber-400" />
                    <span>5-Client Milestone Boost</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Hit 5 client closures and retroactively boost all 5 deals to ₹2,000 (₹10,000 lump sum!).
                  </p>
                </div>
              </div>

              {/* Call-to-action & Trust Note */}
              <div className="pt-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <Link href="/join-us">
                  <Button
                    size="lg"
                    className="h-12 px-8 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl shadow-[0_0_25px_rgba(37,99,235,0.4)] transition-all hover:scale-[1.02] flex items-center gap-2"
                  >
                    <span>Claim Your Associate Pass</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <div className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>100% Free Forever • Zero Upfront Cost</span>
                </div>
              </div>
            </div>

            {/* Right Column: Free-Floating 3D Physics Lanyard Card (Unboxed, strap originating directly from top of section) */}
            <div className="lg:col-span-6 relative flex items-center justify-center min-h-[660px] sm:min-h-[720px] lg:min-h-[800px] -mt-10 sm:-mt-14 lg:-mt-24 pointer-events-auto">
              <div className="relative w-full h-[680px] sm:h-[740px] lg:h-[820px]">
                <Lanyard
                  frontImage="/assets/lanyard/card-front.png"
                  backImage="/assets/lanyard/card-back.png"
                  strapImage="/assets/lanyard/card-strap.png"
                  cardColor="#080911"
                  strapColor="#0a0c16"
                  orientation="portrait"
                  finish="glossy"
                  metal="silver"
                  gravity={0.85}
                  damping={0.45}
                  elasticity={0.5}
                  breeze={0.35}
                  interactive={true}
                  intro={true}
                  className="w-full h-full"
                />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ───────────────────────────────────────────────────────────
          3. ASSOCIATE ONBOARDING & EARNINGS JOURNEY TIMELINE (#timeline)
      ─────────────────────────────────────────────────────────── */}
      <AssociateJourneyTimeline />

      {/* ───────────────────────────────────────────────────────────
          3.5 INSPIRATIONAL KINETIC STATEMENT — "JOIN USOLVE TODAY"
      ─────────────────────────────────────────────────────────── */}
      <KineticTextReveal
        badge="JOIN USOLVE TODAY"
        headlineWords={[
          'Join',
          'USolve',
          'Today.',
          'Turn',
          'Everyday',
          'Introductions',
          'Into',
          'Guaranteed',
          'Friday',
          'Deposits.',
        ]}
        quote="Every founder, doctor, retailer, and agency owner you know needs custom software, web apps, or Meta ad funnels. You don't need to code or pitch. You make the 30-second introduction — our enterprise engineering team closes and fulfills the contract — and guaranteed commissions land in your bank every single Friday."
        authorOrMeta="Official USolve Associate Protocol • 100% Free Forever • Zero Upfront Cost"
        ctaText="Claim Free Associate Pass"
        ctaHref="/join-us"
        secondaryCtaText="See Commission Math"
        secondaryCtaHref="#commission-math"
        theme="blue-indigo"
      />

      {/* ───────────────────────────────────────────────────────────
          4. SIMPLE ENGLISH EQUATIONS SECTION (#commission-math)
      ─────────────────────────────────────────────────────────── */}
      <section id="commission-math" className="relative py-20 border-t border-slate-200 dark:border-white/[0.08] bg-slate-100/70 dark:bg-[#09090d] transition-colors duration-300">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal blurAmount={8} yOffset={20}>
            <div className="text-center max-w-3xl mx-auto mb-16">
              <Badge className="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30 mb-3">
                TRANSPARENT REVENUE MATH
              </Badge>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                The Math in Plain English.
              </h2>
              <p className="mt-4 text-base text-slate-600 dark:text-slate-300">
                No complicated points. No hidden deductions. No pyramid tiers.
                Just direct, guaranteed cash transfers for every closed customer you introduce.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {/* Equation 1 */}
            <ScrollReveal delay={0} blurAmount={10} yOffset={24}>
              <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white/90 dark:bg-white/[0.02] p-8 backdrop-blur-xl relative overflow-hidden group hover:border-blue-500/40 transition-all shadow-sm dark:shadow-none h-full">
                <div className="absolute top-0 right-0 h-32 w-32 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-all" />
                <div className="text-xs font-semibold tracking-wider uppercase text-blue-600 dark:text-blue-400 mb-2">
                  STEP 1: QUALIFYING BASE
                </div>
                <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-mono mb-4 tracking-tight">
                  1 Client = <span className="text-blue-600 dark:text-blue-400">₹1,500</span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  As soon as your first referred client approves any USolve digital service (website, software, marketing, or Meta ads), ₹1,500 is locked to your account and paid on the next Friday.
                </p>
                <div className="mt-6 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-white/[0.06] pt-4">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
                  <span>Applies to your first 4 client approvals</span>
                </div>
              </div>
            </ScrollReveal>

            {/* Equation 2 */}
            <ScrollReveal delay={100} blurAmount={10} yOffset={24}>
              <div className="rounded-2xl border border-indigo-500/40 bg-indigo-50/50 dark:bg-indigo-950/20 p-8 backdrop-blur-xl relative overflow-hidden group shadow-[0_0_30px_rgba(56,71,255,0.1)] hover:border-indigo-400 transition-all h-full">
                <div className="absolute top-0 right-0 h-32 w-32 bg-indigo-500/20 rounded-full blur-2xl group-hover:bg-indigo-500/30 transition-all" />
                <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:text-indigo-300 mb-2 border border-indigo-500/30">
                  <Sparkles className="h-3 w-3 text-indigo-500 dark:text-indigo-300" />
                  THE MILESTONE UNLOCK
                </div>
                <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-mono mb-4 tracking-tight">
                  5 Clients = <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 dark:from-indigo-300 dark:to-purple-300">₹10,000</span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  Close 5 clients, and your rate <strong>retroactively jumps from ₹1,500 to ₹2,000 across all 5 deals!</strong> You immediately receive the full ₹10,000 milestone payout, including a retroactive bonus unlock.
                </p>
                <div className="mt-6 flex items-center gap-2 text-xs text-indigo-700 dark:text-indigo-300 border-t border-indigo-500/20 pt-4 font-medium">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
                  <span>5 × ₹2,000 = ₹10,000 lump sum guaranteed</span>
                </div>
              </div>
            </ScrollReveal>

            {/* Equation 3 */}
            <ScrollReveal delay={200} blurAmount={10} yOffset={24}>
              <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white/90 dark:bg-white/[0.02] p-8 backdrop-blur-xl relative overflow-hidden group hover:border-purple-500/40 transition-all shadow-sm dark:shadow-none h-full">
                <div className="absolute top-0 right-0 h-32 w-32 bg-purple-500/5 rounded-full blur-2xl group-hover:bg-purple-500/10 transition-all" />
                <div className="text-xs font-semibold tracking-wider uppercase text-purple-600 dark:text-purple-400 mb-2">
                  STEP 3: PERMANENT HIGH TIER
                </div>
                <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-mono mb-4 tracking-tight">
                  Client #6+ = <span className="text-purple-600 dark:text-purple-400">₹2,000 / ea</span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Once unlocked, your rate never resets or expires. Every single client you refer from deal 6 onwards pays a flat, guaranteed ₹2,000. Refer 10 clients? That’s ₹20,000 straight to your bank account.
                </p>
                <div className="mt-6 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-white/[0.06] pt-4">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
                  <span>Zero cap on monthly referral volume</span>
                </div>
              </div>
            </ScrollReveal>

            {/* Equation 4 */}
            <ScrollReveal delay={300} blurAmount={10} yOffset={24}>
              <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white/90 dark:bg-white/[0.02] p-8 backdrop-blur-xl relative overflow-hidden group hover:border-emerald-500/40 transition-all shadow-sm dark:shadow-none h-full">
                <div className="absolute top-0 right-0 h-32 w-32 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-all" />
                <div className="text-xs font-semibold tracking-wider uppercase text-emerald-600 dark:text-emerald-400 mb-2">
                  ZERO BARRIERS
                </div>
                <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-mono mb-4 tracking-tight">
                  0 Quotas = <span className="text-emerald-600 dark:text-emerald-400">100% Freedom</span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Zero registration fees, zero minimum monthly quotas, zero boss, zero cold calls. Submit leads in your free time, on weekends, or build this into a full-time recurring agency stream.
                </p>
                <div className="mt-6 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-white/[0.06] pt-4">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
                  <span>Direct NEFT / UPI transfer every Friday</span>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ───────────────────────────────────────────────────────────
          5. INTERACTIVE REAL-TIME EARNINGS CALCULATOR (#calculator)
      ─────────────────────────────────────────────────────────── */}
      <section id="calculator" className="relative py-20 border-t border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#07070a] transition-colors duration-300">
        <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal blurAmount={10} yOffset={24}>
            <div className="rounded-3xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-gradient-to-b dark:from-[#0f111a] dark:to-[#0a0a0f] p-6 sm:p-10 md:p-12 shadow-xl dark:shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 h-40 w-full max-w-lg bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

              <div className="text-center max-w-2xl mx-auto mb-10">
                <Badge className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30 mb-3">
                  COMMISSION SIMULATOR
                </Badge>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  How Much Can You Earn?
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  Drag the slider to see your potential weekly and monthly payouts.
                </p>
              </div>

              {/* Slider Control */}
              <div className="max-w-2xl mx-auto mb-10">
                <div className="flex items-center justify-between mb-3 text-sm">
                  <span className="text-slate-700 dark:text-slate-300 font-medium">Clients Closed This Month:</span>
                  <span className="text-2xl font-black text-blue-600 dark:text-blue-400 font-mono bg-blue-500/10 px-3 py-0.5 rounded-lg border border-blue-500/20">
                    {calcClients} {calcClients === 1 ? 'Client' : 'Clients'}
                  </span>
                </div>

                <input
                  type="range"
                  min="1"
                  max="25"
                  step="1"
                  value={calcClients}
                  onChange={(e) => setCalcClients(Number(e.target.value))}
                  className="w-full h-3 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-600 focus:outline-none"
                />

                <div className="flex justify-between text-[11px] text-slate-500 mt-2 font-mono">
                  <span>1 Client</span>
                  <span className="text-indigo-600 dark:text-indigo-400 font-semibold">5 (Milestone Unlock)</span>
                  <span>15 Clients</span>
                  <span>25 Clients</span>
                </div>

                {/* Preset buttons */}
                <div className="flex flex-wrap gap-2 justify-center mt-5">
                  {[
                    { label: 'Casual (2 Deals)', val: 2 },
                    { label: 'Target Milestone (5 Deals)', val: 5 },
                    { label: 'Active (10 Deals)', val: 10 },
                    { label: 'Power Partner (20 Deals)', val: 20 },
                  ].map((preset) => (
                    <button
                      key={preset.val}
                      onClick={() => setCalcClients(preset.val)}
                      className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                        calcClients === preset.val
                          ? 'border-blue-500 bg-blue-500/20 text-blue-600 dark:text-blue-300 font-semibold shadow-[0_0_12px_rgba(56,71,255,0.25)]'
                          : 'border-slate-300 dark:border-white/[0.08] bg-slate-100 dark:bg-white/[0.02] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/[0.05]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Calculation Result Display */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto mb-8">
                <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] p-5 text-center">
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Estimated Monthly Income</div>
                  <div className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-300 font-mono">
                    ₹{totalEarnings.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    Rate: ₹{ratePerClient.toLocaleString('en-IN')} / deal
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] p-5 text-center">
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Average Weekly Settlement</div>
                  <div className="text-3xl sm:text-4xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
                    ₹{weeklyEstimate.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-emerald-600/80 dark:text-emerald-400/80 mt-1">Direct Bank Deposit Every Friday</div>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] p-5 text-center">
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Annual Projected Run-Rate</div>
                  <div className="text-3xl sm:text-4xl font-extrabold text-purple-600 dark:text-purple-400 font-mono">
                    ₹{annualProjection.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Based on steady monthly volume</div>
                </div>
              </div>

              {/* Milestone Banner status */}
              <div className="max-w-2xl mx-auto text-center">
                {isMilestone ? (
                  <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <Sparkles className="h-4 w-4 text-emerald-500 dark:text-emerald-300" />
                    <span>₹10,000 Milestone Bonus Unlocked! All 5+ deals bumped to ₹2,000/deal.</span>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs text-blue-700 dark:text-blue-300 font-medium">
                    <span>Refer {5 - calcClients} more {5 - calcClients === 1 ? 'client' : 'clients'} to unlock the ₹10,000 Milestone Bonus!</span>
                  </div>
                )}

                <div className="mt-8">
                  <Link href="/join-us">
                    <Button
                      size="lg"
                      className="px-8 py-5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl shadow-[0_0_20px_rgba(56,71,255,0.4)] transition-all hover:scale-[1.02]"
                    >
                      Start Earning With Zero Upfront Cost
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ───────────────────────────────────────────────────────────
          4. HOW IT WORKS — STEP-BY-STEP CONCEPT FLOW (#how-it-works)
      ─────────────────────────────────────────────────────────── */}
      <section id="how-it-works" className="relative py-20 md:py-28 border-t border-slate-200 dark:border-white/[0.08] bg-white/70 dark:bg-[#09090d] transition-colors duration-300">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal blurAmount={8} yOffset={20}>
            <div className="text-center max-w-3xl mx-auto mb-16">
              <Badge className="bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30 mb-3">
                ZERO TECHNICAL WORK
              </Badge>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                How the Associate Model Works.
              </h2>
              <p className="mt-4 text-base text-slate-600 dark:text-slate-300">
                You never write code, pitch presentations, or manage clients. We take care of everything after you introduce the lead.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative">
            {[
              {
                step: '01',
                title: 'Sign Up in 60s',
                desc: 'Register free with your name and phone. Get your personal Associate Portal ID instantly.',
                icon: Briefcase,
              },
              {
                step: '02',
                title: 'Spot a Need',
                desc: 'Notice a clinic, retail store, gym, or startup that needs a website, custom software, or Meta ads.',
                icon: Globe,
              },
              {
                step: '03',
                title: 'Drop the Lead',
                desc: 'Submit their name and contact info via your portal in 30 seconds. No pitch decks required.',
                icon: Zap,
              },
              {
                step: '04',
                title: 'USolve Closes',
                desc: 'Our enterprise team conducts demos, handles contracts, collects payment, and executes the tech.',
                icon: CheckCircle2,
              },
              {
                step: '05',
                title: 'Friday Payout',
                desc: 'The commission locks to your ledger and is transferred straight to your bank account every Friday.',
                icon: Wallet,
              },
            ].map((item, idx) => (
              <ScrollReveal key={idx} delay={idx * 70} blurAmount={8} yOffset={24}>
                <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-white/[0.02] p-6 backdrop-blur-xl hover:border-blue-500/40 transition-all flex flex-col justify-between h-full shadow-sm dark:shadow-none group hover:scale-[1.02]">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-2xl font-black font-mono text-blue-500/60 dark:text-blue-500/40">{item.step}</span>
                      <item.icon className="h-5 w-5 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">{item.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────────────────────────────────────────────────
          4.5 INSPIRATIONAL KINETIC STATEMENT — "EARN ON YOUR OWN TERMS"
      ─────────────────────────────────────────────────────────── */}
      <KineticTextReveal
        badge="EARN ON YOUR OWN TERMS"
        headlineWords={[
          'Earn',
          'Without',
          'Quitting',
          'Your',
          'Day',
          'Job.',
          'Zero',
          'Quotas.',
          'Zero',
          'Red',
          'Tape.',
          'Pure',
          'Freedom.',
        ]}
        quote="True financial freedom isn't about chasing risky overnight schemes. It's about turning your everyday professional relationships into reliable, predictable weekly direct deposits while working whenever and wherever you choose."
        authorOrMeta="Direct Bank Deposit Every Friday • ₹10,000 Milestone Bonus • Instant Digital Partner ID"
        ctaText="Start Earning This Friday"
        ctaHref="/join-us"
        secondaryCtaText="Explore Core Services"
        secondaryCtaHref="#associate-program"
        theme="emerald-cyan"
      />

      {/* ───────────────────────────────────────────────────────────
          5. WHAT USOLVE DELIVERS — THE 5 CORE SERVICES (#associate-program)
      ─────────────────────────────────────────────────────────── */}
      <section id="associate-program" className="relative py-20 md:py-28 border-t border-slate-200 dark:border-white/[0.08] bg-slate-100/60 dark:bg-[#070709] transition-colors duration-300">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal blurAmount={8} yOffset={20}>
            <div className="text-center max-w-3xl mx-auto mb-16">
              <Badge className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30 mb-3">
                WHAT WE BUILD
              </Badge>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                High-Ticket Services You Can Refer.
              </h2>
              <p className="mt-4 text-base text-slate-600 dark:text-slate-300">
                Businesses pay thousands for these essential services. You earn predictable commissions by simply connecting them to USolve.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ScrollReveal delay={0} blurAmount={8} yOffset={24}>
              <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white/90 dark:bg-white/[0.02] p-6 hover:border-blue-500/40 transition-all shadow-sm dark:shadow-none h-full">
                <Globe className="h-8 w-8 text-blue-500 dark:text-blue-400 mb-4" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Website Development</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                  High-performance Next.js corporate portals, e-commerce storefronts, and conversion-optimized landing pages.
                </p>
                <div className="text-xs text-blue-600 dark:text-blue-300 font-semibold font-mono">Standard Commission: ₹1,500 – ₹2,000</div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={80} blurAmount={8} yOffset={24}>
              <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white/90 dark:bg-white/[0.02] p-6 hover:border-indigo-500/40 transition-all shadow-sm dark:shadow-none h-full">
                <Code2 className="h-8 w-8 text-indigo-500 dark:text-indigo-400 mb-4" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Software Development</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                  Bespoke SaaS platforms, internal ERP dashboards, CRM automations, and scalable cloud application infrastructure.
                </p>
                <div className="text-xs text-indigo-600 dark:text-indigo-300 font-semibold font-mono">Standard Commission: ₹1,500 – ₹2,000</div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={160} blurAmount={8} yOffset={24}>
              <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white/90 dark:bg-white/[0.02] p-6 hover:border-purple-500/40 transition-all shadow-sm dark:shadow-none h-full">
                <Megaphone className="h-8 w-8 text-purple-500 dark:text-purple-400 mb-4" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Digital Marketing</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                  Search engine optimization (SEO), brand positioning, authority building, and full-funnel organic growth strategies.
                </p>
                <div className="text-xs text-purple-600 dark:text-purple-300 font-semibold font-mono">Standard Commission: ₹1,500 – ₹2,000</div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={240} blurAmount={8} yOffset={24}>
              <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white/90 dark:bg-white/[0.02] p-6 hover:border-amber-500/40 transition-all shadow-sm dark:shadow-none h-full">
                <Video className="h-8 w-8 text-amber-500 dark:text-amber-400 mb-4" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Content Creation</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                  High-converting commercial videography, Instagram Reels, ad creatives, product photography, and brand copywriting.
                </p>
                <div className="text-xs text-amber-600 dark:text-amber-300 font-semibold font-mono">Standard Commission: ₹1,500 – ₹2,000</div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={320} blurAmount={8} yOffset={24} className="md:col-span-2">
              <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white/90 dark:bg-white/[0.02] p-6 hover:border-emerald-500/40 transition-all shadow-sm dark:shadow-none h-full">
                <BarChart2 className="h-8 w-8 text-emerald-500 dark:text-emerald-400 mb-4" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Meta Advertising Funnels</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                  Targeted Instagram and Facebook ad campaigns that drive qualified inquiries, appointments, and sales directly to businesses.
                </p>
                <div className="text-xs text-emerald-600 dark:text-emerald-300 font-semibold font-mono">Standard Commission: ₹1,500 – ₹2,000</div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ───────────────────────────────────────────────────────────
          6. FREQUENTLY ASKED QUESTIONS (#faq)
      ─────────────────────────────────────────────────────────── */}
      <section id="faq" className="relative py-20 md:py-28 border-t border-slate-200 dark:border-white/[0.08] bg-white/80 dark:bg-[#09090d] transition-colors duration-300">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal blurAmount={8} yOffset={20}>
            <div className="text-center max-w-2xl mx-auto mb-14">
              <Badge className="bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-300 border-slate-300 dark:border-white/[0.1] mb-3">
                CLEAR ANSWERS
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Frequently Asked Questions.
              </h2>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
                Everything you need to know about the associate program and payouts.
              </p>
            </div>
          </ScrollReveal>

          <div className="space-y-4">
            {[
              {
                q: 'Do I need any technical knowledge, coding skills, or sales experience?',
                a: 'Not at all. Your sole role is identifying businesses that need digital growth and submitting their contact info through your portal. USolve’s dedicated senior sales and tech teams manage all discovery calls, demos, contract negotiations, and technical execution.',
              },
              {
                q: 'How and when do I receive my commission payout?',
                a: 'Payouts are executed every Friday via direct NEFT/UPI bank deposit. Once your referred client makes their project deposit, your commission is automatically verified and scheduled for the upcoming Friday settlement batch.',
              },
              {
                q: 'How does the 5-Client Milestone bonus work?',
                a: 'Clients 1 through 4 pay the base rate of ₹1,500 each. The moment your 5th client closes, your rate retroactively bumps to ₹2,000 for ALL 5 clients! That yields an immediate total lump-sum payout of ₹10,000. All subsequent clients pay ₹2,000 permanently.',
              },
              {
                q: 'Is there any upfront fee, deposit, or software subscription required to join?',
                a: 'Zero. Registering as a USolve Growth Associate is 100% free with no registration costs, subscription charges, or hidden fees. We believe in earning only when you earn.',
              },
              {
                q: 'Can I do this alongside my full-time job, business, or college studies?',
                a: 'Yes! Over 80% of our active associates work part-time or flexibly. There are no mandatory hours, call quotas, or check-ins. Whenever you encounter a business opportunity in your daily life, you simply drop the lead in your portal.',
              },
            ].map((faq, index) => (
              <ScrollReveal key={index} delay={index * 60} blurAmount={6} yOffset={16}>
                <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/90 dark:bg-white/[0.02] backdrop-blur-md overflow-hidden transition-all shadow-sm dark:shadow-none">
                  <button
                    onClick={() => toggleFaq(index)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between text-sm sm:text-base font-semibold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-slate-500 dark:text-slate-400 transition-transform duration-200 shrink-0 ml-4 ${
                        openFaq === index ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
                      }`}
                    />
                  </button>
                  {openFaq === index && (
                    <div className="px-6 pb-4 pt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-200 dark:border-white/[0.04]">
                      {faq.a}
                    </div>
                  )}
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────────────────────────────────────────────────
          7. BOTTOM HIGH-IMPACT SAAS CTA BANNER
      ─────────────────────────────────────────────────────────── */}
      <section className="relative py-24 md:py-32 border-t border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-[#070709] overflow-hidden transition-colors duration-300">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(56,71,255,0.18),transparent_70%)]" />

        <div className="container relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <ScrollReveal blurAmount={10} yOffset={24}>
            <Badge className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30 mb-4">
              START EARNING THIS FRIDAY
            </Badge>
            <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight mb-6">
              Ready to Turn Business Introductions Into{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 dark:from-blue-400 dark:via-indigo-300 dark:to-purple-400">
                Predictable Income?
              </span>
            </h2>
            <p className="max-w-xl mx-auto text-sm sm:text-base text-slate-600 dark:text-slate-300 mb-8">
              Join 435+ active associates across India earning weekly direct deposits with zero upfront capital or technical experience.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/join-us" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  className="w-full sm:w-auto px-8 py-6 text-sm font-semibold bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl shadow-[0_0_30px_rgba(56,71,255,0.4)] border border-blue-400/30 transition-all hover:scale-[1.02]"
                >
                  Claim Free Associate Access
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto px-8 py-6 text-sm font-medium border-slate-300 dark:border-white/10 bg-white dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/[0.08] text-slate-800 dark:text-slate-200 rounded-xl"
                >
                  Existing Associate Sign In
                </Button>
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
