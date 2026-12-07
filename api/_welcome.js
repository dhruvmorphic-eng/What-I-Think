// Welcome email for new subscribers. Underscore prefix: Vercel does not expose this as a route.
const SITE = 'https://whatithink.blog';

const decode = (s = '') =>
  s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// newest posts from the live RSS feed, so the email never goes stale
export async function latestPosts(n = 3) {
  try {
    const xml = await fetch(`${SITE}/rss.xml`, { signal: AbortSignal.timeout(2500) }).then((r) => r.text());
    return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, n).map(([, item]) => {
      const get = (tag) => decode((item.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`)) || [])[1]);
      return { title: get('title'), url: get('link'), summary: get('description') };
    }).filter((p) => p.title && p.url?.startsWith(SITE));
  } catch {
    return [];
  }
}

const mono = 'ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
const a = (href, text) => `<a href="${href}" style="color:#000;text-decoration:underline">${text}</a>`;

export function welcomeEmail(posts = []) {
  const list = posts.map((p) => `
      <tr><td style="padding:0 0 18px">
        <a href="${esc(p.url)}" style="color:#000;font-weight:700;text-decoration:underline">${esc(p.title)}</a>
        <div style="font-size:13px;line-height:1.55;color:#333;margin-top:4px">${esc(p.summary)}</div>
      </td></tr>`).join('');

  const html = `<!doctype html><html><body style="margin:0;padding:0;background:#fff">
<div style="display:none;max-height:0;overflow:hidden">you're in. here's what to expect, and where to start.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fff"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;font-family:${mono};font-size:14px;line-height:1.65;color:#000;text-align:left">
  <tr><td style="padding:0 0 4px;font-size:26px;font-weight:700;letter-spacing:-.5px">what i think_</td></tr>
  <tr><td style="padding:0 0 24px;font-size:12px;color:#555">quick takes on whatever the world is talking about.</td></tr>
  <tr><td style="border-top:1px dashed #000;padding:24px 0 0">
    <p style="margin:0 0 16px">hey,</p>
    <p style="margin:0 0 16px">thank you for subscribing. genuinely. you just signed up to read what i think about AI, tech and the news, in plain words, with the sources linked so you can check me.</p>
    <p style="margin:0 0 16px">i'm dhruv. i co-founded cnvrted, and i dropped out of college because AI is moving faster than any classroom. this blog is where i think out loud about where all of it is heading.</p>
  </td></tr>

  <tr><td style="padding:8px 0 10px;font-weight:700">// what to expect</td></tr>
  <tr><td style="padding:0 0 20px">
    <table role="presentation" cellpadding="0" cellspacing="0">
      <tr><td valign="top" style="padding:0 10px 8px 0">&rarr;</td><td style="padding:0 0 8px">one email when a new post goes up. the title, a one-line summary and a link.</td></tr>
      <tr><td valign="top" style="padding:0 10px 8px 0">&rarr;</td><td style="padding:0 0 8px">short, sourced, opinionated. one idea per post.</td></tr>
      <tr><td valign="top" style="padding:0 10px 8px 0">&rarr;</td><td style="padding:0 0 8px">no spam, no selling your email, nothing else in between.</td></tr>
      <tr><td valign="top" style="padding:0 10px 0 0">&rarr;</td><td>every post email has a one-click unsubscribe at the bottom.</td></tr>
    </table>
  </td></tr>

  ${list ? `<tr><td style="padding:8px 0 12px;font-weight:700">// start here</td></tr>
  <tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${list}</table></td></tr>` : ''}

  <tr><td style="padding:8px 0 24px">
    <a href="${SITE}" style="display:inline-block;background:#000;color:#fff;text-decoration:none;padding:10px 18px;font-weight:700">read the blog &rarr;</a>
  </td></tr>

  <tr><td style="border-top:1px dashed #000;padding:20px 0 0">
    <p style="margin:0 0 6px;font-weight:700">// elsewhere</p>
    <p style="margin:0 0 16px">${a(SITE + '/rss.xml', 'rss')} &middot; ${a('https://x.com/dhruvprad', 'x')} &middot; ${a('https://www.linkedin.com/in/dhruvprad/', 'linkedin')} &middot; ${a('https://github.com/dhruvmorphic-eng', 'github')} &middot; ${a('https://dhruvpradeep.in', 'dhruvpradeep.in')}</p>
    <p style="margin:0 0 4px">talk soon,</p>
    <p style="margin:0 0 24px">dhruv</p>
    <p style="margin:0;font-size:11px;color:#777">you got this because you subscribed on whatithink.blog. if that wasn't you, ignore this and you won't hear from me.</p>
  </td></tr>
</table></td></tr></table></body></html>`;

  const text = [
    'what i think_',
    '',
    'hey,',
    '',
    "thank you for subscribing. you just signed up to read what i think about AI, tech and the news, in plain words, with the sources linked.",
    '',
    "i'm dhruv. i co-founded cnvrted, and i dropped out of college because AI is moving faster than any classroom.",
    '',
    'what to expect:',
    '-> one email when a new post goes up: title, one-line summary, link.',
    '-> short, sourced, opinionated. one idea per post.',
    '-> no spam, no selling your email.',
    '-> every post email has a one-click unsubscribe.',
    ...(posts.length ? ['', 'start here:', ...posts.map((p) => `- ${p.title}\n  ${p.url}`)] : []),
    '',
    `read the blog: ${SITE}`,
    '',
    'talk soon,',
    'dhruv',
  ].join('\n');

  return { subject: "you're in. welcome to what i think", html, text };
}
