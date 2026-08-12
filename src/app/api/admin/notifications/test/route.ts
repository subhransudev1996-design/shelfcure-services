import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { fetchDigestData } from '@/lib/notifications/data';
import { buildDailyDigest } from '@/lib/notifications/digest';
import { sendEmail } from '@/lib/notifications/email';

// Server-only Supabase client — service role bypasses RLS, so every handler
// below MUST verify the caller is the admin before doing anything.
function serviceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Missing Supabase server env vars');
  // db.schema must match src/lib/supabase/client.ts — the panel's tables
  // live in `app`, not `public` (public belongs to the WhatsApp automation).
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    db: { schema: 'app' },
  });
}

async function requireAdmin(request: Request) {
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return { error: NextResponse.json({ error: 'Not signed in' }, { status: 401 }) };

  const admin = serviceClient();
  const { data: userData, error: userError } = await admin.auth.getUser(token);
  if (userError || !userData.user) {
    return { error: NextResponse.json({ error: 'Invalid session' }, { status: 401 }) };
  }

  const { data: profile } = await admin
    .from('staff')
    .select('role, active, email')
    .eq('id', userData.user.id)
    .single();

  if (profile?.role !== 'admin' || profile.active !== true) {
    return { error: NextResponse.json({ error: 'Admin access required' }, { status: 403 }) };
  }
  return { email: profile.email as string };
}

/** Lets a signed-in admin send themselves today's daily digest on demand, to verify the Resend setup without waiting for the cron schedule. */
export async function POST(request: Request) {
  const gate = await requireAdmin(request);
  if ('error' in gate) return gate.error;

  const data = await fetchDigestData();
  const digest = buildDailyDigest(data, data.staff);
  await sendEmail({ to: [gate.email], subject: `[Test] ${digest.subject}`, html: digest.html });

  return NextResponse.json({ ok: true, sentTo: gate.email });
}
