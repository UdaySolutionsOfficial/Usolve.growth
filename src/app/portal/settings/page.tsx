'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Sliders,
  Lock,
  KeyRound,
  Shield,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Clock,
  Moon,
  Sun,
  Laptop,
  Eye,
  EyeOff,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { useTheme } from '@/features/themes/theme-provider';

export default function AccountSettingsPage() {
  const { user, profile, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const router = useRouter();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);

    if (newPassword.length < 8) {
      setPwdMsg({ text: 'Password must be at least 8 characters long.', type: 'error' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPwdMsg({ text: 'Passwords do not match. Please verify.', type: 'error' });
      return;
    }

    setIsChangingPassword(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) throw new Error('Database client unavailable.');

      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;

      setPwdMsg({ text: 'Password updated successfully. Use it on your next login.', type: 'success' });
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setPwdMsg({ text: err.message || 'Failed to update password.', type: 'error' });
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Account & Security Settings"
        description="Manage your login credentials, theme preferences, and active authentication session."
        breadcrumbs={[
          { label: 'Portal', href: '/portal' },
          { label: 'Account Settings' },
        ]}
      />

      <div className="grid gap-6 md:grid-cols-2">
        {/* Password Management */}
        <Card className="border-border/80">
          <CardHeader className="pb-3 border-b border-border/50">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-primary" />
              <CardTitle className="text-sm font-bold text-foreground">
                Change Password
              </CardTitle>
            </div>
            <CardDescription className="text-xs">
              Update your account password with a secure minimum of 8 characters.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            {pwdMsg && (
              <div
                className={`mb-4 rounded-lg p-2.5 text-xs flex items-center gap-2 ${
                  pwdMsg.type === 'success'
                    ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                    : 'bg-destructive/10 border border-destructive/20 text-destructive'
                }`}
              >
                {pwdMsg.type === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{pwdMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-3.5 text-xs">
              <div>
                <label className="font-semibold text-foreground">New Password *</label>
                <div className="relative mt-1">
                  <Input
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="text-xs pr-10"
                    required
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground transition-all duration-200 rounded-md hover:bg-muted/60 active:scale-90"
                    aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                  >
                    {showNewPassword ? (
                      <EyeOff className="h-4 w-4 animate-in fade-in zoom-in-75 duration-150" />
                    ) : (
                      <Eye className="h-4 w-4 animate-in fade-in zoom-in-75 duration-150" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="font-semibold text-foreground">Confirm New Password *</label>
                <div className="relative mt-1">
                  <Input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="text-xs pr-10"
                    required
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground transition-all duration-200 rounded-md hover:bg-muted/60 active:scale-90"
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4 animate-in fade-in zoom-in-75 duration-150" />
                    ) : (
                      <Eye className="h-4 w-4 animate-in fade-in zoom-in-75 duration-150" />
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <Button type="submit" disabled={isChangingPassword} size="sm" className="w-full text-xs">
                  {isChangingPassword ? 'Updating Password...' : 'Update Password'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Workspace Theme & Active Session */}
        <div className="space-y-6">
          <Card className="border-border/80">
            <CardHeader className="pb-3 border-b border-border/50">
              <div className="flex items-center gap-2">
                <Sun className="h-4 w-4 text-primary" />
                <CardTitle className="text-sm font-bold text-foreground">
                  Workspace Appearance
                </CardTitle>
              </div>
              <CardDescription className="text-xs">
                Select your preferred color theme for the portal workspace.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-semibold transition-all ${
                    theme === 'light'
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border text-muted-foreground hover:bg-muted'
                  }`}
                >
                  <Sun className="h-4 w-4" />
                  <span>Light</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-semibold transition-all ${
                    theme === 'dark'
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border text-muted-foreground hover:bg-muted'
                  }`}
                >
                  <Moon className="h-4 w-4" />
                  <span>Dark</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('system')}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-semibold transition-all ${
                    theme === 'system'
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border text-muted-foreground hover:bg-muted'
                  }`}
                >
                  <Laptop className="h-4 w-4" />
                  <span>System</span>
                </button>
              </div>
            </CardContent>
          </Card>

          {/* Active Session & Logout */}
          <Card className="border-border/80">
            <CardHeader className="pb-3 border-b border-border/50">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                <CardTitle className="text-sm font-bold text-foreground">
                  Active Session
                </CardTitle>
              </div>
              <CardDescription className="text-xs">
                Authentication session details managed by Supabase Auth.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Account Email:</span>
                <span className="font-mono text-foreground font-semibold">{user?.email}</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Account Status:</span>
                <Badge variant="success" className="text-[10px] capitalize">
                  {profile?.account_status || 'Active'}
                </Badge>
              </div>

              <div className="pt-3 border-t border-border/60">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleSignOut}
                  className="w-full gap-2 text-xs"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out from Workspace
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
