import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils/cn';

interface BrandLogoProps {
  variant?: 'public' | 'admin' | 'portal';
  className?: string;
  href?: string;
}

export function BrandLogo({ variant = 'public', className, href }: BrandLogoProps) {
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

  return (
    <Link
      href={getHref()}
      className={cn(
        'group flex items-center gap-2.5 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md p-1',
        className
      )}
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-black text-sm tracking-tight shadow-sm">
        U
      </div>
      <div className="flex flex-col">
        <span className="font-bold tracking-tight text-base leading-tight text-foreground flex items-center gap-1.5">
          USolve
        </span>
        <span className="text-[10px] uppercase font-semibold tracking-wider text-muted-foreground leading-none">
          {getSubtext()}
        </span>
      </div>
    </Link>
  );
}
