import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { suggestNextFollowUp, type FollowUpSuggestionInput } from '@/lib/ai/gemini';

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

/** Any active staff role can use this — Leads access is already scoped by RLS, this just brokers the Gemini call. */
async function requireActiveStaff(request: Request) {
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return { error: NextResponse.json({ error: 'Not signed in' }, { status: 401 }) };

  const admin = serviceClient();
  const { data: userData, error: userError } = await admin.auth.getUser(token);
  if (userError || !userData.user) {
    return { error: NextResponse.json({ error: 'Invalid session' }, { status: 401 }) };
  }

  const { data: profile } = await admin
    .from('staff')
    .select('active')
    .eq('id', userData.user.id)
    .single();

  if (!profile || profile.active !== true) {
    return { error: NextResponse.json({ error: 'Active staff account required' }, { status: 403 }) };
  }
  return {};
}

export async function POST(request: Request) {
  const gate = await requireActiveStaff(request);
  if ('error' in gate) return gate.error;

  const body = await request.json().catch(() => null) as { lead?: FollowUpSuggestionInput } | null;
  if (!body?.lead) return NextResponse.json({ error: 'Lead data required' }, { status: 400 });

  try {
    const suggestion = await suggestNextFollowUp(body.lead);
    return NextResponse.json({ suggestion });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Gemini request failed' }, { status: 500 });
  }
}
