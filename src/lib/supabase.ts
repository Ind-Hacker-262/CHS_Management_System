import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const supabaseUrl = rawUrl?.replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  !supabaseAnonKey.includes('PASTE_YOUR_')
);

// On Vercel production, route through /api/supabase so client ISP DNS blocks on *.supabase.co don't break fetch()
const clientUrl =
  import.meta.env.PROD && typeof window !== 'undefined'
    ? `${window.location.origin}/api/supabase`
    : supabaseUrl;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(clientUrl!, supabaseAnonKey!)
  : null;

