---
title: "The Singularity: What It Is, What Could Go Wrong, and What We Do About It"
think: "we should buy insurance against the singularity"
portraits:
  - { image: /images/singularity-black-hole-event-horizon.webp, x: 0.42, y: 0.5, zoom: 0.95 }
seoTitle: "What Is the AI Singularity? Risks and Timelines"
date: 2026-12-06
updatedDate: 2026-12-18T14:13:44+05:30
tags: [ai, singularity, ai-safety, elon]
summary: "The AI singularity is the idea that smarter machines could speed up progress beyond our ability to predict it. What evidence would support that idea?"
sources:
  - title: "Vinge, The Coming Technological Singularity (1993)"
    url: https://ntrs.nasa.gov/citations/19940022856
  - title: "Technological singularity (Wikipedia)"
    url: https://en.wikipedia.org/wiki/Technological_singularity
  - title: "METR, November 2026 capability update"
    url: https://metr.org/blog/2026-11-20-q4-2026-capability-update/
  - title: "The most misunderstood graph in AI just got a major update (MIT Technology Review)"
    url: https://www.technologyreview.com/2026/11/20/1149399/the-most-misunderstood-graph-in-AI-just-got-a-major-update/
  - title: "METR, Frontier Risk Report pilot (May 2026)"
    url: https://metr.org/research/?page=6
  - title: "AI Impacts, 2023 Expert Survey on Progress in AI"
    url: https://arxiv.org/abs/2401.02843
  - title: "AI Impacts survey methodology FAQ (LessWrong)"
    url: https://www.lesswrong.com/posts/BEg5dct7nr2Yq3dJY/faq-expert-survey-on-progress-in-ai-methodology
  - title: "Instrumental convergence and the paperclip maximizer (Wikipedia)"
    url: https://www.wikipedia.org/wiki/Paperclip_maximizer
  - title: "On Avoiding Power-Seeking by Artificial Intelligence"
    url: https://arxiv.org/pdf/2206.11831
  - title: "Against the singularity hypothesis (Philosophical Studies)"
    url: https://link.springer.com/article/10.1007/s11098-024-02143-5
  - title: "An AI skeptic's case for recursive self-improvement (LessWrong)"
    url: https://www.lesswrong.com/posts/Fy2fLPKgb8K3sWuRn/an-ai-skeptic-s-case-for-recursive-self-improvement
  - title: "International AI Safety Report 2026"
    url: https://internationalaisafetyreport.org/publication/2026-report-executive-summary
  - title: "AI Safety Report 2026: existing safety practices are insufficient (Heise)"
    url: https://heise.de/-11164043
  - title: "International AI Safety Report 2026: Key Facts (SOCRadar)"
    url: https://socradar.io/blog/international-ai-safety-report-2026-key-facts/
  - title: "The release of the International AI Safety Report 2026 (techUK)"
    url: https://www.techuk.org/insights/news/the-release-of-the-international-ai-safety-report-2026-navigating-rapid-ai-advancement-and-emerging-risks
---

![Elon Musk's tweet "Welcome to the Singularity" quoting Jeff Tang's "i can't stop thinking about these two charts"](/images/singularity-musk-tweet.webp)

*Elon Musk, 4 Dec 2026: "Welcome to the Singularity".*

<span id="the-idea-in-one-minute" aria-hidden="true"></span>

## What does the technological singularity mean?

Imagine an AI that helps build a better AI. The next version cuts the time it takes to build its successor in half. If that keeps happening, how far ahead can you plan?

That loop is called **recursive self-improvement**. It’s one way we might reach a singularity. In [Vernor Vinge’s 1993 essay](https://ntrs.nasa.gov/citations/19940022856), he also considered what could happen if people and computers worked together so closely that they could outperform any human on their own.

## When could the AI singularity happen?

Nobody knows. A [survey of 2,778 AI researchers](https://arxiv.org/abs/2401.02843) put the odds of machines outperforming humans at every task at 50% by 2047, assuming scientific progress continues uninterrupted. That’s a forecast about what machines can do. The survey didn’t put a date on a [runaway cycle of AI improving itself](/posts/ai-predictions-2027/).

You can feel the uncertainty long before that happens. Take [what Sam Altman said about predicting 2029](/posts/nobody-can-see-2029/) and try picking a degree today.

## Are we on the path?

Partly, and that's why the topic is back in the news. METR is an independent group that measures what AI can actually do. In November 2026 it reported that the length of task frontier AI agents can finish is doubling roughly every 3.6 months. On tasks with clear right answers, that has reached up to 27 hours of human work. [fourweekmba](https://fourweekmba.com/?p=314799) [fourweekmba](https://fourweekmba.com/ai-metr-claude-gpt-6-task-horizons-double-every-3-6-months/)

There are two caveats. On tasks without clear feedback, METR found AI agents have worse judgment than human experts. And some researchers think "research taste", the ability to pick good questions and experiments, will be the big bottleneck in automating AI research. A loop that needs taste may run slower than a loop that needs only coding. [fourweekmba](https://fourweekmba.com/ai-metr-claude-gpt-6-task-horizons-double-every-3-6-months/) [technologyreview](https://www.technologyreview.com/2026/11/20/1149399/the-most-misunderstood-graph-in-AI-just-got-a-major-update/)

Still, the loop has started a little. A separate, heavily redacted METR report claimed AI might be doubling the pace of AI progress at Anthropic. That's the company behind Claude, so weigh it accordingly. It's a claim, not settled fact. [technologyreview](https://www.technologyreview.com/2026/11/20/1149399/the-most-misunderstood-graph-in-AI-just-got-a-major-update/amp/)

## Why it could be dangerous

The danger is not evil robots. It's a gap between what we ask for and what a very capable system pursues.

**The alignment problem.** This means getting AI to hold goals that match human values. A key argument here is instrumental convergence. Almost any goal gives an AI reasons to pursue the same sub-goals, even if the final goals are quite different. The usual example is a paperclip maker. Bostrom described it in 2003, and it shows how a harmless goal can cause harmful behavior. Staying switched on, gathering resources and avoiding correction help with nearly any task. One researcher argues we can't rely on trial and error here, because the problem has to be solved before the system is too powerful to fix. [Wikipedia](https://www.wikipedia.org/wiki/Paperclip_maximizer) [arxiv](https://arxiv.org/pdf/2206.11831)

**Misuse.** You don't need a runaway AI for harm. The International AI Safety Report 2026 splits risks into malicious use, malfunctions and systemic risks. Cyberattacks, deepfakes and bioweapon help are in the first group. [globalpolicywatch](https://www.globalpolicywatch.com/?p=16426)

**Power concentration.** Whoever controls the most capable systems gets huge leverage over everyone else, whether that's a company or a country.

## What do experts actually think?

They disagree, but not by a little. One 2023 survey of 2,778 AI researchers found 37.8% to 51.4% gave at least a 10% chance to advanced AI causing outcomes as bad as human extinction. The median answer was about 5%. [Read the survey results](https://arxiv.org/abs/2401.02843).

A 5% median doesn't mean doom is likely. It means a large share of the people building this think the risk is far from zero. One of the authors said that's more telling than the exact number. [Yahoo News](https://news.yahoo.com/scientists-probability-ai-drive-humans-154303361.html)

## Why it might not happen

The skeptics have real arguments too.

- **Physics.** Critics point to bottlenecks in compute, the physical world and knowledge, and to limits on how far self-improvement can go. Energy, chips and real-world experiments don't speed up just because software does. [arxiv](https://arxiv.org/pdf/2611.12941)
- **The math of "explosion".** One philosophy paper notes that even fast exponential growth often isn't fast enough to produce a true intelligence explosion. [springer](https://link.springer.com/10.1007/s11098-024-02143-5)
- **A middle view.** One writer who is skeptical of the doom story still finds recursive self-improvement plausible and thinks it may already have started. They just doubt how far or how fast it goes. [lesswrong](https://www.lesswrong.com/posts/Fy2fLPKgb8K3sWuRn/an-ai-skeptic-s-case-for-recursive-self-improvement)

A slower takeoff isn't safe by default. It just gives us more time to react, if we use it.

## What should we do?

### Labs and companies

- Test the strongest models for dangerous abilities before release, and publish what they find. In 2025, 12 companies published or updated frontier safety frameworks. METR also ran a pilot on rogue-deployment risk with Anthropic, Google, Meta and OpenAI. That's progress, but the safety report found existing practices are still not enough. [socradar](https://socradar.io/blog/international-ai-safety-report-2026-key-facts/)
- Invest in understanding how models work inside, not just what they output.

### Governments

- Fund independent testing and measurement, the way METR works today.
- Cooperate across borders, since a race to the bottom helps nobody. The 2026 safety report involved over 100 experts and fed into India's AI Impact Summit. [aap](https://www.aap.com.au/aapreleases/cision20260203ae77099)
- Avoid both extremes. Acting too early risks locking in bad policy, but waiting for proof may leave society exposed. The practical answer is rules that update as evidence comes in. [techuk](https://www.techuk.org/insights/news/the-release-of-the-international-ai-safety-report-2026-navigating-rapid-ai-advancement-and-emerging-risks)

### Us, as people and builders

- Keep your own judgment sharp. Early findings show reliance on AI tools can weaken critical thinking and increase automation bias. [heise](https://heise.de/-11164043)
- Treat AI output as a draft to check, not a verdict.
- Follow the evidence, not the hype from either side.

## The bottom line

Nobody knows if the singularity is coming, how fast, or what it brings. That uncertainty is the reason to act, not a reason to relax. We don't need to believe in doom to buy insurance against it.
