/**
 * Supabase Client Configuration & Validation
 * Safe for client-side execution in Next.js static export.
 */

export const getSupabaseConfig = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || '';
  // Support both modern publishable key and legacy anon key naming
  const publishableKey = (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    ''
  ).trim();

  const isConfigured = Boolean(
    url &&
    publishableKey &&
    !url.includes('your-project-ref') &&
    url.startsWith('https://')
  );

  return {
    url,
    publishableKey,
    isConfigured,
  };
};

export const isSupabaseConfigured = (): boolean => {
  return getSupabaseConfig().isConfigured;
};
