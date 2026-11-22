import React from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/shared/brand-logo';

export function PublicFooter() {
  return (
    <footer className="border-t border-border/80 bg-card/40 mt-auto">
      <div className="container mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3 md:col-span-1">
            <BrandLogo variant="public" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              Enterprise digital solutions partner delivering high-performance web systems, custom software, digital marketing, and Meta advertising.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-3">
              Services
            </h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li>Website Development</li>
              <li>Software Engineering</li>
              <li>Digital Marketing</li>
              <li>Content Creation</li>
              <li>Meta Advertising</li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-3">
              Platform
            </h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li>
                <Link href="/admin" className="hover:text-foreground transition-colors">
                  Admin Console
                </Link>
              </li>
              <li>
                <Link href="/portal" className="hover:text-foreground transition-colors">
                  Associate Portal
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-foreground transition-colors">
                  Corporate Login
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-3">
              Headquarters
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              USolve Business Solutions<br />
              India Operations Hub (ap-south-1)<br />
              contact@usolve.in
            </p>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-border/60 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} USolve. All rights reserved.</p>
          <p className="font-mono text-[11px]">Phase 1 Technical Foundation Active</p>
        </div>
      </div>
    </footer>
  );
}
