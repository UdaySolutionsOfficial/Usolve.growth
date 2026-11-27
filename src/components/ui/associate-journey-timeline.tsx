'use client';

import React, { useState, useEffect, useRef } from 'react';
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
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TimelineStage {
  step: string;
  timeEstimate: string;
  badge: string;
  title: string;
  subtitle: string;
  description: string;
  details: string[];
  deliverable: string;
  icon: React.ElementType;
  side: 'left' | 'right';
}

export function AssociateJourneyTimeline() {
  const [activeStep, setActiveStep] = useState<number>(0);
  const [revealedSteps, setRevealedSteps] = useState<boolean[]>([true, false, false, false, false, false]);
  const [hasAnimated, setHasAnimated] = useState<boolean[]>([true, false, false, false, false, false]);
  const [laserProgress, setLaserProgress] = useState<number>(0.15);

  const containerRef = useRef<HTMLDivElement>(null);
  const stageRefs = useRef<(HTMLDivElement | null)[]>([]);

  const stages: TimelineStage[] = [
    {
      step: '01',
      timeEstimate: 'Minute 0 • Instant',
      badge: 'Instant Digital Form',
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
    },
    {
      step: '02',
      timeEstimate: 'Within 2 Hours',
      badge: 'Automated Operations Check',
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
    },
    {
      step: '03',
      timeEstimate: 'Day 1 • 10-Minute Call',
      badge: '1-on-1 Welcome Session',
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
    },
    {
      step: '04',
      timeEstimate: 'Instant Post-Call',
      badge: 'Credential Live',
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
    },
    {
      step: '05',
      timeEstimate: '15 Minutes • Self-Paced',
      badge: 'Actionable Playbook',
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
    },
    {
      step: '06',
      timeEstimate: 'Every Friday • Direct Bank Deposit',
      badge: 'Weekly Direct Payout',
      title: 'Drop Leads, We Close & You Get Paid!',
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
    },
  ];

  // Scroll tracking to dynamically animate laser beam progress and reveal cards
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;

      const container = containerRef.current;
      const rect = container.getBoundingClientRect();
      const viewportHeight = window.innerHeight;

      // Trigger beam when top of container hits 75% down screen
      const startTrigger = viewportHeight * 0.75;
      const progress = Math.max(
        0,
        Math.min(1, (startTrigger - rect.top) / (rect.height * 0.95))
      );

      setLaserProgress(Math.max(0.08, progress));

      // Calculate which stages are in view
      const newRevealed = [...revealedSteps];
      let currentIdx = activeStep;

      stageRefs.current.forEach((ref, index) => {
        if (!ref) return;
        const stageRect = ref.getBoundingClientRect();
        if (stageRect.top < viewportHeight * 0.72) {
          newRevealed[index] = true;
          currentIdx = index;
        }
      });

      setRevealedSteps(newRevealed);
      setActiveStep(currentIdx);
      setHasAnimated((prev) => {
        const next = [...prev];
        newRevealed.forEach((rev, i) => {
          if (rev) next[i] = true;
        });
        return next;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToStage = (index: number) => {
    setActiveStep(index);
    const updated = [...revealedSteps];
    for (let i = 0; i <= index; i++) updated[i] = true;
    setRevealedSteps(updated);
    setHasAnimated((prev) => {
      const next = [...prev];
      for (let i = 0; i <= index; i++) next[i] = true;
      return next;
    });

    const targetRef = stageRefs.current[index];
    if (targetRef) {
      targetRef.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <section
      id="timeline"
      className="relative py-24 md:py-32 border-t border-slate-200 dark:border-white/[0.08] bg-slate-50/60 dark:bg-[#070709] text-slate-900 dark:text-slate-100 transition-colors duration-300 overflow-hidden"
    >
      {/* Ambient background glows */}
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-blue-500/10 dark:from-white/[0.03] via-transparent to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="container mx-auto max-w-7xl 2xl:max-w-[1500px] 3xl:max-w-[1700px] px-4 sm:px-6 lg:px-8 2xl:px-12 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl 2xl:max-w-4xl mx-auto mb-16 md:mb-20">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-300 dark:border-white/10 bg-slate-100 dark:bg-white/[0.04] px-4 py-1.5 text-xs font-mono font-medium text-slate-700 dark:text-slate-300 backdrop-blur-md mb-4 shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
            <span>INTERACTIVE ONBOARDING PROTOCOL</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-[1.15]">
            From 60-Second Application to{' '}
            <span className="bg-gradient-to-r from-slate-900 via-slate-700 to-slate-900 dark:from-white dark:via-slate-200 dark:to-slate-400 bg-clip-text text-transparent">
              Weekly Bank Deposits
            </span>
          </h2>

          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
            Scroll down to watch the laser beam progress through each phase of the associate onboarding experience. Click or hover any stage to inspect details.
          </p>

          {/* Pure Metallic Quick Stage Stepper Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-8">
            {stages.map((stg, i) => {
              const isCurrent = activeStep === i;
              const isPast = revealedSteps[i];

              return (
                <button
                  key={stg.step}
                  onClick={() => scrollToStage(i)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-300 flex items-center gap-1.5 border ${
                    isCurrent
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-semibold border-white/50 shadow-[0_0_15px_rgba(255,255,255,0.2)] scale-105'
                      : isPast
                      ? 'bg-slate-200/80 dark:bg-white/[0.08] text-slate-800 dark:text-slate-200 border-transparent hover:bg-slate-300 dark:hover:bg-white/[0.12]'
                      : 'bg-slate-100 dark:bg-white/[0.03] text-slate-500 dark:text-slate-400 border-slate-200 dark:border-white/[0.06]'
                  }`}
                >
                  <span className="font-mono text-[10px] opacity-75">{stg.step}</span>
                  <span>{stg.title.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ============================================================ */}
        {/* THE ON-SCROLL LASER TIMELINE SPINE                          */}
        {/* ============================================================ */}
        <div ref={containerRef} className="relative max-w-5xl 2xl:max-w-6xl mx-auto py-6">
          {/* Base Unlit Track Line (Desktop Center) */}
          <div className="hidden md:block absolute left-1/2 top-4 bottom-4 -translate-x-1/2 w-1.5 bg-slate-200 dark:bg-white/[0.08] rounded-full z-0" />

          {/* Base Unlit Track Line (Mobile Left) */}
          <div className="md:hidden absolute left-6 top-4 bottom-4 -translate-x-1/2 w-1.5 bg-slate-200 dark:bg-white/[0.08] rounded-full z-0" />

          {/* Active Glowing Laser Beam Line (Desktop Center) */}
          <div
            className="hidden md:block absolute left-1/2 top-4 -translate-x-1/2 w-1 bg-gradient-to-b from-blue-500 via-indigo-400 to-emerald-400 rounded-full z-10 transition-all duration-300 ease-out"
            style={{
              height: `${Math.min(100, Math.max(5, laserProgress * 100))}%`,
              boxShadow: '0 0 10px rgba(56, 71, 255, 0.5), 0 0 20px rgba(99, 102, 241, 0.25)',
            }}
          />

          {/* Active Glowing Laser Beam Line (Mobile Left) */}
          <div
            className="md:hidden absolute left-6 top-4 -translate-x-1/2 w-1 bg-gradient-to-b from-blue-500 via-indigo-400 to-emerald-400 rounded-full z-10 transition-all duration-300 ease-out"
            style={{
              height: `${Math.min(100, Math.max(5, laserProgress * 100))}%`,
              boxShadow: '0 0 10px rgba(56, 71, 255, 0.5), 0 0 16px rgba(99, 102, 241, 0.25)',
            }}
          />

          {/* ============================================================ */}
          {/* STAGE CARDS WITH ON-SCROLL DIRECTIONAL REVEAL               */}
          {/* ============================================================ */}
          <div className="space-y-12 md:space-y-20 relative z-20">
            {stages.map((stage, index) => {
              const Icon = stage.icon;
              const isLeft = stage.side === 'left';
              const isRevealed = revealedSteps[index];
              const isCurrent = activeStep === index;

              return (
                <div
                  key={stage.step}
                  ref={(el) => {
                    stageRefs.current[index] = el;
                  }}
                  onMouseEnter={() => setActiveStep(index)}
                  className={`relative flex flex-col md:flex-row items-center ${
                    isLeft ? 'md:flex-row-reverse' : ''
                  }`}
                >
                  {/* Empty Spacer Column for Alternating Grid */}
                  <div className="hidden md:block md:w-1/2" />

                  {/* Centered Node Icon on the Laser Spine — Pure Metallic Chrome */}
                  <div className="absolute left-6 md:left-1/2 -translate-x-1/2 flex items-center justify-center z-20">
                    <button
                      onClick={() => scrollToStage(index)}
                      className={`relative flex items-center justify-center h-11 w-11 rounded-full border transition-all duration-500 ${
                        isCurrent
                          ? 'scale-110 bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-white/80 shadow-[0_0_16px_rgba(255,255,255,0.3)]'
                          : isRevealed
                          ? 'scale-100 bg-white dark:bg-[#10121a] text-slate-800 dark:text-slate-200 border-slate-400 dark:border-white/20'
                          : 'scale-90 bg-slate-100 dark:bg-[#0c0d14] text-slate-400 border-slate-300 dark:border-white/10'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </button>
                  </div>

                  {/* Horizontal Branching Laser Line (Desktop Only) */}
                  <div
                    className={`hidden md:block absolute top-1/2 -translate-y-1/2 h-[1.5px] transition-all duration-500 z-10 ${
                      isLeft
                        ? 'right-1/2 w-12 origin-right'
                        : 'left-1/2 w-12 origin-left'
                    }`}
                    style={{
                      backgroundColor: isRevealed ? 'rgba(255, 255, 255, 0.75)' : 'rgba(148, 163, 184, 0.2)',
                      boxShadow: isCurrent ? '0 0 8px rgba(255, 255, 255, 0.5)' : undefined,
                      opacity: isRevealed ? 1 : 0.25,
                    }}
                  />

                  {/* Horizontal Branching Laser Line (Mobile Only) */}
                  <div
                    className="md:hidden absolute left-6 top-1/2 -translate-y-1/2 w-10 h-[1.5px] transition-all duration-500 z-10"
                    style={{
                      backgroundColor: isRevealed ? 'rgba(255, 255, 255, 0.75)' : 'rgba(148, 163, 184, 0.2)',
                      boxShadow: isCurrent ? '0 0 6px rgba(255, 255, 255, 0.4)' : undefined,
                      opacity: isRevealed ? 1 : 0.25,
                    }}
                  />

                  {/* The Timeline Card Container */}
                  <div
                    className={`w-full pl-16 md:pl-0 md:w-1/2 transition-all duration-700 ease-out ${
                      isLeft ? 'md:pr-12' : 'md:pl-12'
                    } ${
                      isRevealed
                        ? 'opacity-100 translate-x-0 translate-y-0 filter-none'
                        : isLeft
                        ? 'opacity-20 -translate-x-12 translate-y-4 blur-[1px]'
                        : 'opacity-20 translate-x-12 translate-y-4 blur-[1px]'
                    }`}
                  >
                    {/* Pure Metallic Card Panel */}
                    <div
                      className={`group relative rounded-2xl border transition-all duration-500 p-6 sm:p-7 backdrop-blur-xl ${
                        isCurrent
                          ? 'scale-[1.01] shadow-2xl border-slate-400 dark:border-white/25'
                          : isRevealed
                          ? 'hover:scale-[1.005] shadow-md border-slate-300 dark:border-white/10'
                          : 'shadow-sm border-slate-200 dark:border-white/5 opacity-40'
                      } bg-white/95 dark:bg-gradient-to-b dark:from-[#12141f]/95 dark:via-[#0b0c13]/95 dark:to-[#0e1018]/95 overflow-hidden`}
                    >
                      {/* Dual-Split Metallic Laser Border Beam (Starts at connecting point, splits top and bottom, meets at opposite side, once) */}
                      {hasAnimated[index] && (
                        <svg
                          className="absolute inset-0 w-full h-full pointer-events-none rounded-2xl z-30 overflow-hidden"
                          viewBox="0 0 100 100"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                        >
                          <defs>
                            <filter id={`laser-glow-${index}`} x="-20%" y="-20%" width="140%" height="140%">
                              <feDropShadow dx="0" dy="0" stdDeviation="1.5" floodColor="#ffffff" floodOpacity="0.9" />
                              <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#94a3b8" floodOpacity="0.4" />
                            </filter>
                          </defs>
                          {isLeft ? (
                            <>
                              {/* Left card: connects at right-center (100, 50) */}
                              <path
                                d="M 100 50 L 100 6 Q 100 0 94 0 L 6 0 Q 0 0 0 6 L 0 50"
                                fill="none"
                                stroke="#ffffff"
                                strokeWidth="1.75"
                                vectorEffect="non-scaling-stroke"
                                pathLength="100"
                                filter={`url(#laser-glow-${index})`}
                                className="animate-split-border"
                              />
                              <path
                                d="M 100 50 L 100 94 Q 100 100 94 100 L 6 100 Q 0 100 0 94 L 0 50"
                                fill="none"
                                stroke="#ffffff"
                                strokeWidth="1.75"
                                vectorEffect="non-scaling-stroke"
                                pathLength="100"
                                filter={`url(#laser-glow-${index})`}
                                className="animate-split-border"
                              />
                            </>
                          ) : (
                            <>
                              {/* Right card: connects at left-center (0, 50) */}
                              <path
                                d="M 0 50 L 0 6 Q 0 0 6 0 L 94 0 Q 100 0 100 6 L 100 50"
                                fill="none"
                                stroke="#ffffff"
                                strokeWidth="1.75"
                                vectorEffect="non-scaling-stroke"
                                pathLength="100"
                                filter={`url(#laser-glow-${index})`}
                                className="animate-split-border"
                              />
                              <path
                                d="M 0 50 L 0 94 Q 0 100 6 100 L 94 100 Q 100 100 100 94 L 100 50"
                                fill="none"
                                stroke="#ffffff"
                                strokeWidth="1.75"
                                vectorEffect="non-scaling-stroke"
                                pathLength="100"
                                filter={`url(#laser-glow-${index})`}
                                className="animate-split-border"
                              />
                            </>
                          )}
                        </svg>
                      )}

                      {/* Metallic Specular Glare Sweep — triggers right as the two beams meet, sweeps once */}
                      {hasAnimated[index] && (
                        <div className="absolute inset-0 rounded-2xl pointer-events-none overflow-hidden z-20">
                          <div
                            className="absolute -inset-full w-[250%] h-[250%] pointer-events-none animate-metallic-glare"
                            style={{
                              background:
                                'linear-gradient(105deg, transparent 40%, rgba(255, 255, 255, 0.35) 50%, rgba(255, 255, 255, 0.08) 55%, transparent 64%)',
                            }}
                          />
                        </div>
                      )}

                      {/* Pure Metallic Badges & Timing */}
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 relative z-10">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 dark:border-white/10 bg-slate-100 dark:bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-mono font-medium text-slate-700 dark:text-slate-300">
                          <span className="opacity-75">{stage.step}</span>
                          <span>•</span>
                          <span>{stage.badge}</span>
                        </span>

                        <div className="flex items-center gap-1 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                          <Clock className="h-3 w-3" />
                          <span>{stage.timeEstimate}</span>
                        </div>
                      </div>

                      {/* Title & Subtitle */}
                      <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white relative z-10">
                        {stage.title}
                      </h3>
                      <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400 mt-1 relative z-10">
                        {stage.subtitle}
                      </p>

                      {/* Description */}
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mt-3 relative z-10">
                        {stage.description}
                      </p>

                      {/* Checklist items */}
                      <div className="mt-4 pt-4 border-t border-slate-200 dark:border-white/[0.06] space-y-2 relative z-10">
                        {stage.details.map((detail, dIdx) => (
                          <div
                            key={dIdx}
                            className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5 text-slate-400 dark:text-slate-300" />
                            <span>{detail}</span>
                          </div>
                        ))}
                      </div>

                      {/* Deliverable Milestone Footer */}
                      <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/[0.06] flex items-center justify-between text-[11px] relative z-10">
                        <span className="text-slate-500 dark:text-slate-400">Key Milestone:</span>
                        <span className="font-semibold flex items-center gap-1 text-slate-800 dark:text-slate-200 font-mono">
                          <Zap className="h-3 w-3 text-slate-400 dark:text-slate-300" />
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

        {/* Bottom Banner inside Timeline — Pure Metallic Dark Titanium Finish (No milky white overlay) */}
        <div className="mt-16 md:mt-24 max-w-4xl mx-auto text-center rounded-3xl border border-slate-300 dark:border-white/10 bg-slate-100 dark:bg-[#0c0d16] p-8 sm:p-10 backdrop-blur-xl shadow-2xl relative overflow-hidden transition-colors">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-4 font-mono">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Guaranteed 100% Free Forever • Zero Upfront Risk</span>
          </div>

          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Ready to Begin Stage 01?
          </h3>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base max-w-xl mx-auto mt-2 leading-relaxed">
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
                className="h-12 px-7 border-slate-300 dark:border-white/15 bg-white dark:bg-white/[0.04] hover:bg-slate-200 dark:hover:bg-white/[0.08] text-slate-800 dark:text-slate-200 font-medium rounded-xl backdrop-blur-md"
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
