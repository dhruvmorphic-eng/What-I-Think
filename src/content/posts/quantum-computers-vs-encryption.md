---
title: "Quantum Computers vs Encryption: What You Need to Know"
think: "your encryption has an expiry date"
seoTitle: "Can Quantum Computers Break Encryption?"
date: 2026-12-07
tags: [quantum, encryption, cybersecurity, ai, anthropic]
summary: "How quantum computers threaten RSA and elliptic-curve encryption, why harvest-now-decrypt-later matters, and what post-quantum cryptography changes."
sources:
  - title: "Why the race is on to protect encryption from AI and quantum computers (Reuters via The Star)"
    url: https://www.thestar.com.my/tech/tech-news/2026/12/04/explainer-why-the-race-is-on-to-protect-encryption-from-ai-and-quantum-computers
  - title: "Anthropic unveils method to theoretically break post-quantum encryption (Al Jazeera)"
    url: https://www.aljazeera.com/economy/2026/12/1/anthropic-unveils-algorithm-that-could-theoretically-break-post-quantum-enc
  - title: "Tech giants sound alarm over AI threat to encryption (Al Jazeera)"
    url: https://www.aljazeera.com/news/2026/12/4/tech-giants-sound-alarm-over-encryption-tech-what-you-need-to-know
  - title: "Quantum poses the next big cybersecurity threat (Chatham House)"
    url: https://www.chathamhouse.org/2026/12/quantum-poses-next-big-cybersecurity-threat-urgent-preparation-needed
  - title: "Quantum computers are coming to break our codes faster than anyone expected (QUT, Prof. Craig Costello)"
    url: https://www.qut.edu.au/news/realfocus/quantum-computers-are-coming-to-break-our-codes-faster-than-anyone-expected
  - title: "What is Harvest Now, Decrypt Later (Palo Alto Networks)"
    url: https://paloaltonetworks.com/cyberpedia/harvest-now-decrypt-later-hndl
---

![Anthropic on X, Dec 3: joint statement from Amazon, Anthropic, Apple, Cloudflare, Google, Microsoft, OpenAI and Oracle on the transition to post-quantum cryptography](/images/pqc-anthropic-joint-statement.webp)

This week, the NSA, Google, Microsoft, Apple, OpenAI, Anthropic and Cloudflare all said roughly the same thing: start upgrading your encryption now. Bitcoin dropped nearly 14% in a day. So what is going on? Here is the simple version.

## First, what is encryption?

Encryption is a lock on your data. When you open your banking app, send a WhatsApp message or log in anywhere, your data is scrambled so that only the right person can read it.

The lock works because breaking it needs a maths problem that is far too hard to solve. A normal computer would need thousands of years. So the lock is safe.

## So what is a quantum computer?

A normal computer thinks in bits. Each bit is a 0 or a 1.

A quantum computer uses qubits. A qubit can be a mix of 0 and 1 at the same time. That sounds like magic, but the useful part is simple: for some very specific problems, a quantum computer can try many paths at once instead of one by one.

It will not replace your laptop. It is not faster at everything. But for the exact maths problems that today's locks depend on, it could be much, much faster. A powerful enough machine could crack in hours what would take a normal computer thousands of years.

## Which locks are in danger?

The ones that protect how we share secret keys and prove who we are online. These are called RSA and elliptic curve cryptography. They sit under almost everything: websites, banking, messaging, digital signatures, and crypto wallets.

The lock that protects stored data (like AES) is in much better shape. Doubling its key size mostly solves the problem.

## The scariest part: harvest now, decrypt later

No quantum computer today can break these locks. So why worry now?

Because attackers do not need to break anything today. They can just copy encrypted data and keep it. Years later, when a strong quantum computer exists, they unlock it all at once.

This is called [harvest now, decrypt later](https://paloaltonetworks.com/cyberpedia/harvest-now-decrypt-later-hndl). If your data needs to stay secret for 10 or 20 years, like medical records, government files or business secrets, it is already at risk.

## The fix: post-quantum cryptography

The fix is a new set of locks built on maths that quantum computers are not good at. In 2024, the US standards body NIST published its first official standards for these. Two of the main ones are called ML-KEM and ML-DSA, and both are built on something called structured lattices.

The switch is already happening. Cloudflare says about 73% of human traffic on its network already uses post-quantum encryption.

## So why the panic this week?

Three things landed within days of each other.

**1. A new AI result.** On 1 December, Anthropic said it had found an algorithm that could [theoretically break ML-KEM and ML-DSA](https://www.aljazeera.com/economy/2026/12/1/anthropic-unveils-algorithm-that-could-theoretically-break-post-quantum-enc). It used unreleased AI models, and shared the work with experts and the US government first. Anthropic says this is a theory and not a real-world threat, but that it lowers its long-term confidence in lattice maths.

**2. A government warning.** On 2 December, the NSA told operators of national security systems to immediately speed up their move to post-quantum encryption. It said discoveries by leading AI companies posed a significant threat.

![Elon Musk on X, Dec 3: "Very important to upgrade your cryptography. Older protocols are no longer secure.", sharing the NSA advisory on post-quantum cryptography](/images/pqc-musk-nsa-advisory.webp)

**3. A big tech statement.** The same day, OpenAI, Anthropic, Cloudflare, Google, Microsoft and Apple [urged everyone to migrate](https://www.aljazeera.com/news/2026/12/4/tech-giants-sound-alarm-over-encryption-tech-what-you-need-to-know) as soon as possible.

![Cloudflare on X, Dec 3: the same joint statement on the transition to post-quantum cryptography](/images/pqc-cloudflare-joint-statement.webp)

The market noticed. Bitcoin fell nearly 14% on 3 December, because crypto depends on elliptic curve cryptography.

## Is it actually an emergency?

Depends who you ask, and that is the honest answer.

**The "calm down" side.** A statement co-signed by the White House cyber office and CISA said there is no immediate or widespread threat. Britain's government and Germany's cyber agency agreed. Chris Peikert, a cryptographer at the University of Michigan, said breaking encryption with Anthropic's algorithm would need a perfectly efficient computer the size of a galaxy. Some researchers also criticised how the disclosure was handled.

**The "move now" side.** Some experts see a real chance of a powerful quantum computer between 2029 and 2031. Google's Quantum AI team showed in March 2026 that attacking elliptic curve encryption may need [far fewer resources than we thought](https://www.qut.edu.au/news/realfocus/quantum-computers-are-coming-to-break-our-codes-faster-than-anyone-expected). And switching is slow. NIST says past cryptographic transitions took 10 to 15 years. BCG estimates migration could cost 2.5% to 5% of a yearly IT budget.

Both sides agree on the action: upgrade steadily, do not panic. Even the researchers who call the new result theoretical say RSA and elliptic curves are the easier targets, so moving off them matters either way.

## What should you actually do?

**If you are a normal person:** nothing special. Keep your apps and devices updated. The upgrades will arrive in the background.

**If you run a company or build software:**

- List where you use encryption (a crypto inventory). Most teams have no idea.
- Find the data that must stay secret for years. Protect that first.
- Ask your vendors when they will support post-quantum encryption.
- Build crypto-agility, which means being able to swap one algorithm for another without rebuilding everything.

**If you hold crypto:** this is a long-term risk to watch, not a reason to sell today. Binance co-CEO Yi He said recent advances pose no immediate threat to bitcoin or ethereum. Developers will need to move these networks to post-quantum signatures over time.

## The takeaway

Nobody can break your encryption today. But encryption has an expiry date, and nobody knows exactly when it is. The smart move is to start the switch early, because the switch takes years and the threat does not send a warning.
