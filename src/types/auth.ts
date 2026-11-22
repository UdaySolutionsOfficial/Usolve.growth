import type { User } from '@supabase/supabase-js';
import type { Profile, Role, Permission } from './database';

export interface AuthUser extends User {
  profile?: Profile | null;
  roles: Role[];
  permissions: string[];
}

export interface AuthState {
  user: User | null;
  profile: Profile | null;
  roles: Role[];
  permissions: string[];
  isLoading: boolean;
  isSuperAdmin: boolean;
  isGrowthAssociate: boolean;
  error: string | null;
}

export type RequiredRole = 'super_admin' | 'growth_associate';
