import React, { Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { LoginForm } from '@/features/authentication/components/login-form';
import { BrandLogo } from '@/components/shared/brand-logo';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { Skeleton } from '@/components/ui/skeleton';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Auth Header */}
      <header className="flex h-16 w-full items-center justify-between border-b border-border/80 px-4 sm:px-8">
        <BrandLogo variant="public" />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors p-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Site
          </Link>
        </div>
      </header>

      {/* Main Login Card Container */}
      <main className="flex flex-1 items-center justify-center p-4 sm:p-8">
        <Suspense
          fallback={
            <div className="w-full max-w-md space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-64 w-full rounded-xl" />
            </div>
          }
        >
          <LoginForm />
        </Suspense>
      </main>

      {/* Auth Footer */}
      <footer className="py-4 border-t border-border/60 text-center text-[11px] text-muted-foreground">
        © {new Date().getFullYear()} USolve Business Solutions. Encrypted session architecture.
      </footer>
    </div>
  );
}
