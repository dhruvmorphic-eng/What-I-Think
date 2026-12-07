// Vercel function: POST /api/subscribe
// Adds the email to the Resend segment, sends a welcome email to the reader,
// and pings the owner (NOTIFY_EMAIL) that someone subscribed.
// Env (set in Vercel): RESEND_API_KEY, RESEND_SEGMENT_ID, RESEND_FROM, NOTIFY_EMAIL

const SITE = 'https://whatithink.blog';
const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;

const resend = (path, body) =>
  fetch(`https://api.resend.com${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

const wantsHtml = (req) => !(req.headers.get('accept') || '').includes('application/json');
const reply = (req, status, message) =>
  wantsHtml(req)
    ? Response.redirect(`${SITE}/?subscribed=${status < 300 ? '1' : '0'}#subscribe`, 303)
    : Response.json({ ok: status < 300, message }, { status });

export async function POST(req) {
  const { RESEND_API_KEY, RESEND_SEGMENT_ID, RESEND_FROM, NOTIFY_EMAIL } = process.env;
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

  const add = await resend('/contacts', { email, unsubscribed: false, segments: [{ id: RESEND_SEGMENT_ID }] });
  if (!add.ok) {
    const err = await add.text();
    if (!/already exists|already been/i.test(err)) {
      console.error('resend contact error', add.status, err);
      return reply(req, 502, 'could not subscribe right now. try again in a bit.');
    }
    return reply(req, 200, "you're already on the list.");
  }

  await Promise.allSettled([
    resend('/emails', {
      from: RESEND_FROM,
      to: email,
      subject: "you're subscribed to what i think",
      html: `<div style="font-family:ui-monospace,Menlo,monospace;font-size:14px;line-height:1.6;color:#000">
<p>hey,</p>
<p>you're on the list. when a new post goes up on <a href="${SITE}" style="color:#000">whatithink.blog</a>, it lands here.</p>
<p>short, sourced, opinionated. no spam.</p>
<p>dhruv</p></div>`,
      text: `you're on the list. when a new post goes up on ${SITE}, it lands here.\n\ndhruv`,
    }),
    NOTIFY_EMAIL &&
      resend('/emails', {
        from: RESEND_FROM,
        to: NOTIFY_EMAIL,
        subject: `new subscriber: ${email}`,
        text: `${email} just subscribed to whatithink.blog.`,
      }),
  ]);

  return reply(req, 200, "you're in. check your inbox.");
}
