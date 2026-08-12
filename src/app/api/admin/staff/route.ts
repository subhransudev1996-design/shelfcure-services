import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { STAFF_ROLES, type StaffRole } from '@/lib/admin/types';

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
    .select('role, active')
    .eq('id', userData.user.id)
    .single();

  if (profile?.role !== 'admin' || profile.active !== true) {
    return { error: NextResponse.json({ error: 'Admin access required' }, { status: 403 }) };
  }
  return { admin, callerId: userData.user.id };
}

/** Create a staff member: auth user + staff profile row. */
export async function POST(request: Request) {
  const gate = await requireAdmin(request);
  if ('error' in gate) return gate.error;
  const { admin } = gate;

  const body = await request.json().catch(() => null) as
    { name?: string; email?: string; phone?: string; password?: string; role?: string } | null;
  const name = body?.name?.trim() ?? '';
  const email = body?.email?.trim().toLowerCase() ?? '';
  const phone = body?.phone?.trim() ?? '';
  const password = body?.password ?? '';
  const requestedRole = body?.role ?? '';
  const role: StaffRole = STAFF_ROLES.includes(requestedRole as StaffRole)
    ? (requestedRole as StaffRole) : 'telecaller';

  if (!name || !email || password.length < 6) {
    return NextResponse.json(
      { error: 'Name, email and a password of at least 6 characters are required.' },
      { status: 400 },
    );
  }
  if (role === 'admin') {
    return NextResponse.json({ error: 'Cannot create another admin account from here.' }, { status: 400 });
  }

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (createError || !created.user) {
    return NextResponse.json({ error: createError?.message ?? 'Could not create user' }, { status: 400 });
  }

  const staffRow = {
    id: created.user.id,
    name,
    email,
    phone,
    role,
    active: true,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  const { error: insertError } = await admin.from('staff').insert(staffRow);
  if (insertError) {
    // Roll back the auth user so we don't leave an orphan login.
    await admin.auth.admin.deleteUser(created.user.id);
    return NextResponse.json({ error: insertError.message }, { status: 400 });
  }

  return NextResponse.json({ staff: staffRow });
}

/** Reset a staff member's password. */
export async function PATCH(request: Request) {
  const gate = await requireAdmin(request);
  if ('error' in gate) return gate.error;
  const { admin } = gate;

  const body = await request.json().catch(() => null) as { id?: string; password?: string } | null;
  const id = body?.id ?? '';
  const password = body?.password ?? '';
  if (!id || password.length < 6) {
    return NextResponse.json({ error: 'A password of at least 6 characters is required.' }, { status: 400 });
  }

  const { error } = await admin.auth.admin.updateUserById(id, { password });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}

/** Delete a staff member: unassign their leads, remove profile + login. */
export async function DELETE(request: Request) {
  const gate = await requireAdmin(request);
  if ('error' in gate) return gate.error;
  const { admin, callerId } = gate;

  const body = await request.json().catch(() => null) as { id?: string } | null;
  const id = body?.id ?? '';
  if (!id) return NextResponse.json({ error: 'Staff id required' }, { status: 400 });
  if (id === callerId) {
    return NextResponse.json({ error: 'You cannot delete your own admin account.' }, { status: 400 });
  }

  await admin.from('leads').update({ assignedTo: '' }).eq('assignedTo', id);
  await admin.from('staff').delete().eq('id', id);
  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
