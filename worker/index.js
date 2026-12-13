// Tiny API next to the static site. Static files are served straight from
// ./dist; only paths with no matching file reach this code.
//   GET  /api/views  -> { views30, views }  last-30-days and all-time totals
//   POST /api/views  -> same, after counting one page view (skipped for bots)
// Both started at 1,140: Cloudflare's 30-day pageview count on Dec 13, 2026
// (stored as one day, Dec 10, so it ages out of the 30-day number in January).
const BOT = /bot|crawl|spider|slurp|scrap|headless|lighthouse|pagespeed|preview|facebookexternalhit|whatsapp|telegram|discord|slack|linkedin|embedly|iframely|feed|curl|wget|python|httpclient|okhttp|go-http/i;

const read = async (db) => {
  const since = new Date(Date.now() - 29 * 864e5).toISOString().slice(0, 10);
  const [total, last30] = await db.batch([
    db.prepare("SELECT n FROM counter WHERE id = 'site'"),
    db.prepare('SELECT COALESCE(SUM(n), 0) AS n FROM daily WHERE day >= ?').bind(since),
  ]);
  return { views30: last30.results[0]?.n ?? 0, views: total.results[0]?.n ?? 0 };
};

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'access-control-allow-origin': '*', 'x-robots-tag': 'noindex' },
  });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/views') return new Response('Not found', { status: 404 });

    if (request.method === 'GET') return json(await read(env.VIEWS));
    if (request.method === 'POST') {
      // only count page loads from this site, by browsers
      const origin = request.headers.get('origin') ?? '';
      const ua = request.headers.get('user-agent') ?? '';
      if (origin && new URL(origin).hostname !== url.hostname) return json({ error: 'forbidden' }, 403);
      if (ua && !BOT.test(ua)) {
        const day = new Date().toISOString().slice(0, 10);
        await env.VIEWS.batch([
          env.VIEWS.prepare("UPDATE counter SET n = n + 1 WHERE id = 'site'"),
          env.VIEWS.prepare('INSERT INTO daily (day, n) VALUES (?, 1) ON CONFLICT(day) DO UPDATE SET n = n + 1').bind(day),
        ]);
      }
      return json(await read(env.VIEWS));
    }
    return json({ error: 'method not allowed' }, 405);
  },
};
