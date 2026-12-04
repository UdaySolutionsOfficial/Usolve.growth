'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  KeyRound,
  Lock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  LogOut,
  UserCheck,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card';
import { BrandLogo } from '@/components/shared/brand-logo';
import { useAuth } from '@/features/authentication/hooks/use-auth';

function SetupAccountContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, isSuperAdmin, isGrowthAssociate, signOut } = useAuth();

  const queryEmail = searchParams.get('email');
  const queryEmployeeId = searchParams.get('employeeId');
  const queryToken = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Target candidate email
  const targetEmail = queryEmail || (user?.email && !isSuperAdmin ? user.email : null);

  const handleSetupPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter.');
      return;
    }

    if (!targetEmail) {
      setErrorMessage('No valid candidate invitation found.');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/auth/setup-candidate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: targetEmail,
          employeeId: queryEmployeeId,
          password,
          token: queryToken,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || 'Failed to activate candidate account.');
      }

      setIsSuccess(true);
    } catch (err: any) {
      console.error('Password setup error:', err);
      setErrorMessage(err.message || 'Failed to configure account password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // 1. Guard against Admin accidental self-overwrite
  if (user && isSuperAdmin) {
    return (
      <Card className="max-w-md w-full border-amber-500/40 shadow-elevated">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 mb-1">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <CardTitle className="text-xl font-bold">Administrator Session Active</CardTitle>
          <CardDescription className="text-xs leading-relaxed">
            You are currently signed in as an administrator (<strong className="text-foreground">{user.email}</strong>).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Alert variant="warning">
            <AlertTitle className="text-xs font-semibold">Security Safeguard</AlertTitle>
            <AlertDescription className="text-xs mt-1">
              Candidate onboarding cannot be completed while logged in as an administrator. Please sign out or open the invitation link in an incognito window.
            </AlertDescription>
          </Alert>
        </CardContent>
        <CardFooter className="flex flex-col gap-2">
          <Button
            variant="destructive"
            className="w-full gap-2"
            onClick={async () => {
              await signOut();
              window.location.reload();
            }}
          >
            <LogOut className="h-4 w-4" />
            Sign Out & Continue Onboarding
          </Button>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => router.push('/admin')}
          >
            Return to Admin Console
          </Button>
        </CardFooter>
      </Card>
    );
  }

  // 2. Guard against missing invitation parameters when not authenticated
  if (!user && !queryEmail) {
    return (
      <Card className="max-w-md w-full border-border/80 shadow-elevated text-center">
        <CardHeader className="space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-muted text-muted-foreground mb-1">
            <KeyRound className="h-6 w-6" />
          </div>
          <CardTitle className="text-xl font-bold">Invitation Link Required</CardTitle>
          <CardDescription className="text-xs leading-relaxed">
            Candidate onboarding requires a verified single-use invitation link sent to your registered email address by the USolve partnerships team.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-muted-foreground leading-relaxed">
            If you have submitted an application, please check your email inbox for your official onboarding invitation.
          </p>
        </CardContent>
        <CardFooter className="flex flex-col gap-2">
          <Button asChild className="w-full">
            <Link href="/">Return to Homepage</Link>
          </Button>
          <Button asChild variant="outline" className="w-full">
            <Link href="/login">Sign In with Existing Account</Link>
          </Button>
        </CardFooter>
      </Card>
    );
  }

  // 3. Success state
  if (isSuccess) {
    return (
      <Card className="max-w-md w-full border-border/80 shadow-elevated text-center animate-in fade-in-50">
        <CardHeader>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-2">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <CardTitle className="text-2xl font-bold">Account Activated!</CardTitle>
          <CardDescription>
            Your Growth Associate credentials have been secured and your date of joining has been registered.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-4 rounded-xl bg-muted/30 border border-border/60 text-xs text-muted-foreground space-y-1">
            <p className="font-semibold text-foreground">Welcome to the USolve Network</p>
            <p>You can now sign in with your email and password to access the Growth Associate Portal.</p>
          </div>
        </CardContent>
        <CardFooter>
          <Button asChild size="lg" className="w-full gap-2">
            <Link href="/login">
              Sign In to Associate Portal
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardFooter>
      </Card>
    );
  }

  // 4. Active onboarding form for valid candidate
  return (
    <Card className="max-w-md w-full border-border/80 shadow-elevated">
      <CardHeader className="text-center space-y-2">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary mb-1">
          <KeyRound className="h-6 w-6" />
        </div>
        <CardTitle className="text-2xl font-bold">Set Up Your Account</CardTitle>
        <CardDescription className="text-xs leading-relaxed">
          Welcome to USolve! Please set your private, secure password to activate your Growth Associate account.
        </CardDescription>

        {targetEmail && (
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <UserCheck className="h-3.5 w-3.5" />
            <span>{targetEmail}</span>
            {queryEmployeeId && <span className="opacity-70">• {queryEmployeeId}</span>}
          </div>
        )}
      </CardHeader>

      <form onSubmit={handleSetupPassword}>
        <CardContent className="space-y-4">
          {errorMessage && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Configuration Failed</AlertTitle>
              <AlertDescription className="text-xs">{errorMessage}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground uppercase tracking-wider" htmlFor="password">
              New Password <span className="text-destructive">*</span>
            </label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="At least 8 characters..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
                className="pr-10"
              />
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground transition-all duration-200 rounded-md hover:bg-muted/60 active:scale-90"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4 animate-in fade-in zoom-in-75 duration-150" />
                ) : (
                  <Eye className="h-4 w-4 animate-in fade-in zoom-in-75 duration-150" />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground uppercase tracking-wider" htmlFor="confirmPassword">
              Confirm Password <span className="text-destructive">*</span>
            </label>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showConfirm ? 'text' : 'password'}
                required
                placeholder="Re-enter password..."
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={isSubmitting}
                className="pr-10"
              />
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground transition-all duration-200 rounded-md hover:bg-muted/60 active:scale-90"
                aria-label={showConfirm ? 'Hide password' : 'Show password'}
              >
                {showConfirm ? (
                  <EyeOff className="h-4 w-4 animate-in fade-in zoom-in-75 duration-150" />
                ) : (
                  <Eye className="h-4 w-4 animate-in fade-in zoom-in-75 duration-150" />
                )}
              </button>
            </div>
          </div>

          <div className="p-3 rounded-xl border border-border/60 bg-muted/20 text-[11px] text-muted-foreground flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
            <span>Encrypted zero-knowledge credential architecture.</span>
          </div>
        </CardContent>

        <CardFooter>
          <Button type="submit" size="lg" className="w-full gap-2" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Activating Account...
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                Set Password & Activate Portal
              </>
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

export default function SetupAccountPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex h-16 w-full items-center justify-between border-b border-border/80 px-4 sm:px-8">
        <BrandLogo variant="public" />
      </header>

      <main className="flex flex-1 items-center justify-center p-4">
        <Suspense
          fallback={
            <div className="flex items-center justify-center p-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          }
        >
          <SetupAccountContent />
        </Suspense>
      </main>
    </div>
  );
}
