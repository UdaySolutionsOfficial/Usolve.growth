'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  FileText,
  SearchCheck,
  PhoneCall,
  Award,
  GraduationCap,
  Banknote,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Clock,
  ShieldCheck,
  ChevronRight,
  TrendingUp,
  Zap,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface TimelineStage {
  step: string;
  timeEstimate: string;
  badge: string;
  badgeColor: string;
  title: string;
  subtitle: string;
  description: string;
  details: string[];
  deliverable: string;
  icon: React.ElementType;
  side: 'left' | 'right';
  accentColor: string;
}

export function AssociateJourneyTimeline() {
  const [activeStep, setActiveStep] = useState<number>(0);

  const stages: TimelineStage[] = [
    {
      step: '01',
      timeEstimate: 'Minute 0 • Instant',
      badge: 'Instant Digital Form',
      badgeColor: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
      title: '60-Second Digital Registration',
      subtitle: 'Zero resume, zero upfront fee, zero red tape',
      description:
        'Submit your basic profile details, preferred language, and payout UPI or bank information. No fees, no starter kits, and no security deposits.',
      details: [
        'Quick 6-field registration form',
        'Immediate SMS and email confirmation',
        'Instant cryptographic applicant record created',
      ],
      deliverable: 'Applicant ID Generated & Auto-Queued',
      icon: FileText,
      side: 'left',
      accentColor: '#3847ff',
    },
    {
      step: '02',
      timeEstimate: 'Within 2 Hours',
      badge: 'Automated Operations Check',
      badgeColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30',
      title: 'Profile Verification & Screening',
      subtitle: 'Fast-track identity and territory clearance',
      description:
        'USolve Operations reviews your contact credentials, establishes your unique Partner Hash, and verifies business pipeline availability in your region.',
      details: [
        'Contact authentication and anti-duplicate check',
        'Commercial territory opportunity mapping',
        'Automated clearance within 120 minutes',
      ],
      deliverable: 'Profile Approved & Queued for Welcome Call',
      icon: SearchCheck,
      side: 'right',
      accentColor: '#6366f1',
    },
    {
      step: '03',
      timeEstimate: 'Day 1 • 10-Minute Call',
      badge: '1-on-1 Welcome Session',
      badgeColor: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
      title: '10-Minute Orientation & Alignment',
      subtitle: 'Meet your dedicated Associate Success Lead',
      description:
        'A friendly, virtual check-in to explain how our enterprise engineering team pitches, demos, and closes clients on your behalf with zero pressure.',
      details: [
        'Walkthrough of the 5 core commercial services',
        'Clear definitions of qualified vs unqualified leads',
        'Direct alignment on your weekly commission goals',
      ],
      deliverable: 'Direct WhatsApp Line to Dedicated Success Lead',
      icon: PhoneCall,
      side: 'left',
      accentColor: '#a855f7',
    },
    {
      step: '04',
      timeEstimate: 'Instant Post-Call',
      badge: 'Credential Live',
      badgeColor: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
      title: 'Official Associate ID & Pass Issuance',
      subtitle: 'Your cryptographic credential to represent USolve',
      description:
        'Receive your official Partner ID (#US-GA-88419), scannable digital badge with QR code, and CRM portal credentials to represent USolve with enterprise authority.',
      details: [
        'Unique Partner ID #US-GA-XXXXX issued',
        'Scannable 3D Digital Credential & QR Pass',
        'Cryptographic lead attribution guarantee',
      ],
      deliverable: 'Official USolve Digital ID Pass & Portal Login',
      icon: Award,
      side: 'right',
      accentColor: '#f59e0b',
    },
    {
      step: '05',
      timeEstimate: '15 Minutes • Self-Paced',
      badge: 'Actionable Playbook',
      badgeColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
      title: 'The 15-Minute Referral Playbook',
      subtitle: 'Copy-paste templates, pricing sheets & cheat-sheets',
      description:
        'Master the art of spotting businesses that need websites, software, SEO, or Meta Ads. You do not need to know how to code or market — simply follow the playbook.',
      details: [
        '5 short video modules (3 mins each)',
        'Copy-paste WhatsApp and LinkedIn reach-out scripts',
        'Commercial pricing and qualification cheat-sheets',
      ],
      deliverable: 'Complete Digital Sales Enablement Kit',
      icon: GraduationCap,
      side: 'left',
      accentColor: '#06b6d4',
    },
    {
      step: '06',
      timeEstimate: 'Every Friday • Direct Bank Deposit',
      badge: 'Weekly Direct Payout',
      badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
      title: 'Submit Leads, We Close & You Get Paid!',
      subtitle: 'Earn up to ₹2,000 per closed deal directly to your bank',
      description:
        'Submit prospective client details via your CRM in 30 seconds. USolve engineers demo, contract, and execute. When payment clears, your money lands in your bank every Friday!',
      details: [
        'Base ₹1,500 per closed client (first 4 deals)',
        'Milestone unlock: ₹10,000 lump sum at client #5',
        'Permanent ₹2,000 / deal rate from client 6 onwards',
      ],
      deliverable: 'Guaranteed Weekly Friday Direct Bank Settlement',
      icon: Banknote,
      side: 'right',
      accentColor: '#10b981',
    },
  ];

  return (
    <section id="timeline" className="relative py-24 md:py-32 border-t border-white/[0.08] bg-[#070709] overflow-hidden">
      {/* Ambient background glows */}
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-blue-600/10 via-indigo-600/5 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-10 left-10 w-[400px] h-[400px] bg-emerald-600/5 blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 md:mb-20">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs font-semibold text-blue-400 backdrop-blur-md mb-4 shadow-[0_0_20px_rgba(56,71,255,0.15)]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>End-to-End Associate Journey • Zero Guesswork</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-[1.15]">
            From 60-Second Application to{' '}
            <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-emerald-400 bg-clip-text text-transparent">
              Weekly Bank Deposits
            </span>
          </h2>

          <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed">
            Here is the exact journey from the moment you apply to receiving your first direct deposit. Transparent, fast, and engineered for your success.
          </p>

          {/* Quick Stage Navigation Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-8">
            {stages.map((stg, i) => (
              <button
                key={stg.step}
                onClick={() => setActiveStep(i)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 ${
                  activeStep === i
                    ? 'bg-blue-600 text-white font-semibold shadow-[0_0_15px_rgba(56,71,255,0.4)] scale-105'
                    : 'bg-white/[0.03] text-slate-400 hover:text-white hover:bg-white/[0.08] border border-white/[0.06]'
                }`}
              >
                <span className="font-mono text-[10px] opacity-75">{stg.step}</span>
                <span>{stg.title.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ============================================================ */}
        {/* THE ALTERNATING LASER TIMELINE SPINE                        */}
        {/* ============================================================ */}
        <div className="relative max-w-5xl mx-auto">
          {/* Central Glowing Laser Line (Desktop) */}
          <div className="hidden md:block absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-1 bg-gradient-to-b from-blue-500 via-indigo-500 to-emerald-500 rounded-full shadow-[0_0_20px_rgba(56,71,255,0.8)] z-0" />

          {/* Left Vertical Laser Line (Mobile) */}
          <div className="md:hidden absolute left-6 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-500 via-indigo-500 to-emerald-500 rounded-full shadow-[0_0_15px_rgba(56,71,255,0.6)] z-0" />

          {/* Stage Cards Loop */}
          <div className="space-y-12 md:space-y-16 relative z-10">
            {stages.map((stage, index) => {
              const Icon = stage.icon;
              const isLeft = stage.side === 'left';
              const isSelected = activeStep === index;

              return (
                <div
                  key={stage.step}
                  onMouseEnter={() => setActiveStep(index)}
                  className={`relative flex flex-col md:flex-row items-center ${
                    isLeft ? 'md:flex-row-reverse' : ''
                  }`}
                >
                  {/* Empty Spacer Column for Desktop Alternating Grid */}
                  <div className="hidden md:block md:w-1/2" />

                  {/* Centered Laser Node on the Spine */}
                  <div className="absolute left-6 md:left-1/2 -translate-x-1/2 flex items-center justify-center z-20">
                    <div
                      className={`relative flex items-center justify-center h-12 w-12 rounded-full border-2 transition-all duration-300 ${
                        isSelected
                          ? 'border-white bg-blue-600 text-white shadow-[0_0_25px_rgba(56,71,255,0.9)] scale-110'
                          : 'border-blue-500/40 bg-[#0b0c14] text-slate-300 hover:border-blue-400'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      {/* Concentric Pulse Ring for active node */}
                      {isSelected && (
                        <span className="absolute inset-0 rounded-full border-2 border-blue-400 animate-ping opacity-75 pointer-events-none" />
                      )}
                    </div>
                  </div>

                  {/* The Timeline Card */}
                  <div
                    className={`w-full pl-16 md:pl-0 md:w-1/2 ${
                      isLeft ? 'md:pr-12' : 'md:pl-12'
                    }`}
                  >
                    <div
                      className={`group relative rounded-2xl border transition-all duration-300 p-6 sm:p-7 backdrop-blur-xl ${
                        isSelected
                          ? 'border-blue-500/60 bg-gradient-to-br from-white/[0.05] via-[#0b0c14] to-blue-950/20 shadow-[0_10px_35px_rgba(0,0,0,0.6)] scale-[1.01]'
                          : 'border-white/[0.08] bg-[#0b0c14]/90 hover:border-white/20 hover:bg-white/[0.03]'
                      }`}
                      style={{
                        borderTop: isSelected ? `2px solid ${stage.accentColor}` : undefined,
                      }}
                    >
                      {/* Top Badges */}
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${stage.badgeColor}`}
                        >
                          <span className="font-mono">{stage.step}</span>
                          <span>•</span>
                          <span>{stage.badge}</span>
                        </span>

                        <div className="flex items-center gap-1 text-[11px] font-mono text-slate-400">
                          <Clock className="h-3 w-3 text-slate-400" />
                          <span>{stage.timeEstimate}</span>
                        </div>
                      </div>

                      {/* Title & Subtitle */}
                      <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight group-hover:text-blue-300 transition-colors">
                        {stage.title}
                      </h3>
                      <p className="text-xs sm:text-sm font-medium text-indigo-400 mt-1">
                        {stage.subtitle}
                      </p>

                      {/* Description */}
                      <p className="text-xs sm:text-sm text-slate-300/90 leading-relaxed mt-3">
                        {stage.description}
                      </p>

                      {/* Checklist items */}
                      <div className="mt-4 pt-4 border-t border-white/[0.06] space-y-2">
                        {stage.details.map((detail, dIdx) => (
                          <div key={dIdx} className="flex items-start gap-2 text-xs text-slate-300">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{detail}</span>
                          </div>
                        ))}
                      </div>

                      {/* Deliverable Footer */}
                      <div className="mt-4 pt-3 border-t border-white/[0.04] flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">Key Milestone:</span>
                        <span className="font-semibold text-emerald-400 flex items-center gap-1">
                          <Zap className="h-3 w-3" />
                          {stage.deliverable}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Banner inside Timeline */}
        <div className="mt-16 md:mt-24 max-w-4xl mx-auto text-center rounded-3xl border border-white/10 bg-gradient-to-r from-blue-950/30 via-indigo-950/20 to-purple-950/30 p-8 sm:p-10 backdrop-blur-xl shadow-2xl relative overflow-hidden">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-400 mb-4">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Guaranteed 100% Free Forever • Zero Upfront Risk</span>
          </div>

          <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Ready to Begin Stage 01?
          </h3>
          <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto mt-2 leading-relaxed">
            Your application takes 60 seconds. Get your official Associate Credential and start turning everyday business introductions into weekly bank deposits.
          </p>

          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/join-us">
              <Button
                size="lg"
                className="h-12 px-8 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl shadow-[0_0_25px_rgba(37,99,235,0.4)] transition-all hover:scale-[1.02] flex items-center gap-2"
              >
                <span>Submit 60-Second Application</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="#commission-math">
              <Button
                size="lg"
                variant="outline"
                className="h-12 px-7 border-white/15 bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 font-medium rounded-xl backdrop-blur-md"
              >
                <span>Review Commission Math</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AssociateJourneyTimeline;
