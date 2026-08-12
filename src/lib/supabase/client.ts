import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  // Don't throw here — this module is imported by statically-prerendered
  // admin pages, and throwing at module-eval time crashes the whole build
  // (not just the admin panel) when the env vars aren't configured for a
  // given deployment target. Fall back to a placeholder so createClient()
  // succeeds; real Supabase calls then fail at runtime and surface through
  // the existing loadError/LoadErrorBanner path instead.
  console.error(
    'Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY — set them in your deployment environment. Admin features will be unavailable until then.',
  );
}

/**
 * The panel's tables live in the `app` schema, not `public`.
 *
 * This database is shared with the live WhatsApp automation, which owns
 * `public` — 42 tables, 15 functions and 14 views that the Cloud API webhook
 * and the cron runners depend on. Seven table names collide outright
 * (leads, clients, projects, payments, meetings, invoices, tasks), and
 * `public.is_admin()` already exists there reading from `profiles` rather
 * than `staff`.
 *
 * Putting the panel in its own schema means neither side can quietly
 * overwrite the other. Do not remove this — every query in the app silently
 * hits the wrong tables without it.
 */
export const supabase = createClient(
  url || 'https://placeholder.supabase.co',
  key || 'placeholder-key',
  { db: { schema: 'app' } },
);
