import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

export interface AuthCheckResult {
  authenticated: boolean;
  userId?: string;
  error?: string;
}

const rateBucket = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(key: string, maxRequests = 30, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = rateBucket.get(key);
  if (!entry || now > entry.resetAt) {
    rateBucket.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count += 1;
  return true;
}

export async function verifySupabaseUser(req: Request): Promise<AuthCheckResult> {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { authenticated: false, error: 'Missing Authorization bearer token.' };
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const supabaseAnon = Deno.env.get('SUPABASE_ANON_KEY') || '';
  if (!supabaseUrl || !supabaseAnon) {
    return { authenticated: false, error: 'Supabase runtime environment not configured.' };
  }

  const client = createClient(supabaseUrl, supabaseAnon, {
    global: { headers: { Authorization: authHeader } },
  });

  const { data, error } = await client.auth.getUser();
  if (error || !data?.user) {
    return { authenticated: false, error: 'Invalid or expired authentication session.' };
  }
  return { authenticated: true, userId: data.user.id };
}
