import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { uid } from '@/lib/admin/types';
import type { Quotation, Project, Lead, Client } from '@/lib/admin/types';

// Server-only Supabase client — service role bypasses RLS. This route is the
// one place an unauthenticated client (holding only the acceptance token) can
// read or act on a quotation; every handler below scopes its query to that
// single token so no other row is ever reachable.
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
    .from('quotations')
    .select('*')
    .eq('acceptanceToken', token)
    .maybeSingle();
  if (error) return { quote: null, error: error.message };
  return { quote: data as Quotation | null, error: null };
}

/** Fetch a quotation by its public acceptance token, with lead/client display info. */
export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const admin = serviceClient();
  const { quote, error } = await findByToken(admin, token);
  if (error) return NextResponse.json({ error }, { status: 500 });
  if (!quote) return NextResponse.json({ error: 'Quotation not found.' }, { status: 404 });

  const [leadRes, clientRes] = await Promise.all([
    admin.from('leads').select('name, company').eq('id', quote.leadId).maybeSingle(),
    quote.clientId
      ? admin.from('clients').select('name, company').eq('id', quote.clientId).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  return NextResponse.json({
    quote,
    lead: (leadRes.data as Pick<Lead, 'name' | 'company'> | null) ?? null,
    client: (clientRes.data as Pick<Client, 'name' | 'company'> | null) ?? null,
  });
}

/** Client responds to a quotation: { action: 'accept' | 'reject' }. */
export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const admin = serviceClient();
  const { quote, error } = await findByToken(admin, token);
  if (error) return NextResponse.json({ error }, { status: 500 });
  if (!quote) return NextResponse.json({ error: 'Quotation not found.' }, { status: 404 });
  if (quote.status !== 'sent') {
    return NextResponse.json({ error: `This quotation is already ${quote.status}.` }, { status: 409 });
  }

  const body = await request.json().catch(() => null) as { action?: 'accept' | 'reject' } | null;
  const action = body?.action;
  if (action !== 'accept' && action !== 'reject') {
    return NextResponse.json({ error: 'action must be "accept" or "reject".' }, { status: 400 });
  }

  if (action === 'reject') {
    const patch = { status: 'rejected', respondedAt: today() };
    const { error: updateError } = await admin.from('quotations').update(patch).eq('id', quote.id);
    if (updateError) return NextResponse.json({ error: updateError.message }, { status: 400 });
    return NextResponse.json({ status: 'rejected' });
  }

  const [leadRes, clientRes] = await Promise.all([
    admin.from('leads').select('company, serviceInterest').eq('id', quote.leadId).maybeSingle(),
    quote.clientId
      ? admin.from('clients').select('id, company').eq('id', quote.clientId).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);
  const lead = leadRes.data as Pick<Lead, 'company' | 'serviceInterest'> | null;
  const client = clientRes.data as Pick<Client, 'id' | 'company'> | null;

  const project: Project = {
    id: uid('proj'),
    name: lead?.company ?? client?.company ?? quote.quoteNo,
    clientId: client?.id ?? '',
    service: lead?.serviceInterest ?? '',
    status: 'planning',
    budget: quote.total,
    progress: 0,
    startDate: today(),
    endDate: '',
    description: `Created from accepted quotation ${quote.quoteNo}.`,
    amcRenewalDate: '',
    createdAt: today(),
  };

  const { error: projectError } = await admin.from('projects').insert(project);
  if (projectError) return NextResponse.json({ error: projectError.message }, { status: 400 });

  const patch = { status: 'accepted', respondedAt: today(), projectId: project.id };
  const { error: updateError } = await admin.from('quotations').update(patch).eq('id', quote.id);
  if (updateError) return NextResponse.json({ error: updateError.message }, { status: 400 });

  return NextResponse.json({ status: 'accepted', projectId: project.id });
}
