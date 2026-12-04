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

  const normalize = (p: string) => p.replace(/\/+$/, '') || '/';
  const currentPath = normalize(pathname || '/admin');

  return (
    <aside
      className={cn(
        'flex flex-col border-r border-border/80 bg-card/75 backdrop-blur-md transition-all duration-300 h-screen sticky top-0 select-none',
        isCollapsed ? 'w-[72px]' : 'w-64',
        className
      )}
    >
      {/* Brand Header */}
      <div
        className={cn(
          'flex h-16 items-center border-b border-border/60 transition-all duration-200',
          isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
        )}
      >
        <BrandLogo variant="admin" collapsed={isCollapsed} />
      </div>

      {/* Navigation Items (Scrollable without native ugly scrollbar) */}
      <div
        className={cn(
          'flex-1 py-4 space-y-1.5 transition-all',
          isCollapsed ? 'overflow-y-auto no-scrollbar px-2' : 'overflow-y-auto sleek-scrollbar px-3'
        )}
      >
        {!isCollapsed && (
          <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">
            Platform Administration
          </div>
        )}

        <nav className="space-y-1" aria-label="Admin Navigation">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const target = normalize(item.href);
            const isActive =
              target === '/admin'
                ? currentPath === '/admin'
                : currentPath === target || currentPath.startsWith(target + '/');

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                title={item.title}
                className={cn(
                  'group flex items-center rounded-xl text-xs font-medium transition-all duration-200 active:scale-[0.95] ease-out',
                  isCollapsed
                    ? 'justify-center h-10 w-10 mx-auto'
                    : 'gap-3 px-3 py-2 w-full hover:translate-x-0.5',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-md font-semibold ring-2 ring-primary/20'
                    : 'text-muted-foreground hover:bg-muted/80 hover:text-foreground'
                )}
              >
                <Icon
                  className={cn(
                    'h-4 w-4 shrink-0 transition-transform duration-200 ease-out group-hover:scale-115 group-hover:-translate-y-0.5',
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
      {isCollapsed ? (
        <div className="p-2 border-t border-border/60 flex justify-center">
          <div
            title="Security Baseline: PostgreSQL RLS Active"
            className="h-10 w-10 rounded-xl bg-muted/40 hover:bg-muted/70 flex items-center justify-center text-emerald-500 transition-colors cursor-help"
          >
            <Shield className="h-4 w-4" />
          </div>
        </div>
      ) : (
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
