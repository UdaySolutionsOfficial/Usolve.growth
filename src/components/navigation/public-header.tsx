'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  ArrowRight,
  LogIn,
  UserCheck,
  ShieldCheck,
  GitCommit,
  Calculator,
  LayoutGrid,
  Star,
  HelpCircle,
} from 'lucide-react';
import { BrandLogo } from '@/components/shared/brand-logo';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { Button } from '@/components/ui/button';
import { FramerHamburgerMenu } from '@/components/ui/framer-hamburger-menu';
import { AnimatedTopDock, type DockItem } from '@/shaders/animated-top-dock/AnimatedTopDock';
import '@/shaders/threeui.css';
import { useAuth } from '@/features/authentication/hooks/use-auth';

export function PublicHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, isSuperAdmin, isGrowthAssociate } = useAuth();
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const getPortalLink = () => {
    if (isSuperAdmin) return { href: '/admin', label: 'Admin Console' };
    if (isGrowthAssociate) return { href: '/portal', label: 'Associate Portal' };
    return { href: '/login', label: 'Sign In' };
  };

  const portalLink = getPortalLink();

  // Desktop Dock Items (Compact & Elegant to ensure perfect fit without overflow)
  const desktopDockItems: readonly DockItem[] = [
    {
      id: 'credential',
      label: 'ID Pass',
      href: '#credential',
      icon: (
        <>
          <rect x="2" y="3" width="12" height="10" rx="1.5" />
          <circle cx="5.5" cy="8" r="1.5" />
          <path d="M8.5 7h4M8.5 9.5h3" />
        </>
      ),
    },
    {
      id: 'timeline',
      label: 'Timeline',
      href: '#timeline',
      icon: (
        <>
          <circle cx="3.5" cy="8" r="1.5" />
          <circle cx="12.5" cy="8" r="1.5" />
          <path d="M5 8h6M8 4.5 10 8l-2 3.5" />
        </>
      ),
    },
    {
      id: 'commission-math',
      label: 'Commissions',
      href: '#commission-math',
      icon: (
        <>
          <rect x="2.5" y="2" width="11" height="12" rx="1.5" />
          <path d="M5 5.5h6M5 8.5h6M5 11.5h6" />
        </>
      ),
    },
    {
      id: 'associate-program',
      label: 'Services',
      href: '#associate-program',
      icon: (
        <>
          <rect x="2" y="2" width="5" height="5" rx="1" />
          <rect x="9" y="2" width="5" height="5" rx="1" />
          <rect x="2" y="9" width="5" height="5" rx="1" />
          <rect x="9" y="9" width="5" height="5" rx="1" />
        </>
      ),
    },
    {
      id: 'reviews',
      label: 'Reviews',
      href: '#reviews',
      icon: (
        <>
          <path d="M8 1.8l1.9 4 4.3.6-3.1 3 .7 4.3-3.8-2-3.8 2 .7-4.3-3.1-3 4.3-.6z" />
        </>
      ),
    },
    {
      id: 'faq',
      label: 'FAQ',
      href: '#faq',
      icon: (
        <>
          <circle cx="8" cy="8" r="6" />
          <path d="M6.5 6.2a1.8 1.8 0 0 1 3.2 1c0 1.2-1.7 1.4-1.7 2.3M8 12h.01" />
        </>
      ),
    },
  ];

  // Mobile Drawer Cards
  const mobileNavCards = [
    {
      id: 'credential',
      title: 'Associate ID Pass',
      subtitle: 'Instant Partner Credentials & Verification',
      href: '#credential',
      icon: ShieldCheck,
      color: 'from-blue-500/20 to-cyan-500/20 text-blue-500 dark:text-blue-400 border-blue-500/30',
    },
    {
      id: 'timeline',
      title: 'Journey Timeline',
      subtitle: '5-Step Growth Partner Roadmap',
      href: '#timeline',
      icon: GitCommit,
      color: 'from-indigo-500/20 to-purple-500/20 text-indigo-500 dark:text-indigo-400 border-indigo-500/30',
    },
    {
      id: 'commission-math',
      title: 'Commission Math',
      subtitle: 'Earn up to ₹2,000 / Closed Client',
      href: '#commission-math',
      icon: Calculator,
      color: 'from-emerald-500/20 to-teal-500/20 text-emerald-500 dark:text-emerald-400 border-emerald-500/30',
    },
    {
      id: 'associate-program',
      title: 'High-Ticket Services',
      subtitle: 'Web, Apps, ERPs, Marketing & Ads',
      href: '#associate-program',
      icon: LayoutGrid,
      color: 'from-cyan-500/20 to-blue-500/20 text-cyan-500 dark:text-cyan-400 border-cyan-500/30',
    },
    {
      id: 'reviews',
      title: 'Associate Reviews',
      subtitle: 'Real Proof, Earnings & Partner Ratings',
      href: '#reviews',
      icon: Star,
      color: 'from-amber-500/20 to-orange-500/20 text-amber-500 dark:text-amber-400 border-amber-500/30',
    },
    {
      id: 'faq',
      title: 'Frequently Asked Questions',
      subtitle: 'Clear, transparent answers to top queries',
      href: '#faq',
      icon: HelpCircle,
      color: 'from-sky-500/20 to-indigo-500/20 text-sky-500 dark:text-sky-400 border-sky-500/30',
    },
  ];

  // Desktop Brand: Clean USolve without PARTNER pill
  const desktopBrand = (
    <Link href="/" className="atd-modern__brand group shrink-0">
      <span className="atd-modern__mark flex items-center justify-center overflow-hidden rounded-full p-0.5 bg-gradient-to-br from-blue-500/20 to-cyan-500/10 border border-blue-500/30 shadow-[0_0_12px_rgba(56,71,255,0.25)]">
        <Image
          src="/assets/brand/logo-usolve-transparent.png"
          alt="USolve"
          width={24}
          height={24}
          className="object-contain transition-transform group-hover:scale-110"
        />
      </span>
      <span className="atd-modern__word font-extrabold tracking-tight text-slate-900 dark:text-white text-[15px]">
        USolve
      </span>
    </Link>
  );

  // Desktop Actions: Professional normal buttons adaptable to themes
  const desktopActions = (
    <div className="atd-modern__actions flex items-center gap-2 shrink-0">
      <ThemeToggle />
      <div className="h-4 w-[1px] bg-slate-300 dark:bg-white/10 mx-0.5" />
      {user ? (
        <Link
          href={portalLink.href}
          className="inline-flex items-center gap-1.5 h-[34px] px-3.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-md transition-all hover:scale-[1.02]"
        >
          <span>{portalLink.label}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      ) : (
        <>
          <Link
            href="/login"
            className="inline-flex items-center justify-center h-[34px] px-3.5 rounded-full text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.06] hover:bg-slate-100 dark:hover:bg-white/[0.12] hover:text-slate-900 dark:hover:text-white shadow-sm transition-all"
          >
            Sign In
          </Link>
          <Link
            href="/join-us"
            className="inline-flex items-center gap-1.5 h-[34px] px-3.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:opacity-95 shadow-[0_0_20px_rgba(99,102,241,0.35)] border border-blue-400/30 transition-all hover:scale-[1.02]"
          >
            <span>Become an Associate</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </>
      )}
    </div>
  );

  return (
    <>
      {/* ─────────────────────────────────────────────────────────────
          1. FIXED TOP NAVIGATION BAR (Desktop & Mobile)
      ───────────────────────────────────────────────────────────── */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 w-full transition-all duration-300 ${
          scrolled
            ? 'bg-white/85 dark:bg-[#07080c]/90 backdrop-blur-2xl border-b border-slate-200/80 dark:border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.6)]'
            : 'bg-white/60 dark:bg-[#07080c]/50 backdrop-blur-xl border-b border-slate-200/50 dark:border-white/[0.04]'
        }`}
      >
        {/* Animated Aurora blue glow on top header wrapper */}
        <div
          className="pointer-events-none absolute inset-x-0 -top-8 h-20 opacity-50 dark:opacity-75 blur-2xl transition-opacity"
          style={{
            background:
              'radial-gradient(ellipse 60% 80% at 50% 0%, rgba(56, 110, 255, 0.4), rgba(6, 182, 212, 0.25), transparent 75%)',
          }}
          aria-hidden="true"
        />

        {/* DESKTOP (lg and above): ThreeUI AnimatedTopDock (Command Bar) */}
        <div className="hidden lg:flex w-full justify-center px-4 relative z-10">
          <AnimatedTopDock
            variant="modern"
            proximity={122}
            spring={0.19}
            damping={0.7}
            widthGrowth={17}
            heightGrowth={16}
            drop={3.5}
            items={desktopDockItems}
            brand={desktopBrand}
            actions={desktopActions}
            hideStage={true}
            className="atd-header-bar"
          />
        </div>

        {/* MOBILE & TABLET (< lg): Clean Top Bar without clutter */}
        <div className="lg:hidden flex h-16 w-full items-center justify-between px-4 sm:px-6 relative z-10">
          <BrandLogo variant="public" size="sm" />

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <FramerHamburgerMenu
              isOpen={mobileMenuOpen}
              onToggle={(open) => setMobileMenuOpen(open)}
              size={32}
              strokeWidth={2.4}
              strokeColor="currentColor"
              className="p-1 rounded-xl bg-slate-200/60 dark:bg-white/[0.06] border border-slate-300 dark:border-white/10 text-slate-800 dark:text-white hover:bg-slate-300/60 dark:hover:bg-white/[0.12] transition-colors"
              aria-label="Toggle navigation drawer"
            />
          </div>
        </div>
      </header>

      {/* ─────────────────────────────────────────────────────────────
          2. FULL-SCREEN MOBILE DRAWER OVERLAY (Rendered outside header)
      ───────────────────────────────────────────────────────────── */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-[100] flex flex-col bg-white/95 dark:bg-[#07080c]/98 backdrop-blur-3xl animate-in fade-in zoom-in-95 duration-200 text-slate-900 dark:text-white"
          style={{ minHeight: '100dvh' }}
        >
          {/* Top Header inside Drawer */}
          <div className="flex h-16 shrink-0 w-full items-center justify-between px-4 sm:px-6 border-b border-slate-200 dark:border-white/[0.08] bg-white/90 dark:bg-[#07080c]/90">
            <BrandLogo variant="public" size="sm" />
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <FramerHamburgerMenu
                isOpen={true}
                onToggle={() => setMobileMenuOpen(false)}
                size={32}
                strokeWidth={2.4}
                strokeColor="currentColor"
                className="p-1 rounded-xl bg-slate-200/60 dark:bg-white/[0.08] border border-slate-300 dark:border-white/15 text-slate-800 dark:text-white hover:bg-slate-300/60 dark:hover:bg-white/[0.15] transition-colors"
                aria-label="Close menu"
              />
            </div>
          </div>

          {/* Scrollable Drawer Body */}
          <div className="flex-1 overflow-y-auto px-4 py-5 overscroll-contain">
            {/* Ambient Aurora glow inside drawer */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_10%,rgba(56,71,255,0.18),transparent_70%)]" />

            <div className="relative z-10 flex flex-col gap-4 max-w-md mx-auto pb-10">
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 px-1">
                Platform Navigation
              </span>

              {/* Navigation Cards */}
              <div className="flex flex-col gap-2.5">
                {mobileNavCards.map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="group flex items-center justify-between p-3.5 rounded-2xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-200/80 dark:hover:bg-white/[0.09] border border-slate-200 dark:border-white/[0.08] hover:border-blue-500/40 transition-all duration-200 active:scale-[0.98]"
                    >
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${item.color} border shadow-sm dark:shadow-[0_0_12px_rgba(56,71,255,0.18)]`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="flex flex-col text-left">
                          <span className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                            {item.title}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-muted-foreground">
                            {item.subtitle}
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-slate-400 dark:text-muted-foreground/60 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                    </a>
                  );
                })}
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col gap-2.5">
                {user ? (
                  <Button
                    asChild
                    size="lg"
                    className="w-full text-sm font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl shadow-lg"
                  >
                    <Link href={portalLink.href} onClick={() => setMobileMenuOpen(false)}>
                      {portalLink.label}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                ) : (
                  <>
                    <Button
                      asChild
                      variant="outline"
                      size="lg"
                      className="w-full text-sm font-medium border-slate-300 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] rounded-xl py-6"
                    >
                      <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                        <LogIn className="mr-2 h-4 w-4 text-blue-500 dark:text-blue-400" />
                        Sign In to Associate Portal
                      </Link>
                    </Button>
                    <Button
                      asChild
                      size="lg"
                      className="w-full text-sm font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:opacity-95 text-white rounded-xl shadow-[0_0_25px_rgba(99,102,241,0.4)] border border-blue-400/30 py-6"
                    >
                      <Link href="/join-us" onClick={() => setMobileMenuOpen(false)}>
                        <UserCheck className="mr-2 h-4 w-4" />
                        Become an Associate — 100% Free
                      </Link>
                    </Button>
                  </>
                )}
              </div>

              <div className="text-center pt-2">
                <p className="text-[10px] text-slate-500 dark:text-muted-foreground">
                  USolve Growth Platform • Guaranteed Friday Direct Deposits
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Phantom spacer so content begins neatly below fixed navigation */}
      <div className="h-16 lg:h-[68px] w-full flex-none pointer-events-none" aria-hidden="true" />
    </>
  );
}
