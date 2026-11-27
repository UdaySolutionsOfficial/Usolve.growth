'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  ArrowRight,
  Home,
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

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const getPortalLink = () => {
    if (isSuperAdmin) return { href: '/admin', label: 'Admin Console' };
    if (isGrowthAssociate) return { href: '/portal', label: 'Associate Portal' };
    return { href: '/login', label: 'Sign In' };
  };

  const portalLink = getPortalLink();

  const isHomePage = pathname === '/' || pathname === '';
  const sectionHref = (hash: string) => (isHomePage ? hash : `/${hash}`);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Desktop Dock Items: Replaced ID Pass with Home
  const desktopDockItems: readonly DockItem[] = [
    {
      id: 'home',
      label: 'Home',
      href: isHomePage ? '#' : '/',
      onClick: isHomePage ? scrollToTop : undefined,
      icon: (
        <>
          <path d="M2.5 7.5L8 2.5l5.5 5V14a1 1 0 0 1-1 1h-3.5v-4h-2v4H3.5a1 1 0 0 1-1-1V7.5z" />
        </>
      ),
    },
    {
      id: 'timeline',
      label: 'Timeline',
      href: sectionHref('#timeline'),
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
      href: sectionHref('#commission-math'),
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
      href: sectionHref('#associate-program'),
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
      href: sectionHref('#reviews'),
      icon: (
        <>
          <path d="M8 1.8l1.9 4 4.3.6-3.1 3 .7 4.3-3.8-2-3.8 2 .7-4.3-3.1-3 4.3-.6z" />
        </>
      ),
    },
    {
      id: 'faq',
      label: 'FAQ',
      href: sectionHref('#faq'),
      icon: (
        <>
          <circle cx="8" cy="8" r="6" />
          <path d="M6.5 6.2a1.8 1.8 0 0 1 3.2 1c0 1.2-1.7 1.4-1.7 2.3M8 12h.01" />
        </>
      ),
    },
  ];

  // Framer Floating Menu Navigation Items
  const floatingNavLinks = [
    {
      id: 'home',
      label: 'Home',
      href: isHomePage ? '#' : '/',
      onClick: isHomePage ? scrollToTop : undefined,
      icon: Home,
    },
    {
      id: 'timeline',
      label: 'Timeline',
      href: sectionHref('#timeline'),
      icon: GitCommit,
    },
    {
      id: 'commission-math',
      label: 'Commissions',
      href: sectionHref('#commission-math'),
      icon: Calculator,
    },
    {
      id: 'associate-program',
      label: 'Services',
      href: sectionHref('#associate-program'),
      icon: LayoutGrid,
    },
    {
      id: 'reviews',
      label: 'Reviews',
      href: sectionHref('#reviews'),
      icon: Star,
    },
    {
      id: 'faq',
      label: 'FAQ',
      href: sectionHref('#faq'),
      icon: HelpCircle,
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
            prefetch={true}
            className="inline-flex items-center justify-center h-[34px] px-3.5 rounded-full text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.06] hover:bg-slate-100 dark:hover:bg-white/[0.12] hover:text-slate-900 dark:hover:text-white shadow-sm transition-all"
          >
            Sign In
          </Link>
          <Link
            href="/join-us"
            prefetch={true}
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
          2. FRAMER-STYLE FLOATING MENU (Clean, compact floating island)
          Inspired by: https://framer.com/m/Floating-Menu-nKJ9iI.js
      ───────────────────────────────────────────────────────────── */}
      {mobileMenuOpen && (
        <>
          {/* Subtle dim backdrop to capture outside clicks */}
          <div
            className="lg:hidden fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] transition-opacity animate-in fade-in-50 duration-200"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Floating Dropdown Island */}
          <div
            className="lg:hidden fixed top-[68px] right-3 sm:right-6 w-[240px] z-50 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#13141a]/95 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.18)] dark:shadow-[0_25px_60px_-12px_rgba(0,0,0,0.85)] p-2.5 text-slate-900 dark:text-white animate-in fade-in zoom-in-95 duration-200"
          >
            {/* Nav links stack */}
            <div className="flex flex-col gap-0.5">
              {floatingNavLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={(e) => {
                      if (item.onClick) {
                        e.preventDefault();
                        item.onClick();
                      }
                      setMobileMenuOpen(false);
                    }}
                    className="group flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] transition-all active:scale-[0.98]"
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-blue-500 dark:text-blue-400 group-hover:scale-110 transition-transform" />
                      <span>{item.label}</span>
                    </div>
                    <span className="text-xs text-slate-400 dark:text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
                      →
                    </span>
                  </a>
                );
              })}
            </div>

            {/* Clean Divider */}
            <div className="my-2 h-[1px] bg-slate-200 dark:bg-white/10" />

            {/* Compact Action Buttons */}
            <div className="flex flex-col gap-1.5 pt-0.5">
              {user ? (
                <Button
                  asChild
                  size="sm"
                  className="w-full text-xs font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl shadow-sm h-8"
                >
                  <Link href={portalLink.href} onClick={() => setMobileMenuOpen(false)}>
                    {portalLink.label}
                  </Link>
                </Button>
              ) : (
                <>
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="w-full text-xs font-medium border-slate-200 dark:border-white/10 bg-slate-100/70 dark:bg-white/[0.04] text-slate-800 dark:text-white hover:bg-slate-200/80 dark:hover:bg-white/[0.08] rounded-xl h-8"
                  >
                    <Link href="/login" prefetch={true} onClick={() => setMobileMenuOpen(false)}>
                      Sign In
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="sm"
                    className="w-full text-xs font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:opacity-95 text-white rounded-xl shadow-md border border-blue-400/30 h-8.5"
                  >
                    <Link href="/join-us" prefetch={true} onClick={() => setMobileMenuOpen(false)}>
                      Become an Associate
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </>
      )}

      {/* Phantom spacer so content begins neatly below fixed navigation */}
      <div className="h-16 lg:h-[68px] w-full flex-none pointer-events-none" aria-hidden="true" />
    </>
  );
}
