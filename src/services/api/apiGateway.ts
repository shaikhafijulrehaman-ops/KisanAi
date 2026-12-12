import { supabase, isSupabaseConfigured } from '../supabase/supabaseClient';

export interface GatewayCallOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
}

/**
 * Unified secure API gateway.
 * - Routes via authenticated Supabase Edge Functions when Supabase is connected and user has a session.
 * - Routes via local server-side Node API middleware (/api/*) in local Vite runtime (zero secrets in browser).
 */
export async function invokeSecureApi<T = any>(
  edgeFunctionName: string,
  localPath: string,
  payload: Record<string, any> | FormData,
  options: GatewayCallOptions = {}
): Promise<{ ok: boolean; status: number; data?: T; error?: string; errorCode?: string }> {
  const timeoutMs = options.timeoutMs ?? 20_000;

  // 1. Prefer Supabase Edge Function when Supabase is configured & user is signed in
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData?.session?.access_token) {
        const { data, error } = await supabase.functions.invoke(edgeFunctionName, {
          body: payload,
        });
        if (!error && data) {
          if ((data as any)?.ok === false) {
            return {
              ok: false,
              status: (data as any)?.status || 400,
              errorCode: (data as any)?.errorCode || 'EDGE_FN_ERROR',
              error: (data as any)?.error || 'Edge Function returned an error.',
            };
          }
          return { ok: true, status: 200, data: data as T };
        }
        // Only fall through to local /api/* dev middleware if Edge Function is not deployed yet (404 / FunctionsFetchError)
        const errMsg = String(error?.message || '');
        const isNotDeployed = errMsg.includes('404') || errMsg.includes('Failed to send a request');
        if (!isNotDeployed && error) {
          return {
            ok: false,
            status: 500,
            errorCode: 'EDGE_FN_ERROR',
            error: errMsg,
          };
        }
      }
    } catch {
      // Fall through to local server proxy if Edge Function not deployed yet
    }
  }

  // 2. Call server-side /api/* proxy (Node process — never browser secrets)
  if (typeof window === 'undefined') {
    return {
      ok: false,
      status: 503,
      errorCode: 'NO_BROWSER_GATEWAY',
      error: 'API gateway requires browser fetch or direct server helper.',
    };
  }

  const ctrl = new AbortController();
  const abortHandler = () => ctrl.abort();
  options.signal?.addEventListener('abort', abortHandler);
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);

  try {
    const body = payload instanceof FormData ? payload : JSON.stringify(payload);
    const headers: Record<string, string> =
      payload instanceof FormData ? {} : { 'Content-Type': 'application/json' };

    const res = await fetch(localPath, {
      method: 'POST',
      headers,
      body,
      signal: ctrl.signal,
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok || json?.ok === false) {
      return {
        ok: false,
        status: res.status,
        errorCode: json?.errorCode || 'API_ERROR',
        error: json?.error || `Server error (${res.status})`,
      };
    }
    return { ok: true, status: res.status, data: json as T };
  } catch (err: any) {
    const aborted = err?.name === 'AbortError';
    return {
      ok: false,
      status: aborted ? 499 : 503,
      errorCode: aborted ? 'ABORTED_OR_TIMEOUT' : 'NETWORK_ERROR',
      error: aborted ? 'Request cancelled or timed out.' : (err?.message || 'Network error'),
    };
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener('abort', abortHandler);
  }
}
