import { createClient } from '@supabase/supabase-js';
import type { Lead, Client, Project, Payment, Investment, Invoice, Campaign, Staff } from '@/lib/admin/types';

/** Server-only service-role client — bypasses RLS, so only ever used from trusted API routes. */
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

/** Fetches just the tables the daily/weekly digests need, using the service role (so it sees everything regardless of RLS). */
export async function fetchDigestData(): Promise<{
  leads: Lead[]; clients: Client[]; projects: Project[]; payments: Payment[];
  investments: Investment[]; invoices: Invoice[]; campaigns: Campaign[]; staff: Staff[];
}> {
  const admin = serviceClient();
  const [leads, clients, projects, payments, investments, invoices, campaigns, staff] = await Promise.all([
    admin.from('leads').select('*'),
    admin.from('clients').select('*'),
    admin.from('projects').select('*'),
    admin.from('payments').select('*'),
    admin.from('investments').select('*'),
    admin.from('invoices').select('*'),
    admin.from('campaigns').select('*'),
    admin.from('staff').select('*'),
  ]);
  const firstError = [leads, clients, projects, payments, investments, invoices, campaigns, staff].find((r) => r.error)?.error;
  if (firstError) throw new Error(firstError.message);
  return {
    leads: (leads.data ?? []) as Lead[],
    clients: (clients.data ?? []) as Client[],
    projects: (projects.data ?? []) as Project[],
    payments: (payments.data ?? []) as Payment[],
    investments: (investments.data ?? []) as Investment[],
    invoices: (invoices.data ?? []) as Invoice[],
    campaigns: (campaigns.data ?? []) as Campaign[],
    staff: (staff.data ?? []) as Staff[],
  };
}
