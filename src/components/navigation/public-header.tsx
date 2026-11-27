'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Sparkles, LogIn, UserCheck } from 'lucide-react';
import { BrandLogo } from '@/components/shared/brand-logo';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { Button } from '@/components/ui/button';
import MotionHamburger from '@/components/ui/motion-hamburger';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { cn } from '@/lib/utils/cn';

export function PublicHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isSuperAdmin, isGrowthAssociate } = useAuth();
  const pathname = usePathname();

  const getPortalLink = () => {
    if (isSuperAdmin) return { href: '/admin', label: 'Admin Console' };
    if (isGrowthAssociate) return { href: '/portal', label: 'Associate Portal' };
    return { href: '/login', label: 'Sign In' };
  };

  const portalLink = getPortalLink();

  // Streamlined SaaS navigation items
  const navLinks = [
    { href: '#credential', label: 'Associate ID Pass' },
    { href: '#timeline', label: 'Journey Timeline' },
    { href: '#commission-math', label: 'Commission Math' },
    { href: '#associate-program', label: 'Services' },
    { href: '#reviews', label: 'Reviews' },
    { href: '#faq', label: 'FAQ' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.08] bg-[#070709]/80 backdrop-blur-xl transition-all">
      <div className="container mx-auto flex h-16 max-w-7xl 2xl:max-w-[1600px] 3xl:max-w-[1800px] items-center justify-between px-4 sm:px-6 lg:px-8 2xl:px-12">
        <div className="flex items-center gap-3">
          <BrandLogo variant="public" />
          <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-blue-400">
            <Sparkles className="h-2.5 w-2.5" />
            Growth Platform
          </span>
        </div>

        {/* Desktop SaaS Navigation */}
        <nav
          className="hidden lg:flex items-center gap-5 xl:gap-7 2xl:gap-9 text-xs font-medium text-muted-foreground"
          aria-label="Main Navigation"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-white hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-3">
          <ThemeToggle />
          <div className="h-4 w-[1px] bg-white/10" />

          {user ? (
            <Button
              asChild
              size="sm"
              className="gap-1.5 text-xs font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.35)]"
            >
              <Link href={portalLink.href}>
                {portalLink.label}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="text-xs text-muted-foreground hover:text-white hover:bg-white/5"
              >
                <Link href="/login">
                  <LogIn className="h-3.5 w-3.5 mr-1 text-muted-foreground" />
                  Sign In
                </Link>
              </Button>
              <Button
                asChild
                size="sm"
                className="gap-1.5 text-xs font-semibold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:opacity-90 text-white shadow-[0_0_20px_rgba(99,102,241,0.3)] transition-all"
              >
                <Link href="/join-us">
                  <UserCheck className="h-3.5 w-3.5" />
                  Become an Associate
                </Link>
              </Button>
            </div>
          )}
        </div>

        {/* Animated Framer Mobile/Tablet Hamburger Menu */}
        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <MotionHamburger
            isOpen={mobileMenuOpen}
            onToggle={(open) => setMobileMenuOpen(open)}
            size={36}
            strokeWidth={2.2}
            strokeColor="currentColor"
            showRing={false}
            className="text-slate-300 hover:text-white transition-colors p-0.5 rounded-lg focus:outline-none"
          />
        </div>
      </div>

      {/* Mobile/Tablet menu drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-white/[0.08] bg-[#070709]/95 backdrop-blur-2xl px-5 py-4 space-y-3 animate-in fade-in-50">
          <div className="space-y-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-sm text-muted-foreground hover:text-white transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
            {user ? (
              <Button asChild size="sm" className="w-full text-xs">
                <Link href={portalLink.href}>{portalLink.label}</Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="outline" size="sm" className="w-full text-xs border-white/10 text-white">
                  <Link href="/login">Sign In</Link>
                </Button>
                <Button
                  asChild
                  size="sm"
                  className="w-full text-xs font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md"
                >
                  <Link href="/join-us">Become an Associate</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
