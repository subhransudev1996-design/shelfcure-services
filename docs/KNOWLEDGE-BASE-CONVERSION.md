# Knowledge base — questions needed to convert a lead

*12 Aug 2026 · 16 entries live today · this adds 58*

---

## Read this first

Adding these answers alone will **not** make the AI convert. Roughly 40% of
the problem is missing knowledge. The other 60% is three settings that will
silently suppress the best answers you write here:

| # | What blocks it | Effect if you don't change it |
|---|---|---|
| 1 | `blocked_patterns` kills any reply containing a number ≥3 digits, `₹`, `Rs`, `lakh`, any "X days/weeks/months", `guarantee`, `discount`, `refund` | **Every price answer in Section A and every timeline answer in Section C gets thrown away before it is sent.** You will have written them for nothing. |
| 2 | `allowed_intents` has no `pricing_question`, `objection` or `negotiation` | The moment a lead asks cost, the AI escalates instead of answering — even with a perfect answer sitting in the knowledge base |
| 3 | `max_turns = 4` | Hands to a human after 4 exchanges. Sections F and K need 6–8. |

Also: `book_call` still writes nothing to `meetings`. The AI can say
"Tuesday 3pm?" and the lead can say yes, and **nothing exists anywhere.**
That is a bug, not a policy.

**So the order is:** write these answers → decide what the AI is allowed to
say → relax the three settings to match → fix booking. Not the reverse.

**Priority column:** P1 = write this week, it's costing you leads now.
P2 = next. P3 = nice to have.

**`[ ]` = only you know this.** I have not guessed at any price, client
name, timeline or team size. Everything in brackets needs your input.

---

## A. Price — P1

The single biggest hole. One entry today, and it deflects. A lead who asks
cost and gets "let's discuss on a call" twice will leave.

**You do not have to publish exact prices.** A *range* plus what changes it
converts far better than a deflection, and better than an exact number.

| # | Question | Draft answer |
|---|---|---|
| A1 | How much does a website cost? | Depends on how many pages and whether you need booking/enquiry features. Most [ business type ] sites we build land between **[ ₹X ]** and **[ ₹Y ]**. The free preview is built first so you see the actual design before any of this is discussed. |
| A2 | What is the minimum I can start with? | Starting point is **[ ₹X ]** for [ what that includes — e.g. 5 pages, mobile-ready, enquiry form, Google listing ]. |
| A3 | What makes the price go up or down? | Number of pages, whether you need online booking / payments / a login area, and whether you have your own photos and content ready. |
| A4 | Is it a one-time cost or monthly? | One-time for the build. After that only **[ hosting + domain ≈ ₹X/year ]**, and monthly only if you want us running ads or updates. |
| A5 | Do you have packages? | [ List 2–3 named tiers with what each includes. If you don't have packages, say so and delete this row. ] |
| A6 | Why are you more expensive than [X]? | See F3. |
| A7 | Can I pay in instalments? | See E2. |
| A8 | Do you charge for the preview? | No. The preview is free and yours to keep looking at. You only pay if you want us to build it out. |

> **A1 is the one that matters.** If you write nothing else on this page,
> write A1.

---

## B. Proof — P1

You have **zero** case studies in the knowledge base. "Why should I trust
you" is answered today with words, not evidence. Words don't convert; a
named client in their own city and industry does.

| # | Question | Draft answer |
|---|---|---|
| B1 | Can you show me a website you have built? | Yes — **[ 2–3 live URLs, ideally one per vertical ]** |
| B2 | Have you worked with a clinic/hospital like mine? | [ Name or describe 1–2 without naming if confidential: "a 4-doctor clinic in Kothrud" ] |
| B3 | How many clients do you have? | **[ number ]** businesses, mostly in **[ Pune / Maharashtra ]** |
| B4 | How long have you been doing this? | Since **[ year ]**. Registered company — SHELFCURE TECHNICAL SOLUTIONS PRIVATE LIMITED. |
| B5 | Do you have any results — did it actually bring enquiries? | [ One concrete before/after. Even "went from 0 to ~15 enquiries a month" is worth more than any adjective. ] |
| B6 | Can I speak to one of your existing clients? | [ Yes, and who / or an honest no with a reason ] |
| B7 | Are you a registered company? | Yes — SHELFCURE TECHNICAL SOLUTIONS PRIVATE LIMITED, Pune. GST **[ number / or "yes, GST registered" ]**. |

---

## C. What happens next — P1

A lead who understands the next three steps books. A lead who doesn't,
stalls. Nothing in the knowledge base currently describes the process.

| # | Question | Draft answer |
|---|---|---|
| C1 | What happens after I say yes to the preview? | You tell us your business name and what you do. We build a preview and send you the link. No payment, no commitment. |
| C2 | How soon will I see the preview? | **[ timeframe ]** — *note: this will be blocked until `blocked_patterns` is relaxed* |
| C3 | What is the 15-minute call about? | Understanding what you actually need, showing you the preview, and answering pricing. It's not a sales pitch — if it's not a fit we'll say so. |
| C4 | Who will I be on the call with? | *(already in KB — verify it names a real person)* |
| C5 | Do I need to prepare anything for the call? | No. If you have your logo and a few photos handy that helps, but it's not needed. |
| C6 | What do you need from me to start? | Business name, what you do, contact details, and photos/content if you have them. We write the content if you don't. |
| C7 | What if I don't like the preview? | Then you walk away and it cost you nothing. That's the whole point of doing it first. |

---

## D. Scope — P2

These are the questions that come *after* interest and *before* payment.
Every one of them currently escalates to a human.

| # | Question |
|---|---|
| D1 | How many pages do I get? |
| D2 | How many revisions/changes are included? |
| D3 | Who writes the content — me or you? |
| D4 | I don't have photos. Can you arrange them? |
| D5 | Will it work on mobile? |
| D6 | Do I get a domain name? Who buys it? |
| D7 | Who pays for hosting, and how much is it? |
| D8 | Do I own the website, or do you? |
| D9 | Can I edit it myself later? |
| D10 | Will it show up on Google? |

> D8 and D9 are trust questions disguised as technical ones. A lead who has
> been burned before is really asking *"can you hold my site hostage?"*
> Answer both plainly.

---

## E. Money & terms — P2

| # | Question |
|---|---|
| E1 | How much advance do I pay? |
| E2 | Can I pay in instalments / milestones? |
| E3 | What payment methods do you accept? |
| E4 | Do you give an invoice / is GST included? |
| E5 | What if I want to cancel midway? |
| E6 | Is there a contract or agreement? |

---

## F. Objections — P1

This is where deals are actually won or lost. You have 4 objection entries.
Here are the 12 that Meta-ad WhatsApp traffic in India actually produces.

| # | Objection | Note |
|---|---|---|
| F1 | It's too expensive / out of my budget | Don't discount. Reframe against what one lost customer costs them. |
| F2 | My cousin/nephew/friend makes websites | The most common objection in this market. Answer on reliability and after-support, not skill. |
| F3 | I can do it myself on Wix / GoDaddy / Shopify | Answer on time and on being found, not on features. |
| F4 | Another agency quoted me less | |
| F5 | I only need Instagram, not a website | Big one for clinics and salons. |
| F6 | Send me the details on email / WhatsApp and I'll see | The soft no. Needs a specific answer that keeps the thread alive. |
| F7 | I'll think about it and get back to you | |
| F8 | Not right now, maybe after [ festival / next month ] | |
| F9 | How do I know you won't disappear after taking money? | |
| F10 | I had a bad experience with a web company before | |
| F11 | Are you a real company or a freelancer? | |
| F12 | Do you only work with big businesses? | |

> **F6 and F7 are ~half your losses.** They are not objections, they are
> exits. The answer has to give a reason to reply *today* — usually the
> free preview, since it costs the lead nothing to say yes to.

---

## G. Comparison — P2

| # | Question |
|---|---|
| G1 | How are you different from other agencies? |
| G2 | Why should I choose you over a freelancer? |
| G3 | What do you do that a template site doesn't? |
| G4 | Do you also run ads / SEO / social media, or only websites? |

> G4 matters more than it looks. A lead who thinks you only build websites
> never asks about the recurring work.

---

## H. Brand confusion — P1, urgent

**Three leads so far have clicked a Cognera ad and asked about "ShelfCure
software."** The AI has no entry for this and escalates every time.

| # | Question | Draft answer |
|---|---|---|
| H1 | Is this ShelfCure? / I wanted ShelfCure pharmacy software | Cognera and ShelfCure are the same company — ShelfCure is our pharmacy software, Cognera is our web and marketing side. [ Are you looking for the software, or for a website? ] |
| H2 | Do you sell pharmacy/medical shop software? | [ Yes — and here's who to talk to / No, that product is separate ] |
| H3 | Why does your ad say one thing and your reply say another? | Fair question — [ honest one-liner ] |

> This is also an **ads problem, not just a knowledge problem.** Three out
> of eleven inbound messages arriving with the wrong product in mind means
> the creative or the targeting is misaligned. Fix the ad too.

---

## I. Industries you're missing — P2

The knowledge base covers clinics/hospitals, manufacturers and real estate.
Meta ads will not respect that list. One entry each:

| # | "What do you build for…" |
|---|---|
| I1 | Gyms and fitness studios |
| I2 | Salons and spas |
| I3 | Schools, coaching classes and tuition centres |
| I4 | Restaurants and cafés |
| I5 | Lawyers, CAs and consultants |
| I6 | Retail shops and showrooms |
| I7 | Interior designers and architects |
| I8 | Anything else — a generic "we work with most local businesses; tell me what you do" fallback |

> **I8 is the important one.** Without a catch-all, every unlisted industry
> escalates to a human.

---

## J. Practical — P3

| # | Question |
|---|---|
| J1 | Where is your office? Can I visit? |
| J2 | Do you work with businesses outside Pune? |
| J3 | Can we talk in Hindi/Marathi? |
| J4 | What are your working hours? |
| J5 | Can you call me instead of WhatsApp? |
| J6 | Who do I contact after the site is live? |
| J7 | Do you provide maintenance/AMC after launch? |

---

## K. Closing — P2

The AI has no language for asking for the booking. It qualifies and then
stops.

| # | Question / moment | Draft |
|---|---|---|
| K1 | *(lead goes quiet after showing interest)* | [ One re-engagement line ] |
| K2 | Is there any offer running? | [ Honest yes/no. Don't invent urgency. ] |
| K3 | OK, let's do it. What now? | Two options: give me a time that suits you, or I'll share [ 2 slots ]. |
| K4 | Can we do the call right now? | [ Yes/no + what happens ] |

---

## How to write the answers

Four rules, from what's already working in your live entries:

1. **2–4 sentences.** Longer gets skimmed on a phone.
2. **Write the way you'd type it on WhatsApp** — not the way a brochure
   reads. The retrieved answer is fed to Gemini as source material, so
   plain and specific beats polished.
3. **End the important ones with a question.** An answer that stops is a
   dead end; an answer that asks something keeps the thread alive.
4. **Put the words a lead would actually use into the question field** —
   "kitna" and "price" and "cost" all need to be findable. The search is
   semantic, but it can only match what's written.

---

## Sequence

1. Fill in **A1, B1, B5, C1, H1** — five answers, maybe 30 minutes. These
   five cover the majority of what your live leads have asked for.
2. Do the rest of **P1** (A, B, C, F, H) — about 37 entries.
3. **Then** decide what the AI may say about price and time, and relax
   `blocked_patterns` and `allowed_intents` to match. Nothing in Section A
   will ever be sent until this happens.
4. Raise `max_turns` from 4 to 8.
5. Fix `book_call` so it writes a real `meetings` row.

Steps 3–5 are code and config — send them over when you're ready.

Entries are embedded by cron within 15 minutes of being saved. The
knowledge page shows a **"Not searchable"** badge until that has happened —
if it's still showing after 20 minutes, something is wrong.
