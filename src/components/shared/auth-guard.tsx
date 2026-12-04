'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { ShieldAlert, AlertTriangle, KeyRound, ArrowRight } from 'lucide-react';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import Link from 'next/link';

interface AuthGuardProps {
  children: React.ReactNode;
  requiredRole?: 'super_admin' | 'growth_associate';
}

export function AuthGuard({ children, requiredRole }: AuthGuardProps) {
  const [hasMounted, setHasMounted] = React.useState(false);
  const {
    user,
    isLoading,
    isSuperAdmin,
    isGrowthAssociate,
    isConfigured,
    accountStatus,
  } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  React.useEffect(() => {
    setHasMounted(true);
  }, []);

  // 1. Authentication Loading State or Pre-Hydration (Clean Skeleton, No Flash)
  if (!hasMounted || isLoading) {
    return (
      <div className="space-y-6 p-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between pb-6 border-b">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-72" />
          </div>
          <Skeleton className="h-9 w-28" />
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  }

  // 2. Only if genuinely unconfigured after mounting
  if (!isConfigured) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-4">
        <Card className="max-w-xl border-amber-500/40 shadow-lg">
          <CardHeader>
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-semibold text-sm">
              <KeyRound className="h-5 w-5" />
              Environment Setup Required
            </div>
            <CardTitle className="text-xl">Supabase Credentials Not Detected</CardTitle>
            <CardDescription>
              The USolve Growth Platform requires your Supabase project URL and publishable key to enable authentication and Row Level Security.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert variant="warning">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Missing .env.local Configuration</AlertTitle>
              <AlertDescription className="text-xs leading-relaxed mt-1">
                Please create a <code className="font-mono font-semibold">.env.local</code> file in your project root with your project credentials:
              </AlertDescription>
            </Alert>
            <div className="rounded-lg bg-muted/80 p-4 font-mono text-xs text-foreground space-y-1 overflow-x-auto">
              <p className="text-muted-foreground"># .env.local</p>
              <p>NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co</p>
              <p>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key</p>
            </div>
            <p className="text-xs text-muted-foreground">
              Refer to <code className="font-mono">docs/setup/environment-variables.md</code> for beginner-friendly step-by-step guidance.
            </p>
          </CardContent>
          <CardFooter>
            <Button
              variant="outline"
              onClick={() => window.location.reload()}
              className="w-full sm:w-auto"
            >
              Check Configuration Again
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  // 3. User is not authenticated
  if (!user) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-4">
        <Card className="max-w-md w-full border-border/80 shadow-elevated">
          <CardHeader className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary mb-2">
              <KeyRound className="h-6 w-6" />
            </div>
            <CardTitle className="text-xl">Authentication Required</CardTitle>
            <CardDescription>
              You must be logged in to access this section of the USolve Growth Platform.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-muted-foreground text-center">
              Please sign in with your corporate USolve credentials.
            </p>
          </CardContent>
          <CardFooter className="flex flex-col gap-2">
            <Button
              className="w-full gap-2"
              onClick={() => {
                const redirectParam = encodeURIComponent(pathname);
                router.push(`/login?redirectTo=${redirectParam}`);
              }}
            >
              Sign In to Continue
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Link
              href="/"
              className="text-xs text-muted-foreground hover:text-foreground text-center transition-colors py-1"
            >
              Return to Public Website
            </Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  // 4. Check account status (e.g. suspended or deactivated)
  if (accountStatus && accountStatus !== 'active') {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-4">
        <Card className="max-w-md w-full border-destructive/40 shadow-elevated">
          <CardHeader className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive mb-2">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <CardTitle className="text-xl">Account Restricted</CardTitle>
            <CardDescription>
              Your account status is currently marked as <strong className="uppercase">{accountStatus}</strong>.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground text-center leading-relaxed">
              Access to this workspace has been suspended. Please contact the USolve operations and compliance team at
              <span className="font-mono text-foreground font-medium block mt-1">support@usolve.in</span>
            </p>
          </CardContent>
          <CardFooter>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => router.push('/')}
            >
              Return to Homepage
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  // 5. Role-aware authorization check
  if (requiredRole === 'super_admin' && !isSuperAdmin) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-4">
        <Card className="max-w-lg w-full border-border/80 shadow-elevated">
          <CardHeader className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 mb-2">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <CardTitle className="text-xl">Access Restricted</CardTitle>
            <CardDescription>
              This workspace requires elevated <span className="font-semibold text-foreground">Super Admin</span> privileges.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-muted-foreground leading-relaxed text-center">
              Your account is authenticated as an authorized user, but does not possess the administrative role assignment required for the USolve central business console.
            </p>
            <div className="rounded-lg bg-muted/60 p-3 text-xs font-mono space-y-1">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Authenticated User:</span>
                <span className="text-foreground font-medium">{user.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Required Role:</span>
                <span className="text-primary font-medium">super_admin</span>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col sm:flex-row gap-2 justify-center">
            {isGrowthAssociate ? (
              <Button
                variant="default"
                className="w-full sm:w-auto"
                onClick={() => router.push('/portal')}
              >
                Go to Associate Portal
              </Button>
            ) : (
              <Button
                variant="outline"
                className="w-full sm:w-auto"
                onClick={() => router.push('/')}
              >
                Return to Homepage
              </Button>
            )}
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (requiredRole === 'growth_associate' && !isGrowthAssociate && !isSuperAdmin) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-4">
        <Card className="max-w-lg w-full border-border/80 shadow-elevated">
          <CardHeader className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 mb-2">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <CardTitle className="text-xl">Growth Associate Role Required</CardTitle>
            <CardDescription>
              This portal is reserved for registered USolve Growth Referral Associates.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground text-center leading-relaxed">
              If you have applied as a Growth Associate, your application may still be under review.
              Contact <span className="font-mono text-foreground">associates@usolve.in</span> for verification status.
            </p>
          </CardContent>
          <CardFooter className="flex justify-center">
            <Button
              variant="outline"
              onClick={() => router.push('/')}
            >
              Return to Homepage
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  // All guards passed
  return <>{children}</>;
}
