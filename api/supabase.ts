import type { IncomingMessage, ServerResponse } from 'http';

/** Proxies browser Supabase requests through Vercel (/api/supabase) to bypass client ISP DNS blocks on *.supabase.co. */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method?.toUpperCase() === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const rawUrl = process.env.VITE_SUPABASE_URL?.trim();
  if (!rawUrl) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ message: 'VITE_SUPABASE_URL is not configured on Vercel.' }));
    return;
  }

  const baseUrl = rawUrl.replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');
  const parsed = new URL(req.url || '/', 'http://localhost');
  const forwardedPath = parsed.searchParams.get('__path') || parsed.pathname.replace(/^\/api\/supabase/, '') || '/';
  parsed.searchParams.delete('__path');
  const query = parsed.searchParams.toString();
  const targetUrl = `${baseUrl}${forwardedPath}${query ? `?${query}` : ''}`;

  const forwardHeaders: Record<string, string> = {};
  for (const key of ['apikey', 'authorization', 'content-type', 'prefer', 'accept', 'range']) {
    const val = req.headers[key];
    if (typeof val === 'string') {
      forwardHeaders[key] = val;
    }
  }

  let body: string | undefined;
  if (req.method && !['GET', 'HEAD', 'OPTIONS'].includes(req.method.toUpperCase())) {
    const chunks: Buffer[] = [];
    for await (const chunk of req) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    body = Buffer.concat(chunks).toString('utf8');
  }

  try {
    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers: forwardHeaders,
      body,
    });

    res.statusCode = upstream.status;
    const contentType = upstream.headers.get('content-type');
    if (contentType) res.setHeader('Content-Type', contentType);
    const contentRange = upstream.headers.get('content-range');
    if (contentRange) res.setHeader('Content-Range', contentRange);

    const text = await upstream.text();
    res.end(text);
  } catch (err) {
    const causeMsg = err instanceof Error && err.cause instanceof Error ? ` (${err.cause.message})` : '';
    const msg = err instanceof Error ? `${err.message}${causeMsg}` : 'Upstream Supabase fetch failed.';
    res.statusCode = 502;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ message: `Proxy error for ${baseUrl}: ${msg}` }));
  }
}
