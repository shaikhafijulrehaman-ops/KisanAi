import { createClient } from '@supabase/supabase-js';

const env = (typeof import.meta !== 'undefined' && import.meta.env) || (typeof globalThis !== 'undefined' && (globalThis as any).process?.env) || {};
const supabaseUrl = env.VITE_SUPABASE_URL || 'https://miyiedrhtbbpchrmwjsp.supabase.co';
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1peWllZHJodGJicGNocm13anNwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkyNTE4MjEsImV4cCI6MjEwNDgyNzgyMX0.dyrsnNTFfooZQRutI77xMu_1c3BWOqryAJSHjnS-eu0';

export const isSupabaseConfigured = (): boolean => {
  return Boolean(supabaseUrl && supabaseAnonKey && !supabaseAnonKey.includes('your_anon_key'));
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});
