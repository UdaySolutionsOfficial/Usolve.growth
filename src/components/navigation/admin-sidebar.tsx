'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BrandLogo } from '@/components/shared/brand-logo';
import { ADMIN_NAV_ITEMS } from '@/lib/constants/navigation';
import { cn } from '@/lib/utils/cn';
import { Shield } from 'lucide-react';

interface AdminSidebarProps {
  isCollapsed?: boolean;
  onCloseMobile?: () => void;
  className?: string;
}

export function AdminSidebar({
  isCollapsed = false,
  onCloseMobile,
  className,
}: AdminSidebarProps) {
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
        <BrandLogo variant="admin" />
      </div>

      {/* Navigation Items (Scrollable) */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">
          {!isCollapsed && 'Platform Administration'}
        </div>

        <nav className="space-y-1" aria-label="Admin Navigation">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/admin'
                ? pathname === '/admin'
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                title={isCollapsed ? item.title : undefined}
                className={cn(
                  'group flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition-all',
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

      {/* Environment Security Status Footer */}
      {!isCollapsed && (
        <div className="p-3 border-t border-border/60">
          <div className="rounded-lg bg-muted/40 p-2.5 text-[11px] text-muted-foreground flex items-center gap-2">
            <Shield className="h-4 w-4 text-emerald-500 shrink-0" />
            <div className="truncate">
              <p className="font-medium text-foreground leading-none">Security Baseline</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">PostgreSQL RLS Active</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
