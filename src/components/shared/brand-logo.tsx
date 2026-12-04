'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils/cn';

interface BrandLogoProps {
  variant?: 'public' | 'admin' | 'portal';
  className?: string;
  href?: string;
  size?: 'sm' | 'md' | 'lg';
  collapsed?: boolean;
}

export function BrandLogo({
  variant = 'public',
  className,
  href,
  size = 'md',
  collapsed = false,
}: BrandLogoProps) {
  const [imgError, setImgError] = useState(false);

  const getSubtext = () => {
    switch (variant) {
      case 'admin':
        return 'Admin Console';
      case 'portal':
        return 'Associate Portal';
      default:
        return 'Growth Platform';
    }
  };

  const getHref = () => {
    if (href) return href;
    switch (variant) {
      case 'admin':
        return '/admin';
      case 'portal':
        return '/portal';
      default:
        return '/';
    }
  };

  const dimensions = {
    sm: { img: 'h-6 w-6', title: 'text-sm', sub: 'text-[9px]' },
    md: { img: 'h-8 w-8', title: 'text-base', sub: 'text-[10px]' },
    lg: { img: 'h-10 w-10', title: 'text-xl', sub: 'text-xs' },
  }[size];

  if (collapsed) {
    return (
      <Link
        href={getHref()}
        title={`USolve ${getSubtext()}`}
        className={cn(
          'group flex items-center justify-center p-1 rounded-lg transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring select-none',
          className
        )}
      >
        <div className={cn('relative flex shrink-0 items-center justify-center', dimensions.img)}>
          {!imgError ? (
            <img
              src="/assets/brand/logo-usolve-transparent.png"
              alt="USolve Official Logo"
              className="h-full w-full object-contain filter drop-shadow-sm transition-transform group-hover:scale-105"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded bg-primary text-primary-foreground font-black text-xs">
              U
            </div>
          )}
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={getHref()}
      className={cn(
        'group flex items-center gap-2.5 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md p-1 select-none overflow-hidden',
        className
      )}
    >
      <div className={cn('relative flex shrink-0 items-center justify-center', dimensions.img)}>
        {!imgError ? (
          <img
            src="/assets/brand/logo-usolve-transparent.png"
            alt="USolve Official Logo"
            className="h-full w-full object-contain filter drop-shadow-sm transition-transform group-hover:scale-105"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center rounded bg-primary text-primary-foreground font-black text-xs">
            U
          </div>
        )}
      </div>

      <div className="flex flex-col whitespace-nowrap overflow-hidden">
        <span className={cn('font-bold tracking-tight text-foreground leading-tight flex items-center gap-1.5', dimensions.title)}>
          USolve
        </span>
        <span className={cn('uppercase font-semibold tracking-wider text-muted-foreground leading-none truncate', dimensions.sub)}>
          {getSubtext()}
        </span>
      </div>
    </Link>
  );
}
