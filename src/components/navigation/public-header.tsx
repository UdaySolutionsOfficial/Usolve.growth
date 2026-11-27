'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  ArrowRight,
  Sparkles,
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

  // Navigation Items for Desktop Dock and Mobile Drawer
  const navItems: readonly DockItem[] = [
    {
      id: 'credential',
      label: 'Associate ID Pass',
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
      label: 'Journey Timeline',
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
      label: 'Commission Math',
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

  // Rich metadata for mobile cards
  const mobileNavCards = [
    {
      id: 'credential',
      title: 'Associate ID Pass',
      subtitle: 'Instant Partner Credentials',
      href: '#credential',
      icon: ShieldCheck,
      color: 'from-blue-500/20 to-cyan-500/20 text-blue-400 border-blue-500/30',
    },
    {
      id: 'timeline',
      title: 'Journey Timeline',
      subtitle: '5-Step Milestone Roadmap',
      href: '#timeline',
      icon: GitCommit,
      color: 'from-indigo-500/20 to-purple-500/20 text-indigo-400 border-indigo-500/30',
    },
    {
      id: 'commission-math',
      title: 'Commission Math',
      subtitle: 'Earn up to ₹2,000 / deal',
      href: '#commission-math',
      icon: Calculator,
      color: 'from-emerald-500/20 to-teal-500/20 text-emerald-400 border-emerald-500/30',
    },
    {
      id: 'associate-program',
      title: 'Services',
      subtitle: 'High-Ticket Client Referrals',
      href: '#associate-program',
      icon: LayoutGrid,
      color: 'from-cyan-500/20 to-blue-500/20 text-cyan-400 border-cyan-500/30',
    },
    {
      id: 'reviews',
      title: 'Reviews',
      subtitle: 'Verified Partner Proof & Ratings',
      href: '#reviews',
      icon: Star,
      color: 'from-amber-500/20 to-orange-500/20 text-amber-400 border-amber-500/30',
    },
    {
      id: 'faq',
      title: 'FAQ',
      subtitle: 'Answers & Fast Clear Guidance',
      href: '#faq',
      icon: HelpCircle,
      color: 'from-sky-500/20 to-indigo-500/20 text-sky-400 border-sky-500/30',
    },
  ];

  // Custom brand for AnimatedTopDock
  const desktopBrand = (
    <Link href="/" className="atd-modern__brand group">
      <span className="atd-modern__mark flex items-center justify-center overflow-hidden rounded-full p-0.5 bg-gradient-to-br from-blue-500/20 to-cyan-500/10 border border-blue-500/30 shadow-[0_0_12px_rgba(56,71,255,0.25)]">
        <Image
          src="/assets/brand/logo-usolve-transparent.png"
          alt="USolve"
          width={28}
          height={28}
          className="object-contain transition-transform group-hover:scale-110"
        />
      </span>
      <div className="flex items-center gap-2">
        <span className="atd-modern__word font-extrabold tracking-tight text-white">
          USolve
        </span>
        <span className="hidden xl:inline-flex items-center text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/30">
          Partner
        </span>
      </div>
    </Link>
  );

  // Custom actions for AnimatedTopDock
  const desktopActions = (
    <div className="atd-modern__actions flex items-center gap-2">
      <ThemeToggle />
      <div className="h-4 w-[1px] bg-white/10 mx-1" />
      {user ? (
        <Link href={portalLink.href} className="atd-modern__cta">
          <span>{portalLink.label}</span>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3.2 8h9.1M8.6 4.3 12.4 8l-3.8 3.7" />
          </svg>
        </Link>
      ) : (
        <>
          <Link href="/login" className="atd-modern__ghost">
            Sign In
          </Link>
          <Link href="/join-us" className="atd-modern__cta">
            <span>Become an Associate</span>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3.2 8h9.1M8.6 4.3 12.4 8l-3.8 3.7" />
            </svg>
          </Link>
        </>
      )}
    </div>
  );

  return (
    <>
      {/* ─────────────────────────────────────────────────────────────
          FIXED TOP NAVIGATION WRAPPER (Mobile, Tablet, Desktop)
      ───────────────────────────────────────────────────────────── */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 w-full transition-all duration-300 ${
          scrolled
            ? 'bg-[#07080c]/85 backdrop-blur-2xl border-b border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.6)]'
            : 'bg-[#07080c]/50 backdrop-blur-xl border-b border-white/[0.04]'
        }`}
      >
        {/* DESKTOP VIEW (lg and above): AnimatedTopDock from ThreeUI (Command Bar modern variant) */}
        <div className="hidden lg:block w-full">
          <AnimatedTopDock
            variant="modern"
            proximity={122}
            spring={0.19}
            damping={0.7}
            widthGrowth={17}
            heightGrowth={16}
            drop={3.5}
            items={navItems}
            brand={desktopBrand}
            actions={desktopActions}
            hideStage={true}
            className="atd-header-bar"
          />
        </div>

        {/* MOBILE & TABLET VIEW (< lg): Fixed Bar with Framer Hamburger Menu */}
        <div className="lg:hidden flex h-16 w-full items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <BrandLogo variant="public" size="sm" />
            <span className="inline-flex items-center gap-1 rounded-full border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 text-[10px] font-semibold text-blue-400">
              <Sparkles className="h-2.5 w-2.5" />
              Growth
            </span>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <div className="flex items-center justify-center p-1 rounded-xl bg-white/[0.04] border border-white/10 text-white hover:bg-white/[0.08] transition-colors">
              <FramerHamburgerMenu
                isOpen={mobileMenuOpen}
                onToggle={(open) => setMobileMenuOpen(open)}
                size={30}
                strokeWidth={2.4}
                strokeColor="#FFFFFF"
                aria-label="Toggle navigation drawer"
              />
            </div>
          </div>
        </div>

        {/* MOBILE DRAWER: Themed, attractive, and smooth */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto bg-[#07080c]/98 backdrop-blur-3xl border-b border-blue-500/20 px-4 py-5 animate-in slide-in-from-top-4 duration-300">
            {/* Ambient Aurora glow inside drawer */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(56,71,255,0.2),transparent_70%)]" />

            <div className="relative z-10 flex flex-col gap-4 max-w-md mx-auto pb-8">
              {/* Card Navigation Grid */}
              <div className="flex flex-col gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-2">
                  Navigation
                </span>
                {mobileNavCards.map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="group flex items-center justify-between p-3 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] hover:border-blue-500/40 transition-all duration-200 active:scale-[0.99]"
                    >
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${item.color} border shadow-[0_0_12px_rgba(56,71,255,0.15)]`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="flex flex-col text-left">
                          <span className="text-sm font-semibold text-white group-hover:text-blue-400 transition-colors">
                            {item.title}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {item.subtitle}
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground/60 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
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
                      className="w-full text-sm font-medium border-white/10 bg-white/[0.04] text-white hover:bg-white/[0.08] rounded-xl"
                    >
                      <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                        <LogIn className="mr-2 h-4 w-4 text-blue-400" />
                        Sign In to Associate Portal
                      </Link>
                    </Button>
                    <Button
                      asChild
                      size="lg"
                      className="w-full text-sm font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:opacity-95 text-white rounded-xl shadow-[0_0_25px_rgba(99,102,241,0.4)] border border-blue-400/30"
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
                <p className="text-[10px] text-muted-foreground">
                  USolve Growth Platform • Guaranteed Friday Settlements
                </p>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Phantom spacer so content begins neatly below fixed navigation */}
      <div className="h-16 lg:h-[72px] w-full flex-none pointer-events-none" aria-hidden="true" />
    </>
  );
}
