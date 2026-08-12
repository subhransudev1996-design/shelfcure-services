import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type { Requirement, Lead, Project } from '@/lib/admin/types';

// Server-only Supabase client — service role bypasses RLS. This route is the
// one place an unauthenticated client (holding only the approval token) can
// read or act on a requirement doc; every handler below scopes its query to
// that single token so no other row is ever reachable.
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

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

async function findByToken(admin: ReturnType<typeof serviceClient>, token: string) {
  const { data, error } = await admin
    .from('requirements')
    .select('*')
    .eq('approvalToken', token)
    .maybeSingle();
  if (error) return { req: null, error: error.message };
  return { req: data as Requirement | null, error: null };
}

/** Fetch a requirement doc by its public approval token, with lead/project display info. */
export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const admin = serviceClient();
  const { req, error } = await findByToken(admin, token);
  if (error) return NextResponse.json({ error }, { status: 500 });
  if (!req) return NextResponse.json({ error: 'Requirement document not found.' }, { status: 404 });

  const [leadRes, projectRes] = await Promise.all([
    req.leadId
      ? admin.from('leads').select('name, company').eq('id', req.leadId).maybeSingle()
      : Promise.resolve({ data: null }),
    req.projectId
      ? admin.from('projects').select('name').eq('id', req.projectId).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  return NextResponse.json({
    req,
    lead: (leadRes.data as Pick<Lead, 'name' | 'company'> | null) ?? null,
    project: (projectRes.data as Pick<Project, 'name'> | null) ?? null,
  });
}

/** Client responds to a requirement doc: { action: 'approve' | 'request-changes', note?: string }. */
export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const admin = serviceClient();
  const { req, error } = await findByToken(admin, token);
  if (error) return NextResponse.json({ error }, { status: 500 });
  if (!req) return NextResponse.json({ error: 'Requirement document not found.' }, { status: 404 });
  if (req.status !== 'sent') {
    return NextResponse.json({ error: `This document is already ${req.status}.` }, { status: 409 });
  }

  const body = await request.json().catch(() => null) as { action?: 'approve' | 'request-changes'; note?: string } | null;
  const action = body?.action;
  if (action !== 'approve' && action !== 'request-changes') {
    return NextResponse.json({ error: 'action must be "approve" or "request-changes".' }, { status: 400 });
  }

  const patch = action === 'approve'
    ? { status: 'approved', respondedAt: today() }
    : { status: 'changes-requested', respondedAt: today(), clientNote: (body?.note ?? '').trim() };

  const { error: updateError } = await admin.from('requirements').update(patch).eq('id', req.id);
  if (updateError) return NextResponse.json({ error: updateError.message }, { status: 400 });

  return NextResponse.json({ status: patch.status });
}
