# Cognera design migration — admin panel

**Scope: appearance only.** No schema, no queries, no edge functions, no
business logic. Nothing in this document changes what the panel *does* —
only how it looks and what it is called.

That boundary is deliberate. The panel is now handling live WhatsApp leads
and an autonomous AI, and a restyle is the wrong moment to touch behaviour.

---

## Why this is needed

The panel wears **ShelfCure's** identity, not Cognera's. Two different
brands, two different palettes, and they are not close:

| | ShelfCure (current) | Cognera (target) |
|---|---|---|
| Accent | `#00FFB2` neon mint | **`#52D831`** brand green |
| Secondary accent | `#00D9FF` cyan | *none — single accent* |
| Background | `#050816` blue-black | `#030804` green-black |
| Feel | Neon, glowing, multi-accent | Restrained, one accent, flat |

The sidebar still reads **"ShelfCure · Admin Panel"**. The login screen
offers `admin@shelfcure.com`. Every lead who sees a screen-share sees the
wrong company.

---

## The Cognera system

From `brand/DESIGN-SYSTEM.md` in the website repo.

### Core palette

| Token | Value | Use |
|---|---|---|
| `--bg-primary` | `#030804` | Page background. Near-black with a green undertone, not pure black |
| `--bg-secondary` | `#080d09` | Raised sections, alternate bands |
| `--accent-green` | `#52D831` | The brand colour |
| `--accent-green-rgb` | `82, 216, 49` | Alpha compositing |
| `--text-primary` | `#ffffff` | Headings, card titles, emphasis |
| `--text-secondary` | `rgba(255,255,255,0.7)` | Body copy |
| `--text-muted` | `rgba(255,255,255,0.4)` | Metadata, timestamps, captions |
| `--border-glass` | `1px solid rgba(255,255,255,0.06)` | Hairlines |

### The accent rule — the one that matters

> `#52D831` is used for **one thing at a time**. On any given screen it
> marks the single most important element. Nothing else competes.

This is where a restyle usually goes wrong. The temptation is to swap every
mint green for Cognera green and stop. That produces a screen where six
things shout at once, which is a *worse* result than the mismatched brand
we started with.

**Applied here:** on the Inbox, the accent belongs to the send button. Not
the unread badge, not the window pill, not the AI draft card. Those get
neutral or semantic colours.

### Semantic colours — keep these

Status colours are **not** brand colours and must not be forced green:

| Meaning | Colour |
|---|---|
| Danger / closed window / failed | red family |
| Warning / pending / not searchable | amber family |
| Success / open window / delivered | green family |

The design system's own scoring ramp confirms the intent: below 40%
`#d84a31 → #e8804a`, 40–70% `#e8b04a → #cfe84a`, above 70%
`#52D831 → #8EF76A`.

A closed 24-hour window must read as urgent. Painting it brand-green to be
on-brand would destroy the one signal the Inbox exists to give.

---

## The logo

Eight files sit in `C:\Projects\Cognera\`. The mark is a green arc "C"; the
horizontal lockup pairs it with the "ognera" wordmark.

| File | Where it goes |
|---|---|
| `cognera-lockup-horizontal-dark.png` | Sidebar header (dark UI), login screen |
| `cognera-mark-two-tone-dark.png` | Collapsed sidebar |
| `favicon-32.png`, `favicon-16.png` | Browser tab |
| `cognera-lockup-stacked.png` | Spare — not needed |

**Naming caveat.** The files ending `-dark` are the versions **for use on
dark backgrounds** (white/light text), not dark-coloured logos. The panel is
dark, so the `-dark` variants are correct. Getting this backwards puts a
dark logo on a dark sidebar and it disappears.

Copy into `public/brand/` and reference with `next/image`.

---

## What has to change — measured, not guessed

**187 hard-coded colour values** across the admin panel. The worst offenders:

| File | Occurrences |
|---|---|
| `inbox/inbox.module.css` | 56 |
| `admin/admin.module.css` | 36 |
| `knowledge/knowledge.module.css` | 20 |
| `alerts/alerts.module.css` | 18 |
| `notifications/digest.ts` | 8 |
| ~12 page files | 1–7 each |

Most are literals I wrote inline (`#dcf8c6`, `#5b21b6`, `#991b1b`). They
work, but they cannot be themed, and they are why the panel drifts.

---

## Plan

### Phase 1 — the token layer ⬅ do this first

Everything else depends on it.

| # | Change |
|---|---|
| 1.1 | Add the Cognera tokens to `src/styles/variables.css` alongside the existing ones. **Do not delete the ShelfCure tokens yet** — the marketing pages at `/`, `/about`, `/services` etc. still use them, and removing them breaks the public site |
| 1.2 | Add semantic tokens: `--danger`, `--warning`, `--success`, plus `-bg` and `-border` variants for each |
| 1.3 | Add surface tokens: `--surface`, `--surface-raised`, `--surface-sunken`, `--border` |
| 1.4 | Scope the Cognera tokens to `.adminShell` rather than `:root`, so the admin panel is re-themed **without touching the public website at all** |

**1.4 is the safety mechanism for this whole migration.** The panel and the
marketing site share one Next app. A global `:root` override would restyle
the public homepage as a side effect of restyling an internal tool.

### Phase 2 — brand and logo

| # | Change |
|---|---|
| 2.1 | Copy the 4 needed PNGs into `public/brand/` |
| 2.2 | Sidebar: replace the `<Activity>` lucide icon and the text "ShelfCure / Admin Panel" with the horizontal lockup |
| 2.3 | Collapsed sidebar: the mark alone |
| 2.4 | Login screen: lockup, and retitle "Cognera Admin" |
| 2.5 | Favicon → Cognera |
| 2.6 | Replace `admin@shelfcure.com` placeholder and the default-password hint on the login screen |

**2.6 is not cosmetic.** That screen currently prints a working default
password in plain text. It should go regardless of branding.

### Phase 3 — replace the literals

Work file by file, largest first, so progress is visible early.

| # | Change |
|---|---|
| 3.1 | `admin.module.css` — 36 values. Shell, cards, buttons, tables, badges |
| 3.2 | `inbox.module.css` — 56 values. Note the chat bubbles: `#dcf8c6` is WhatsApp's own outgoing green and should be **kept**, because it is a WhatsApp convention users already read fluently |
| 3.3 | `knowledge.module.css`, `alerts.module.css` — 38 between them |
| 3.4 | The ~12 page files with 1–7 each |
| 3.5 | `digest.ts` — the email template. **Inline hex is required here**; email clients do not support CSS variables. Leave the literals, just change the values |

### Phase 4 — apply the accent rule

Not a find-and-replace. A judgement per screen.

| Screen | Gets the accent |
|---|---|
| Inbox | Send button |
| Leads | Primary CTA |
| Dashboard | The single headline metric |
| Knowledge | "Add entry" |
| Alerts | Nothing — it is a settings page |

Everything else: neutral surfaces, semantic colours for status.

---

## Explicitly out of scope

- Any database, RLS, view or edge-function change
- Any behaviour change to the AI, inbox, or sending
- Layout restructuring — spacing and hierarchy are already sound
- The public marketing site
- Renaming the `shelfcure-services` folder or the repo *(a rename touches
  imports, the Vercel project and the deploy URL — that is a separate job
  with real breakage risk, and it is not a design change)*

---

## Risks

**The public site shares this app.** Phase 1.4 scopes the tokens to the
admin shell for exactly this reason. Verify `/`, `/about` and `/services`
look untouched after every phase.

**Contrast.** `#52D831` on `#030804` is fine for large text and fills, but
thin 12px muted text on near-black needs checking. Anything below
4.5:1 gets lightened rather than shipped.

**Semantic colours must survive.** The single biggest way to get this wrong
is to make everything green. A failed message and an open window must not
look the same.

---

## Estimate

Roughly **half a day**. Phase 1 and 2 alone — about 90 minutes — deliver
most of the perceived change, because the logo and the accent are what
people actually notice.

**Order matters:** 1 → 2 → 3 → 4. Replacing literals before the tokens
exist means doing it twice.
