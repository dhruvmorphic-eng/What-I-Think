// Tiny API next to the static site. Static files are served straight from
// ./dist; only paths with no matching file reach this code.
//   GET  /api/views  -> { views }  current total
//   POST /api/views  -> { views }  counts one page view (skipped for bots)
// The total started at 1,140: Cloudflare's 30-day pageview count on Dec 13, 2026.
const BOT = /bot|crawl|spider|slurp|scrap|headless|lighthouse|pagespeed|preview|facebookexternalhit|whatsapp|telegram|discord|slack|linkedin|embedly|iframely|feed|curl|wget|python|httpclient|okhttp|go-http/i;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' },
  });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/views') return new Response('Not found', { status: 404 });

    if (request.method === 'GET') {
      const row = await env.VIEWS.prepare("SELECT n FROM counter WHERE id = 'site'").first();
      return json({ views: row?.n ?? 0 });
    }
    if (request.method === 'POST') {
      // only count page loads from this site, by browsers
      const origin = request.headers.get('origin') ?? '';
      const ua = request.headers.get('user-agent') ?? '';
      if (origin && new URL(origin).hostname !== url.hostname) return json({ error: 'forbidden' }, 403);
      if (!ua || BOT.test(ua)) {
        const row = await env.VIEWS.prepare("SELECT n FROM counter WHERE id = 'site'").first();
        return json({ views: row?.n ?? 0 });
      }
      const row = await env.VIEWS.prepare("UPDATE counter SET n = n + 1 WHERE id = 'site' RETURNING n").first();
      return json({ views: row?.n ?? 0 });
    }
    return json({ error: 'method not allowed' }, 405);
  },
};
