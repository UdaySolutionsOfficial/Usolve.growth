'use client';

import React, { useState, useRef, useEffect } from 'react';
import { LogOut, User, Shield, ChevronDown } from 'lucide-react';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { Avatar } from '@/components/ui/avatar';
import { getInitials } from '@/lib/utils/formatters';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export function ProfileDropdown() {
  const { user, profile, roles, isSuperAdmin, isGrowthAssociate, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    setIsOpen(false);
    await signOut();
    router.push('/login');
  };

  const displayName = profile?.full_name || profile?.display_name || user?.email?.split('@')[0] || 'User';
  const roleLabel = isSuperAdmin ? 'Super Admin' : isGrowthAssociate ? 'Growth Associate' : 'Member';

  if (!user) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={() => router.push('/login')}
        className="text-xs"
      >
        Sign In
      </Button>
    );
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-full p-1 transition-colors hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <Avatar
          src={profile?.avatar_url}
          fallback={getInitials(displayName)}
          className="h-8 w-8 text-xs font-semibold bg-primary/10 text-primary border-primary/20"
        />
        <div className="hidden text-left md:block">
          <p className="text-xs font-medium leading-none text-foreground">{displayName}</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">{roleLabel}</p>
        </div>
        <ChevronDown className="hidden h-3.5 w-3.5 text-muted-foreground md:block" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 rounded-xl border bg-card p-1 text-card-foreground shadow-elevated z-50 animate-in fade-in-50 zoom-in-95">
          <div className="px-3 py-2.5 border-b border-border/60">
            <p className="text-xs font-semibold text-foreground truncate">{displayName}</p>
            <p className="text-[11px] text-muted-foreground truncate">{user.email}</p>
            <div className="mt-1.5 flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                <Shield className="h-3 w-3" />
                {roleLabel}
              </span>
            </div>
          </div>

          <div className="p-1">
            <button
              onClick={() => {
                setIsOpen(false);
                router.push(isSuperAdmin ? '/admin/settings' : '/portal/profile');
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground hover:bg-muted/80 transition-colors"
            >
              <User className="h-3.5 w-3.5 text-muted-foreground" />
              Profile Details
            </button>
            <button
              onClick={handleSignOut}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-destructive hover:bg-destructive/10 transition-colors mt-0.5"
            >
              <LogOut className="h-3.5 w-3.5 text-destructive" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
