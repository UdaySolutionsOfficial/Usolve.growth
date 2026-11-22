'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, ArrowRight, MessageSquare, Sparkles } from 'lucide-react';
import { BrandLogo } from '@/components/shared/brand-logo';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { Button } from '@/components/ui/button';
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

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/services', label: 'Services' },
    { href: '/about', label: 'About' },
    { href: '/work', label: 'Our Work' },
    { href: '/join-us', label: 'Join USolve' },
    { href: '/how-it-works', label: 'How It Works' },
    { href: '/faq', label: 'FAQ' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/70 bg-background/90 backdrop-blur-md supports-[backdrop-filter]:bg-background/70 transition-all">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo variant="public" />

        {/* Desktop Navigation */}
        <nav
          className="hidden lg:flex items-center gap-5 text-xs font-medium text-muted-foreground"
          aria-label="Main Navigation"
        >
          {navLinks.map((link) => {
            const isActive = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'transition-colors py-1 hover:text-foreground',
                  isActive ? 'text-primary font-semibold' : 'text-muted-foreground'
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden sm:flex items-center gap-3">
          <ThemeToggle />
          <div className="h-4 w-[1px] bg-border/60" />

          {user ? (
            <Button asChild size="sm" className="gap-1.5 shadow-sm text-xs">
              <Link href={portalLink.href}>
                {portalLink.label}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost" size="sm" className="text-xs">
                <Link href="/login">Sign In</Link>
              </Button>
              <Button asChild size="sm" className="gap-1.5 text-xs shadow-sm bg-primary hover:bg-primary/90">
                <Link href="/contact">
                  <MessageSquare className="h-3.5 w-3.5" />
                  Let's Talk
                </Link>
              </Button>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle mobile menu"
            className="h-9 w-9"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileMenuOpen && (
        <div className="border-b border-border bg-card/95 p-4 lg:hidden animate-in slide-in-from-top-2 shadow-lg backdrop-blur-md">
          <nav className="flex flex-col space-y-2.5" aria-label="Mobile Navigation">
            {navLinks.map((link) => {
              const isActive = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'text-sm font-medium py-1.5 px-2 rounded-md transition-colors',
                    isActive
                      ? 'bg-primary/10 text-primary font-semibold'
                      : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                  )}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="pt-3 border-t border-border flex flex-col gap-2">
              <Button asChild className="w-full text-xs gap-1.5">
                <Link href="/contact" onClick={() => setMobileMenuOpen(false)}>
                  <MessageSquare className="h-3.5 w-3.5" />
                  Let's Talk
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full text-xs">
                <Link href={portalLink.href} onClick={() => setMobileMenuOpen(false)}>
                  {portalLink.label}
                </Link>
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
