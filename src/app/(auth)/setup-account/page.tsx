'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { KeyRound, Lock, CheckCircle2, AlertCircle, Loader2, ArrowRight, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { BrandLogo } from '@/components/shared/brand-logo';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAuth } from '@/features/authentication/hooks/use-auth';

export default function SetupAccountPage() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { user, refreshProfile } = useAuth();
  const router = useRouter();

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

    setIsSubmitting(true);

    try {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        // 1. Update auth password in Supabase Auth
        const { data, error } = await supabase.auth.updateUser({
          password,
        });

        if (error) throw new Error(error.message);

        // 2. Activate associate account in team_members and profiles
        if (data.user?.email) {
          const now = new Date().toISOString();

          await supabase
            .from('team_members')
            .update({
              account_status: 'active',
              date_of_joining: now,
              user_id: data.user.id,
            })
            .eq('email', data.user.email.toLowerCase());

          await supabase
            .from('profiles')
            .update({
              account_status: 'active',
            })
            .eq('id', data.user.id);

          await refreshProfile();
        }
      }

      setIsSuccess(true);
    } catch (err: any) {
      console.error('Password setup error:', err);
      setErrorMessage(err.message || 'Failed to configure account password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <header className="flex h-16 w-full items-center justify-between border-b border-border/80 px-4 sm:px-8">
          <BrandLogo variant="public" />
        </header>

        <main className="flex flex-1 items-center justify-center p-4">
          <Card className="max-w-md w-full border-border/80 shadow-elevated text-center">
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
                <p>You can now access your private dashboard, explore service pitch decks, and forward client referrals.</p>
              </div>
            </CardContent>
            <CardFooter>
              <Button asChild size="lg" className="w-full gap-2">
                <Link href="/portal">
                  Enter Growth Associate Portal
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex h-16 w-full items-center justify-between border-b border-border/80 px-4 sm:px-8">
        <BrandLogo variant="public" />
      </header>

      <main className="flex flex-1 items-center justify-center p-4">
        <Card className="max-w-md w-full border-border/80 shadow-elevated">
          <CardHeader className="text-center space-y-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary mb-1">
              <KeyRound className="h-6 w-6" />
            </div>
            <CardTitle className="text-2xl font-bold">Complete Account Setup</CardTitle>
            <CardDescription className="text-xs leading-relaxed">
              Welcome to USolve! Please set your private, secure password to activate your Growth Associate account.
            </CardDescription>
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
                <Input
                  id="password"
                  type="password"
                  required
                  placeholder="At least 8 characters..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground uppercase tracking-wider" htmlFor="confirmPassword">
                  Confirm Password <span className="text-destructive">*</span>
                </label>
                <Input
                  id="confirmPassword"
                  type="password"
                  required
                  placeholder="Re-enter password..."
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div className="p-3 rounded-xl border border-border/60 bg-muted/20 text-[11px] text-muted-foreground flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>Zero-knowledge client authentication backed by PostgreSQL RLS.</span>
              </div>
            </CardContent>

            <CardFooter>
              <Button type="submit" size="lg" className="w-full gap-2" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Securing Account...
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
      </main>
    </div>
  );
}
