'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BrandLogo } from '@/components/shared/brand-logo';
import { PORTAL_NAV_ITEMS } from '@/lib/constants/navigation';
import { cn } from '@/lib/utils/cn';
import { Sparkles } from 'lucide-react';

interface PortalSidebarProps {
  isCollapsed?: boolean;
  onCloseMobile?: () => void;
  className?: string;
}

export function PortalSidebar({
  isCollapsed = false,
  onCloseMobile,
  className,
}: PortalSidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        'flex flex-col border-r border-border/80 bg-card/60 backdrop-blur-md transition-all duration-300 h-screen sticky top-0',
        isCollapsed ? 'w-16' : 'w-64',
        className
      )}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center px-4 border-b border-border/60 justify-between">
        <BrandLogo variant="portal" />
      </div>

      {/* Navigation Items */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">
          {!isCollapsed && 'Associate Workspace'}
        </div>

        <nav className="space-y-1" aria-label="Associate Navigation">
          {PORTAL_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/portal'
                ? pathname === '/portal'
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                title={isCollapsed ? item.title : undefined}
                className={cn(
                  'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium transition-all',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-sm font-semibold'
                    : 'text-muted-foreground hover:bg-muted/80 hover:text-foreground'
                )}
              >
                <Icon
                  className={cn(
                    'h-4 w-4 shrink-0 transition-transform group-hover:scale-105',
                    isActive ? 'text-primary-foreground' : 'text-muted-foreground group-hover:text-foreground'
                  )}
                />
                {!isCollapsed && (
                  <span className="truncate flex-1">{item.title}</span>
                )}
                {!isCollapsed && item.isPlaceholder && (
                  <span
                    className={cn(
                      'text-[9px] px-1.5 py-0.5 rounded font-mono uppercase tracking-wider',
                      isActive ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-muted text-muted-foreground/70'
                    )}
                  >
                    P2
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Motivational Partnership Banner Footer */}
      {!isCollapsed && (
        <div className="p-3 border-t border-border/60">
          <div className="rounded-lg bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/15 p-3 text-[11px]">
            <div className="flex items-center gap-1.5 text-primary font-semibold text-xs mb-1">
              <Sparkles className="h-3.5 w-3.5" />
              USolve Partner Growth
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Earn competitive commissions by introducing quality corporate clients.
            </p>
          </div>
        </div>
      )}
    </aside>
  );
}
