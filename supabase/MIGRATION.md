# Panel moved onto the WhatsApp database — 12 Aug 2026

The ShelfCure admin panel now runs against the **`whatsapp-automation`**
Supabase project (`weotjynmrquelojciuny`), not its original project
(`gjonilwswjvyvlqgfmkr`).

**Its tables live in the `app` schema, not `public`.** That is the single
most important fact in this document.

---

## Why a separate schema

`public` belongs to the live WhatsApp automation: 42 tables, 15 functions,
14 views, 9 edge functions and 2 cron jobs, receiving real leads around the
clock.

Applying `schema.sql` to `public` as-written would have caused three
failures, none of which announce themselves:

| | What would have happened |
|---|---|
| **7 table names collide** — `leads`, `clients`, `projects`, `payments`, `meetings`, `invoices`, `tasks` | `create table if not exists` **silently skips**. The panel would point at Cognera's tables and every query would fail on missing columns |
| **`public.is_admin()` already exists**, reading `profiles` | The panel's `create or replace function public.is_admin()` reading `staff` would have **overwritten it**, breaking every RLS policy guarding invoices and payments |
| **15 functions reference those tables by name** | Renaming instead would not update plpgsql bodies — they are text. They would fail at runtime, not at rename time |

The schema boundary avoids all three. Nothing in `public` was modified.

---

## What changed

### Database

| | |
|---|---|
| `backup_20260812` schema | Pre-migration snapshot of 13 tables. Verified row-for-row. **Do not drop until the panel has been in real use for a week** |
| `app` schema | 16 tables, 38 RLS policies, 3 helper functions (`has_role`, `is_admin`, `client_id_for_auth_user`) |
| `app.staff` seed | Seeded with `98b024b2-…` (shelfcure.app@gmail.com), the real admin **in this project**. The original seed carried `08a34ece-…` from the old project — `staff.id` has no FK to `auth.users`, so that row would have inserted cleanly and then never matched `auth.uid()`, leaving `has_role()` false for everyone |
| `public.sync_lead_to_app()` + trigger | Mirrors every insert/update on `public.leads` into `app.leads`, in the same transaction |
| PostgREST | `app` added to exposed schemas |

### Code

| File | Change |
|---|---|
| `src/lib/supabase/client.ts` | `db: { schema: 'app' }` |
| 7 API routes + `lib/notifications/data.ts` | Same schema option on every `serviceClient()` |
| `src/lib/admin/types.ts` | `LeadSource` gained `'meta-ads'` and `'whatsapp'` |
| `src/lib/admin/store.tsx` | **`wipeAndInsert()` removed** |
| `.env.local` | Points at the new project. Old creds in `.env.local.bak-shelfcure-project` |

---

## `wipeAndInsert()` — why it had to go

It deleted every row in 14 tables and re-inserted whatever the caller passed.
`replaceAll()` and `resetToSeed()` both called it, both reachable from the
browser.

Harmless against seed data. Against a database receiving live WhatsApp leads
it is an unrecoverable data-loss event with no confirmation prompt. Both
callers now log an error and do nothing.

---

## The lead mirror

New WhatsApp leads arrive in `public.leads` via the webhook. A trigger
mirrors them into `app.leads`.

Done as a trigger rather than by editing `whatsapp-webhook/index.ts` because
that function is live, has already been through several rounds of
defect-fixing, and a trigger runs in the same transaction — so a lead can
never exist in one table and not the other.

**`app.leads.id` is the original `public.leads` uuid cast to text.** That is
deliberate: it keeps the panel's lead joinable straight back to
`public.messages.lead_id` and `public.ai_replies.lead_id`, so the
conversation thread and AI drafts stay attached with no lookup table.

**On update, only `phone`, `whatsapp` and `updatedAt` are mirrored.**
`name`, `company`, `city` and `status` are deliberately left alone — a human
correcting a lead in the panel must not have it stamped back over by the next
inbound message.

### Source mapping

| `public.leads.source` | `app.leads.source` |
|---|---|
| `meta_ctwa` | `meta-ads` |
| `referral` | `referral` |
| `website` | `website` |
| `manual`, `other` | `whatsapp` |

`LeadSource` was extended rather than mapping `meta_ctwa` to `'other'` —
flattening it would have destroyed the ad attribution the Meta campaign is
measured on.

---

## Verified

- 16 tables, 38 policies, RLS on all 16
- `public` untouched: 42 tables, 59 policies, `is_admin()` still reads `profiles`
- 4 live leads migrated, `meta-ads` attribution intact, all 5 messages and 5 AI replies still linked
- Admin sees all 4 leads through RLS; **anon is denied at the grant level**
- Trigger tested with a simulated inbound lead, rolled back cleanly
- `tsc --noEmit` clean
- Security advisors: identical to the pre-migration baseline

---

## The inbox — added 12 Aug 2026

`/admin/inbox`. Three views, one page, one API module.

### Views (`app.v_conversations`, `app.v_messages`, `app.v_ai_drafts`)

All three are `security_invoker = off` **deliberately**. Panel staff
authenticate against `app.staff` and have no row in `public.profiles`, so
Cognera's RLS on `public.messages` would deny them everything. The access
rule is therefore written into each view's own `WHERE` clause, mirroring
`app.leads`: admin and sales-manager see every thread, everyone else sees
only threads assigned to them.

**Every join to `public` is written `wl.id::text = al.id`, never
`al.id::uuid = wl.id`.** `app.leads.id` is text, and a lead created by hand
in the panel is not a uuid — casting that direction throws `22P02` and takes
the entire inbox down for every user. Pinned by a test that inserts
`'lead-manual-001'` and reads all three views.

### Sending

`sendMessage()` calls the edge function **from the browser**, not a server
route. `whatsapp-send` derives `sent_by` from the caller's JWT and ignores
the request body. A service-role server route would set `sent_by = null`,
and `v_response_times` would then classify every human reply as automation —
silently destroying the first-response metric.

The function answers a refusal with **HTTP 422** and a useful
`{ok:false, reason}` body, but supabase-js throws on non-2xx *before* that
body is reachable. `extractReason()` digs it back out of the thrown error's
`context`. Without it the user sees "Edge Function returned a non-2xx status
code" instead of "24h window closed — use a template".

On refusal the typed text stays in the box. The commonest refusal is a
window that closed mid-typing, and losing the reply is worse than the
refusal.

### What the UI shows

| | |
|---|---|
| Window state | Live pill + minutes remaining, computed in SQL so list and composer cannot disagree |
| Composer | Disabled outside the window, with the reason stated rather than a silent block |
| `auto` marker | Outbound messages with `sent_by = null` are labelled — otherwise a human cannot tell what the AI already said on their behalf |
| AI drafts | Unsent drafts shown inline with intent, confidence and block reason. "Use as draft" or "Send as-is" |
| Ad badge | `meta-ads` leads flagged in both list and header |
| Polling | 15s. Inbound messages arrive from the webhook with no client notification |

### Verified

- Admin sees 4 threads; a telecaller assigned 1 lead sees **1 thread and 1 message**
- Views survive a non-uuid panel lead id
- `tsc --noEmit` clean; every CSS class referenced exists

---

## The template picker — added 12 Aug 2026

Outside the 24-hour window a template is the *only* legal message, so the
picker is offered right where the block is explained rather than hidden
behind another click.

**It lists every template, including unapproved ones.** Filtering to
APPROVED would leave the picker empty with no explanation, when the real
answer is "these exist, Meta has not approved them". A pending row stays
readable and shows its status — that status is the whole reason the user is
stuck.

| | |
|---|---|
| `app.v_templates` | All templates + status, param count, and a `costTier` flag |
| Cost warning | Marketing templates are ~7x utility ones in India, and that difference is invisible until the bill arrives |
| `{{1}}` prefill | Filled with the lead's name — every template we ship opens `Hi {{1}},` |
| Live preview | Renders the real message; **unfilled slots stay visible as `{{2}}`** rather than collapsing to blanks, which would look like a rendering bug instead of missing input |
| Send guard | Blocked until every placeholder is filled — WhatsApp rejects partial params (Graph 132000) |
| On failure | Picker stays open with the params intact; the usual rejection is "not approved yet" |

`renderTemplate()` is covered by 6 cases including whitespace-only params,
a repeated `{{1}}`, and double-digit `{{10}}`.

### ⚠ The local table is not Meta's registry

`public.templates` is a **mirror**, seeded against the old test account.
`hello_world` reads APPROVED, the other 9 read PENDING — but WhatsApp
Manager shows **0 templates on the new Cognera WABA**. A row saying APPROVED
here does not mean Meta has it.

`whatsapp-send` checks this table first (fast, clear refusal) and Meta second
(authoritative), so a stale row surfaces as a Graph error at send time rather
than silently doing nothing.

---

## Not done yet

1. **The 9 templates have never been submitted to Meta for this WABA.** They must be created in WhatsApp Manager against `910319174957270` and approved before any closed-window conversation can be continued. Until then only `hello_world` might send, and even that is unverified on this account
2. **`app.clients` / `projects` / `invoices` are empty.** Cognera's equivalents still hold their own data in `public` and were not migrated, being empty of anything real
3. **Cognera OS (Flutter) still reads `public`** and will keep working. Decide whether to retire it
4. **The AI is still in shadow mode** (`public.ai_config.mode = 'shadow'`). It drafts, it never sends. The inbox is now the place to review those drafts before switching it live
