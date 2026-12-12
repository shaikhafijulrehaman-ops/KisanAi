import { createClient, SupabaseClient } from '@supabase/supabase-js';

const env =
  (typeof import.meta !== 'undefined' && import.meta.env) ||
  (typeof globalThis !== 'undefined' && (globalThis as any).process?.env) ||
  {};

const supabaseUrl = String(env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = String(env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured = (): boolean => {
  if (!supabaseUrl || !supabaseAnonKey) return false;
  if (supabaseUrl.includes('your-project') || supabaseAnonKey.includes('your-')) return false;
  try {
    const parsed = new URL(supabaseUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

export const getSupabaseConfigStatus = (): {
  configured: boolean;
  url: string;
  reason?: string;
} => {
  if (!supabaseUrl || !supabaseAnonKey) {
    return {
      configured: false,
      url: '',
      reason: 'Supabase Project URL or Publishable/Anon key is not configured in environment.',
    };
  }
  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      url: supabaseUrl,
      reason: 'Supabase configuration contains placeholder or invalid URL.',
    };
  }
  return { configured: true, url: supabaseUrl };
};

export const supabase: SupabaseClient | null = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
