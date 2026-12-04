'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { User } from '@supabase/supabase-js';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import type { Profile, Role } from '@/types/database';
import { ROLES } from '@/lib/constants/roles';

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  roles: Role[];
  isLoading: boolean;
  isSuperAdmin: boolean;
  isGrowthAssociate: boolean;
  isConfigured: boolean;
  accountStatus: string | null;
  signIn: (email: string, password: string) => Promise<{ error: Error | null; user?: User; roles?: Role[] }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isConfigured, setIsConfigured] = useState<boolean>(() => isSupabaseConfigured());

  const fetchUserData = useCallback(async (currentUser: User) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return { profile: null, roles: [] };

    try {
      // 1. Fetch user profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', currentUser.id)
        .maybeSingle();

      let currentProfile: Profile | null = null;
      if (!profileError && profileData) {
        currentProfile = profileData as Profile;
        setProfile(currentProfile);
      }

      // 2. Fetch assigned roles
      const { data: userRolesData, error: rolesError } = await supabase
        .from('user_roles')
        .select('role_id, roles (*)')
        .eq('user_id', currentUser.id);

      let mappedRoles: Role[] = [];
      if (!rolesError && userRolesData) {
        mappedRoles = userRolesData
          .map((ur: any) => ur.roles)
          .filter(Boolean) as Role[];
        setRoles(mappedRoles);
      }

      return { profile: currentProfile, roles: mappedRoles };
    } catch (err) {
      console.error('Failed to load user credentials/profile:', err);
      return { profile: null, roles: [] };
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user) {
      await fetchUserData(user);
    }
  }, [user, fetchUserData]);

  useEffect(() => {
    const configured = isSupabaseConfigured();
    setIsConfigured(configured);

    if (!configured) {
      setIsLoading(false);
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setIsLoading(false);
      return;
    }

    // 1. Restore current active session
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error) {
        console.error('Session retrieval error:', error);
      }
      if (session?.user) {
        setUser(session.user);
        fetchUserData(session.user).finally(() => {
          setIsLoading(false);
        });
      } else {
        setIsLoading(false);
      }
    });

    // 2. Subscribe to auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        setUser(session.user);
        await fetchUserData(session.user);
      } else {
        setUser(null);
        setProfile(null);
        setRoles([]);
      }
      setIsLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [fetchUserData]);

  const signIn = async (
    email: string,
    password: string
  ): Promise<{ error: Error | null; user?: User; roles?: Role[] }> => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return {
        error: new Error(
          'Supabase credentials are not configured. Please add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to your .env.local file.'
        ),
      };
    }

    setIsLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setIsLoading(false);
      return { error };
    }

    let loadedRoles: Role[] = [];
    if (data.user) {
      setUser(data.user);
      const res = await fetchUserData(data.user);
      loadedRoles = res.roles;
    }

    setIsLoading(false);
    return { error: null, user: data.user, roles: loadedRoles };
  };

  const signOut = async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setProfile(null);
    setRoles([]);
  };

  const isSuperAdmin = roles.some((r) => r.slug === ROLES.SUPER_ADMIN && r.is_active);
  const isGrowthAssociate = roles.some((r) => r.slug === ROLES.GROWTH_ASSOCIATE && r.is_active);
  const accountStatus = profile?.account_status || null;

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        roles,
        isLoading,
        isSuperAdmin,
        isGrowthAssociate,
        isConfigured,
        accountStatus,
        signIn,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
