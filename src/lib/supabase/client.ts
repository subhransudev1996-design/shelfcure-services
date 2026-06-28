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

export const supabase = createClient(
  url || 'https://placeholder.supabase.co',
  key || 'placeholder-key',
);
