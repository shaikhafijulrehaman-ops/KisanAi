import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { verifySupabaseUser, checkRateLimit } from '../_shared/auth.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405);

  const auth = await verifySupabaseUser(req);
  if (!auth.authenticated || !auth.userId) {
    return jsonResponse({ error: auth.error || 'Unauthorized' }, 401);
  }
  if (!checkRateLimit(`ai:${auth.userId}`, 30, 60_000)) {
    return jsonResponse({ error: 'AI reasoning rate limit exceeded.' }, 429);
  }

  const geminiKey = Deno.env.get('GEMINI_API_KEY') || '';
  const geminiModel = Deno.env.get('GEMINI_MODEL') || 'gemini-2.5-flash';
  if (!geminiKey) {
    return jsonResponse({ ok: false, error: 'GEMINI_API_KEY not configured on server.' }, 503);
  }

  try {
    const body = await req.json();
    const prompt = String(body?.prompt || '').trim();
    if (!prompt || prompt.length > 8000) {
      return jsonResponse({ ok: false, error: 'Invalid prompt length.' }, 400);
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:generateContent?key=${encodeURIComponent(geminiKey)}`;
    const upstream = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!upstream.ok) {
      return jsonResponse({ ok: false, error: `Gemini upstream error (${upstream.status})` }, upstream.status);
    }

    const data = await upstream.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return jsonResponse({ ok: true, text });
  } catch (err: any) {
    return jsonResponse({ ok: false, error: err?.message || 'AI reasoning gateway failure' }, 500);
  }
});
