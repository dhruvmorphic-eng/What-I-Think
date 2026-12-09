// Cloudflare Worker: serves the static Astro build (dist/) and the signup endpoint.
// Secrets (wrangler secret put): RESEND_API_KEY, NOTIFY_EMAIL. Vars live in wrangler.jsonc.
import { subscribe } from '../api/_subscribe-core.js';

export default {
  async fetch(req, env) {
    const { pathname } = new URL(req.url);
    if (pathname === '/api/subscribe' || pathname === '/api/subscribe/') {
      if (req.method !== 'POST') return new Response('method not allowed', { status: 405, headers: { Allow: 'POST' } });
      return subscribe(req, env);
    }
    return env.ASSETS.fetch(req);
  },
};
