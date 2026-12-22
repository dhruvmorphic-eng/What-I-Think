---
title: I Built a Claude Code Plugin Without Touching My Keyboard
think: "Claude Code needed a little buddy"
seoTitle: "Pixel Buddy: Claude Code Alerts Built by Voice"
date: 2026-12-04
updatedDate: 2026-12-19T12:49:15+05:30
tags: [claude, vibe-coding, open-source]
summary: "When does Claude Code need you back? Eight simulated tests show which Pixel Buddy alerts fire, which stay quiet and what the mute command actually does."
sources:
  - title: Pixel Buddy on GitHub (dhruvmorphic-eng/claude-buddy)
    url: https://github.com/dhruvmorphic-eng/claude-buddy
---

I kept switching tabs while Claude Code worked, then coming back to find it stuck on a permission prompt, waiting for me. Annoying.

So I built it a little buddy.

## What it is

Pixel Buddy is a tiny orange pixel guy that lives in Claude Code. He sits above your prompt and shows what Claude is up to, with silly words like "Flibbertigibbeting…" and "Moonwalking…". He hops when Claude needs your OK and sparkles when it's done. While Claude works, he floats over whatever app you're in, so you know when to go back. There's also a little pixel battery for your 5-hour limit, plus soft 8-bit chirps.

## How I built it

I didn't write the code. I didn't even type.

I just talked. I used Wispr Flow to dictate everything to Claude Code: "make him hop when Claude needs me", "this looks bad, make it simpler", "push it". Claude wrote the plugin, the Mac version, the Windows version, the README and the icon, and even made the launch video and its music in code.

My job was taste. Saying what felt off, what looked cheap, what to cut. A lot of my messages were just "nah, not good, forget it". That's still building.

It was honestly the most fun I've had making something in a while. It felt like building with a friend who never gets tired.

## When does Pixel Buddy notify you?

A task that takes 9.999 seconds finishes quietly. One that takes 10 seconds gets a ping. But if Claude needs permission a second in, Buddy asks for you right away.

Here’s what happened in eight simulated runs of [the version 0.2.4 notification code](https://github.com/dhruvmorphic-eng/claude-buddy/blob/3a8a0fea04c3c2340495f736a3e0f8d3d7e7b0f6/hooks/register.tsx#L375-L425). Each case ran twice, once with sound on and once with `/buddy mute`.

- **Finished at 9,999 ms** — no notification or sound in either run.
- **Finished at 10,000 ms** — a completion notification in both runs.
- **Finished at 10,001 ms** — same result, even though the message rounds both times to 10 seconds.
- **Permission requested at 1,000 ms** — a permission notification in both runs.

Mute suppressed all three sound requests and kept every text alert. So if you want to catch a blocked task during a meeting, you can leave the chirps off.

The [reproduction script](https://github.com/dhruvmorphic-eng/What-I-Think/blob/main/docs/pixel-buddy-test.mjs) uses a simulated clock and records notification and audio calls. It tests the plugin’s decision to send an alert. Your operating system still decides whether you see or hear it.

## What I learned

- You don't need to write code to ship something real. You need to know what good looks like and keep saying no until you get there.
- Voice is faster than typing for this. You say things the way you'd say them to a person.
- Small and fun beats big and serious. This took one long session, not weeks.

Deciding when Claude should interrupt me is a small example of [how I think about AI orchestration](/posts/learn-to-orchestrate-ai/).

## Use it

It's free and open source (MIT). Anyone can use it, change it, or build on it.

[![The Pixel Buddy README on GitHub](/images/pixel-buddy-readme.webp)](https://github.com/dhruvmorphic-eng/claude-buddy)

```
claude plugin install pixel-buddy --marketplace dhruvmorphic-eng/claude-buddy
```

It works in Claude Code on Mac and Windows. It's a community project and isn't affiliated with Anthropic.

If you try it, tell me what he should say while Claude works.
