// Shared signup logic used by both hosts: Vercel (api/subscribe.js) and the
// Cloudflare Worker (worker/index.js). Underscore prefix keeps it off Vercel's routes.
// env: RESEND_API_KEY, RESEND_SEGMENT_ID, RESEND_FROM, NOTIFY_EMAIL

import { latestPosts, welcomeEmail } from './_welcome.js';


const SITE = 'https://whatithink.blog';
const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;

const resend = (env, path, body) =>
  fetch(`https://api.resend.com${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

const wantsHtml = (req) => !(req.headers.get('accept') || '').includes('application/json');
const reply = (req, status, message) =>
  wantsHtml(req)
    ? Response.redirect(`${SITE}/?subscribed=${status < 300 ? '1' : '0'}#subscribe`, 303)
    : Response.json({ ok: status < 300, message }, { status });

export async function subscribe(req, env = {}) {
  const { RESEND_API_KEY, RESEND_SEGMENT_ID, RESEND_FROM, NOTIFY_EMAIL } = env;
  if (!RESEND_API_KEY || !RESEND_SEGMENT_ID || !RESEND_FROM) return reply(req, 503, 'subscriptions are not open yet.');

  let data = {};
  const type = req.headers.get('content-type') || '';
  try {
    data = type.includes('application/json') ? await req.json() : Object.fromEntries(await req.formData());
  } catch {
    return reply(req, 400, 'bad request.');
  }

  // honeypot: real people never fill the hidden "website" field
  if (data.website) return reply(req, 200, "you're in.");

  const email = String(data.email || '').trim().toLowerCase();
  if (email.length > 320 || !EMAIL_RE.test(email)) return reply(req, 400, 'that email looks off.');

  // already subscribed? skip the welcome + alert emails
  const existing = await fetch(`https://api.resend.com/contacts/${encodeURIComponent(email)}`, {
    headers: { Authorization: `Bearer ${RESEND_API_KEY}` },
  }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  if (existing && !existing.unsubscribed) return reply(req, 200, "you're already on the list.");

  const add = await resend(env, '/contacts', { email, unsubscribed: false, segments: [{ id: RESEND_SEGMENT_ID }] });
  if (!add.ok) {
    const err = await add.text();
    if (!/already exists|already been/i.test(err)) {
      console.error('resend contact error', add.status, err);
      return reply(req, 502, 'could not subscribe right now. try again in a bit.');
    }
    return reply(req, 200, "you're already on the list.");
  }

  const welcome = welcomeEmail(await latestPosts(3));
  await Promise.allSettled([
    resend(env, '/emails', { from: RESEND_FROM, to: email, subject: welcome.subject, html: welcome.html, text: welcome.text }),
    NOTIFY_EMAIL &&
      resend(env, '/emails', {
        from: RESEND_FROM,
        to: NOTIFY_EMAIL,
        subject: `new subscriber: ${email}`,
        text: `${email} just subscribed to whatithink.blog.`,
      }),
  ]);

  return reply(req, 200, "you're in. check your inbox.");
}
