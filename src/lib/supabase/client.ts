import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';
import { getSupabaseConfig } from './config';

let browserClient: SupabaseClient<Database> | null = null;

/**
 * Returns the singleton Supabase client for browser environments.
 * Returns null if environment variables are not yet configured.
 */
export function getSupabaseBrowserClient(): SupabaseClient<Database> | null {
  if (typeof window === 'undefined') {
    return null;
  }

  if (browserClient) {
    return browserClient;
  }

  const { url, publishableKey, isConfigured } = getSupabaseConfig();

  if (!isConfigured) {
    return null;
  }

  browserClient = createClient<Database>(url, publishableKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storageKey: 'usolve_auth_session',
    },
  });

  return browserClient;
}
