'use client';

import React from 'react';
import { Menu } from 'lucide-react';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { ProfileDropdown } from '@/components/shared/profile-dropdown';
import { NotificationsPopover } from '@/components/shared/notifications-popover';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';

interface TopbarProps {
  onToggleSidebar?: () => void;
  className?: string;
}

export function Topbar({ onToggleSidebar, className }: TopbarProps) {
  return (
    <header
      className={cn(
        'sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-border/80 bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:px-6',
        className
      )}
    >
      <div className="flex items-center gap-3">
        {onToggleSidebar && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleSidebar}
            className="h-9 w-9 text-muted-foreground hover:text-foreground"
            aria-label="Toggle Navigation Sidebar"
          >
            <Menu className="h-5 w-5" />
          </Button>
        )}
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Working Notification Popover */}
        <NotificationsPopover />

        {/* Theme Toggle */}
        <ThemeToggle className="h-9 w-9" />

        <div className="h-5 w-[1px] bg-border/60 mx-1" />

        {/* User Profile Menu */}
        <ProfileDropdown />
      </div>
    </header>
  );
}
