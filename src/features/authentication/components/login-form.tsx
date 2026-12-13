'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  LogIn,
  Loader2,
  AlertCircle,
  Shield,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { ROLES, ROLE_HOME_ROUTES } from '@/lib/constants/roles';

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Forgot password OTP flow state
  const [resetStep, setResetStep] = useState<'none' | 'email' | 'otp' | 'new_password' | 'success'>('none');
  const [resetEmail, setResetEmail] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetInfo, setResetInfo] = useState<string | null>(null);
  const [isResetLoading, setIsResetLoading] = useState(false);

  const { signIn, roles, isConfigured } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirectTo');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim() || !password) {
      setErrorMessage('Please enter both your corporate email and password.');
      return;
    }

    setIsSubmitting(true);

    try {
      const { error, roles: freshRoles } = await signIn(email, password);
      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          setErrorMessage('Invalid email or password. Please verify your credentials.');
        } else {
          setErrorMessage(error.message);
        }
        setIsSubmitting(false);
        return;
      }

      // If redirect target specified in URL
      if (redirectTo) {
        router.push(redirectTo);
        return;
      }

      // Default role-aware route navigation with freshly fetched roles
      const userRoles = freshRoles && freshRoles.length > 0 ? freshRoles : roles;
      const hasSuperAdmin = userRoles.some((r) => r.slug === ROLES.SUPER_ADMIN);
      if (hasSuperAdmin) {
        router.push(ROLE_HOME_ROUTES[ROLES.SUPER_ADMIN]);
      } else {
        router.push(ROLE_HOME_ROUTES[ROLES.GROWTH_ASSOCIATE]);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An unexpected error occurred during sign-in.');
      setIsSubmitting(false);
    }
  };

  const openForgotPassword = () => {
    setResetEmail(email.trim());
    setResetOtp('');
    setNewPassword('');
    setConfirmNewPassword('');
    setResetError(null);
    setResetInfo(null);
    setResetStep('email');
  };

  const handleSendResetOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    setResetInfo(null);

    const normalized = resetEmail.trim().toLowerCase();
    if (!normalized) {
      setResetError('Please enter your registered email address.');
      return;
    }

    setIsResetLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalized }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to send verification code.');
      }
      setResetInfo('A verification code (OTP) has been sent to your email.');
      setResetStep('otp');
    } catch (err: any) {
      setResetError(err.message || 'Unable to send verification code.');
    } finally {
      setIsResetLoading(false);
    }
  };

  const handleVerifyResetOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    setResetInfo(null);

    const cleanOtp = resetOtp.replace(/\D/g, '').trim();
    if (cleanOtp.length < 6 || cleanOtp.length > 8) {
      setResetError('Please enter the numeric verification code sent to your email.');
      return;
    }

    setIsResetLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) throw new Error('Authentication client unavailable.');

      const { error } = await supabase.auth.verifyOtp({
        email: resetEmail.trim().toLowerCase(),
        token: cleanOtp,
        type: 'recovery',
      });

      if (error) {
        throw new Error(error.message || 'Invalid or expired verification code.');
      }

      setResetStep('new_password');
    } catch (err: any) {
      setResetError(err.message || 'Verification failed. Please check the code and try again.');
    } finally {
      setIsResetLoading(false);
    }
  };

  const handleUpdateResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);

    if (newPassword.length < 8) {
      setResetError('Password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setResetError('Passwords do not match. Please re-enter.');
      return;
    }

    setIsResetLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) throw new Error('Authentication client unavailable.');

      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        throw new Error(error.message || 'Failed to update password.');
      }

      // Sign out the temporary recovery session so user signs in cleanly with new password
      await supabase.auth.signOut();
      setEmail(resetEmail.trim().toLowerCase());
      setPassword('');
      setResetStep('success');
    } catch (err: any) {
      setResetError(err.message || 'Unable to reset password.');
    } finally {
      setIsResetLoading(false);
    }
  };

  if (resetStep !== 'none') {
    return (
      <Card className="w-full max-w-md border-border/80 shadow-elevated">
        <CardHeader className="space-y-1.5 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary mb-1">
            {resetStep === 'success' ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            ) : (
              <KeyRound className="h-5 w-5" />
            )}
          </div>
          <CardTitle className="text-xl font-bold tracking-tight">
            {resetStep === 'email' && 'Forgot Password'}
            {resetStep === 'otp' && 'Enter Verification Code'}
            {resetStep === 'new_password' && 'Set New Password'}
            {resetStep === 'success' && 'Password Updated'}
          </CardTitle>
          <CardDescription className="text-xs">
            {resetStep === 'email' && 'Enter your registered email ID to receive a verification OTP'}
            {resetStep === 'otp' && `Enter the numeric verification code sent to ${resetEmail}`}
            {resetStep === 'new_password' && 'Create a strong new password (minimum 8 characters)'}
            {resetStep === 'success' && 'Your password has been reset securely. You can now sign in.'}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {resetError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Action Required</AlertTitle>
              <AlertDescription className="text-xs">{resetError}</AlertDescription>
            </Alert>
          )}

          {resetInfo && (
            <Alert>
              <Mail className="h-4 w-4 text-primary" />
              <AlertTitle>Code Sent</AlertTitle>
              <AlertDescription className="text-xs">{resetInfo}</AlertDescription>
            </Alert>
          )}

          {resetStep === 'email' && (
            <form onSubmit={handleSendResetOtp} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-foreground uppercase tracking-wider" htmlFor="reset-email">
                  Registered Email
                </label>
                <Input
                  id="reset-email"
                  type="email"
                  placeholder="name@example.com"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  disabled={isResetLoading}
                  className="text-sm"
                />
              </div>
              <Button type="submit" className="w-full gap-2" disabled={isResetLoading}>
                {isResetLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                Send Verification Code
              </Button>
            </form>
          )}

          {resetStep === 'otp' && (
            <form onSubmit={handleVerifyResetOtp} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-foreground uppercase tracking-wider" htmlFor="reset-otp">
                  Verification Code (OTP)
                </label>
                <Input
                  id="reset-otp"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="one-time-code"
                  maxLength={8}
                  placeholder="Enter OTP code"
                  required
                  value={resetOtp}
                  onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, '').slice(0, 8))}
                  disabled={isResetLoading}
                  className="text-center font-mono text-lg tracking-[0.3em]"
                />
              </div>
              <Button type="submit" className="w-full gap-2" disabled={isResetLoading}>
                {isResetLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Shield className="h-4 w-4" />}
                Verify Code & Continue
              </Button>
              <button
                type="button"
                onClick={handleSendResetOtp}
                disabled={isResetLoading}
                className="w-full text-center text-xs text-primary hover:underline font-medium"
              >
                Didn&apos;t receive the code? Resend OTP
              </button>
            </form>
          )}

          {resetStep === 'new_password' && (
            <form onSubmit={handleUpdateResetPassword} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-foreground uppercase tracking-wider" htmlFor="new-password">
                  New Password
                </label>
                <div className="relative">
                  <Input
                    id="new-password"
                    type={showNewPassword ? 'text' : 'password'}
                    placeholder="Minimum 8 characters"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    disabled={isResetLoading}
                    className="text-sm pr-10"
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground rounded-md"
                    aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                  >
                    {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-foreground uppercase tracking-wider" htmlFor="confirm-new-password">
                  Confirm New Password
                </label>
                <Input
                  id="confirm-new-password"
                  type="password"
                  placeholder="Re-enter password"
                  required
                  minLength={8}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  disabled={isResetLoading}
                  className="text-sm"
                />
              </div>
              <Button type="submit" className="w-full gap-2" disabled={isResetLoading}>
                {isResetLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                Reset Password
              </Button>
            </form>
          )}

          {resetStep === 'success' && (
            <Button
              type="button"
              onClick={() => setResetStep('none')}
              className="w-full gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <LogIn className="h-4 w-4" />
              Back to Sign In
            </Button>
          )}
        </CardContent>

        {resetStep !== 'success' && (
          <CardFooter className="pt-0 justify-center">
            <button
              type="button"
              onClick={() => setResetStep('none')}
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Sign In
            </button>
          </CardFooter>
        )}
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md border-border/80 shadow-elevated">
      <CardHeader className="space-y-1.5 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary mb-1">
          <Shield className="h-5 w-5" />
        </div>
        <CardTitle className="text-2xl font-bold tracking-tight">Corporate Access</CardTitle>
        <CardDescription className="text-xs">
          Sign in to the USolve Growth Platform (Admin & Associate Workspaces)
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          {!isConfigured && (
            <Alert variant="warning">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Configuration Required</AlertTitle>
              <AlertDescription className="text-xs">
                Supabase credentials not yet configured in <code className="font-mono">.env.local</code>.
              </AlertDescription>
            </Alert>
          )}

          {errorMessage && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Authentication Failed</AlertTitle>
              <AlertDescription className="text-xs">{errorMessage}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <label className="text-xs font-semibold text-foreground uppercase tracking-wider" htmlFor="email">
              Work Email
            </label>
            <Input
              id="email"
              type="email"
              placeholder="name@usolve.in"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isSubmitting}
              className="text-sm"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-foreground uppercase tracking-wider" htmlFor="password">
                Password
              </label>
              <button
                type="button"
                onClick={openForgotPassword}
                className="text-xs font-medium text-primary hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••••••"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
                className="text-sm pr-10"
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
        </CardContent>

        <CardFooter className="flex flex-col gap-3">
          <Button type="submit" className="w-full gap-2" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Authenticating...
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" />
                Sign In
              </>
            )}
          </Button>

          <p className="text-center text-[11px] text-muted-foreground leading-relaxed">
            New Growth Associates are provisioned by administrative invitation during recruitment.
            Public self-registration is disabled for platform security.
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
