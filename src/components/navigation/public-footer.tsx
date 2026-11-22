import React from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/shared/brand-logo';
import { Mail, ShieldCheck, ArrowUpRight } from 'lucide-react';

export function PublicFooter() {
  return (
    <footer className="border-t border-border/80 bg-card/60 mt-auto">
      <div className="container mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
          {/* Brand Column */}
          <div className="space-y-4 md:col-span-2">
            <BrandLogo variant="public" size="lg" />
            <p className="text-xs text-muted-foreground leading-relaxed max-w-sm">
              USolve is an enterprise technology and digital growth partner. We engineer high-performance web systems, custom SaaS applications, performance marketing campaigns, and Meta advertising funnels.
            </p>
            <div className="flex items-center gap-2 pt-2">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Mail className="h-3.5 w-3.5 text-primary" />
                <span>contact@usolve.in</span>
              </div>
            </div>
          </div>

          {/* Core Services */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-4">
              Services
            </h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li>
                <Link href="/services#website-development" className="hover:text-foreground transition-colors">
                  Website Development
                </Link>
              </li>
              <li>
                <Link href="/services#software-development" className="hover:text-foreground transition-colors">
                  Software Engineering
                </Link>
              </li>
              <li>
                <Link href="/services#digital-marketing" className="hover:text-foreground transition-colors">
                  Digital Marketing
                </Link>
              </li>
              <li>
                <Link href="/services#content-creation" className="hover:text-foreground transition-colors">
                  Content Creation
                </Link>
              </li>
              <li>
                <Link href="/services#meta-advertising" className="hover:text-foreground transition-colors">
                  Meta Advertising
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Opportunities */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-4">
              Company
            </h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li>
                <Link href="/about" className="hover:text-foreground transition-colors">
                  About USolve
                </Link>
              </li>
              <li>
                <Link href="/work" className="hover:text-foreground transition-colors">
                  Our Work
                </Link>
              </li>
              <li>
                <Link href="/join-us" className="hover:text-foreground transition-colors text-primary font-medium flex items-center gap-1">
                  Join USolve Network
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-foreground transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-foreground transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-foreground transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Workspaces */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-4">
              Legal & Workspaces
            </h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li>
                <Link href="/privacy-policy" className="hover:text-foreground transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-foreground transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/associate-terms" className="hover:text-foreground transition-colors">
                  Associate Terms
                </Link>
              </li>
              <li className="pt-2 border-t border-border/40">
                <Link href="/portal" className="hover:text-foreground transition-colors">
                  Associate Portal
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-foreground transition-colors">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-border/60 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} USolve Business Solutions. All rights reserved.</p>
          <div className="flex items-center gap-3 text-[11px]">
            <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified Enterprise Infrastructure
            </span>
            <span>•</span>
            <span className="font-mono">ap-south-1 (Mumbai)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
