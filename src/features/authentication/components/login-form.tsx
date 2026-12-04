'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { LogIn, Loader2, AlertCircle, Shield, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/features/authentication/hooks/use-auth';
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
