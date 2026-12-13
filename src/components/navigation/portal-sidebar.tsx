'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BrandLogo } from '@/components/shared/brand-logo';
import { PORTAL_NAV_ITEMS } from '@/lib/constants/navigation';
import { cn } from '@/lib/utils/cn';
import { Sparkles, Download } from 'lucide-react';
import { usePwaInstall } from '@/features/pwa/pwa-install-context';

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
  const { isSupported, isInstalled, triggerInstall } = usePwaInstall();

  const normalize = (p: string) => p.replace(/\/+$/, '') || '/';
  const currentPath = normalize(pathname || '/portal');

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
        <BrandLogo variant="portal" collapsed={isCollapsed} />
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
            Associate Workspace
          </div>
        )}

        <nav className="space-y-1" aria-label="Associate Navigation">
          {PORTAL_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const target = normalize(item.href);
            const isActive =
              target === '/portal'
                ? currentPath === '/portal'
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
                    : 'gap-3 px-3 py-2.5 w-full hover:translate-x-0.5',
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

        {isSupported && !isInstalled && (
          <div className="pt-3 mt-3 border-t border-border/60">
            <button
              type="button"
              onClick={() => {
                void triggerInstall();
                onCloseMobile?.();
              }}
              title="Install USolve Portal App"
              className={cn(
                'group flex items-center rounded-xl text-xs font-semibold transition-all duration-200 active:scale-[0.95] ease-out border border-primary/25 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground',
                isCollapsed
                  ? 'justify-center h-10 w-10 mx-auto'
                  : 'gap-3 px-3 py-2.5 w-full'
              )}
            >
              <Download className="h-4 w-4 shrink-0" />
              {!isCollapsed && <span className="truncate flex-1 text-left">Install App</span>}
            </button>
          </div>
        )}
      </div>

      {/* Motivational Partnership Banner Footer */}
      {isCollapsed ? (
        <div className="p-2 border-t border-border/60 flex justify-center">
          <div
            title="USolve Partner Growth: Earn competitive commissions by introducing quality clients"
            className="h-10 w-10 rounded-xl bg-primary/10 hover:bg-primary/20 flex items-center justify-center text-primary transition-colors cursor-help"
          >
            <Sparkles className="h-4 w-4" />
          </div>
        </div>
      ) : (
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
