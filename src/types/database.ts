export type AccountStatus = 'active' | 'suspended' | 'deactivated' | 'pending_verification';
export type PreferredTheme = 'light' | 'dark' | 'system';

export interface Profile {
  id: string; // references auth.users(id)
  full_name: string;
  display_name: string | null;
  avatar_url: string | null;
  account_status: AccountStatus;
  preferred_theme: PreferredTheme;
  created_at: string;
  updated_at: string;
}

export interface Role {
  id: string;
  name: string;
  slug: 'super_admin' | 'growth_associate' | string;
  description: string | null;
  is_system: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Permission {
  id: string;
  permission_key: string;
  name: string;
  description: string | null;
  created_at: string;
}

export interface RolePermission {
  id: string;
  role_id: string;
  permission_id: string;
  created_at: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  role_id: string;
  assigned_at: string;
  assigned_by: string | null;
  role?: Role;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & { id: string; full_name: string };
        Update: Partial<Profile>;
      };
      roles: {
        Row: Role;
        Insert: Partial<Role> & { name: string; slug: string };
        Update: Partial<Role>;
      };
      permissions: {
        Row: Permission;
        Insert: Partial<Permission> & { permission_key: string; name: string };
        Update: Partial<Permission>;
      };
      role_permissions: {
        Row: RolePermission;
        Insert: { role_id: string; permission_id: string };
        Update: Partial<RolePermission>;
      };
      user_roles: {
        Row: UserRole;
        Insert: { user_id: string; role_id: string; assigned_by?: string | null };
        Update: Partial<UserRole>;
      };
    };
    Functions: {
      is_super_admin: {
        Args: { lookup_user_id: string };
        Returns: boolean;
      };
      has_role: {
        Args: { lookup_user_id: string; role_slug: string };
        Returns: boolean;
      };
      has_permission: {
        Args: { lookup_user_id: string; perm_key: string };
        Returns: boolean;
      };
      get_user_roles: {
        Args: { lookup_user_id: string };
        Returns: Array<{
          role_id: string;
          role_name: string;
          role_slug: string;
        }>;
      };
    };
  };
}
