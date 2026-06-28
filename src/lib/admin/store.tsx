'use client';

import React, {
  createContext, useContext, useEffect, useState, useCallback, useRef,
} from 'react';
import type {
  AdminData, Lead, Client, Project, Payment, Investment, Staff,
} from './types';
import { uid } from './types';
import { SEED_DATA } from './seed';
import { supabase } from '@/lib/supabase/client';

const EMPTY_DATA: AdminData = {
  leads: [], clients: [], projects: [], payments: [], investments: [],
};

// ─── Auth (Supabase Auth) ────────────────────────────────────────────────────

export async function login(email: string, password: string): Promise<boolean> {
  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  return !error;
}

export async function logout(): Promise<void> {
  await supabase.auth.signOut();
}

/** The signed-in user's staff profile (null when signed out or no profile). */
export async function fetchMyProfile(): Promise<Staff | null> {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return null;
  const { data } = await supabase
    .from('staff')
    .select('*')
    .eq('id', userData.user.id)
    .maybeSingle();
  return (data as Staff | null) ?? null;
}

// ─── Data store ──────────────────────────────────────────────────────────────
// CRUD updates local state optimistically and persists to Supabase in the
// background; failures are logged and surface via `loadError` on reload.

interface AdminStore {
  data: AdminData;
  /** Team members (separate from AdminData so backups don't touch logins) */
  staff: Staff[];
  /** False until the first Supabase fetch completes */
  ready: boolean;
  /** Set when the initial load failed (e.g. schema.sql not run yet) */
  loadError: string | null;

  /** Create a staff login. Resolves to an error message, or null on success. */
  addStaff: (input: { name: string; email: string; phone: string; password: string }) => Promise<string | null>;
  /** Delete a staff login and unassign their leads. */
  deleteStaff: (id: string) => Promise<string | null>;
  /** Reset a staff member's password. */
  resetStaffPassword: (id: string, password: string) => Promise<string | null>;
  /** Enable/disable a staff account (disabled staff can't pass RLS admin checks). */
  setStaffActive: (id: string, active: boolean) => void;

  addLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) => void;
  /** Bulk insert (CSV import). Returns the number of leads inserted. */
  addLeads: (leads: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>[]) => number;
  updateLead: (id: string, patch: Partial<Lead>) => void;
  deleteLead: (id: string) => void;
  /** Marks the lead won and creates a client from it. Returns new client id. */
  convertLead: (id: string) => string | null;

  addClient: (client: Omit<Client, 'id' | 'createdAt'>) => void;
  updateClient: (id: string, patch: Partial<Client>) => void;
  deleteClient: (id: string) => void;

  addProject: (project: Omit<Project, 'id' | 'createdAt'>) => void;
  updateProject: (id: string, patch: Partial<Project>) => void;
  deleteProject: (id: string) => void;

  addPayment: (payment: Omit<Payment, 'id'>) => void;
  updatePayment: (id: string, patch: Partial<Payment>) => void;
  deletePayment: (id: string) => void;

  addInvestment: (investment: Omit<Investment, 'id'>) => void;
  updateInvestment: (id: string, patch: Partial<Investment>) => void;
  deleteInvestment: (id: string) => void;

  replaceAll: (data: AdminData) => void;
  resetToSeed: () => void;
}

const AdminContext = createContext<AdminStore | null>(null);

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function logDbError(op: string) {
  return ({ error }: { error: { message: string } | null }) => {
    if (error) console.error(`[admin] ${op} failed:`, error.message);
  };
}

async function fetchAll(): Promise<{ data: AdminData; staff: Staff[] }> {
  const [leads, clients, projects, payments, investments, staff] = await Promise.all([
    supabase.from('leads').select('*').order('createdAt', { ascending: false }),
    supabase.from('clients').select('*').order('createdAt', { ascending: false }),
    supabase.from('projects').select('*').order('createdAt', { ascending: false }),
    supabase.from('payments').select('*').order('date', { ascending: false }),
    supabase.from('investments').select('*').order('date', { ascending: false }),
    supabase.from('staff').select('*').order('createdAt', { ascending: false }),
  ]);
  const firstError = [leads, clients, projects, payments, investments, staff]
    .find((r) => r.error)?.error;
  if (firstError) throw new Error(firstError.message);
  return {
    data: {
      leads: (leads.data ?? []) as Lead[],
      clients: (clients.data ?? []) as Client[],
      projects: (projects.data ?? []) as Project[],
      payments: (payments.data ?? []) as Payment[],
      investments: (investments.data ?? []) as Investment[],
    },
    staff: (staff.data ?? []) as Staff[],
  };
}

async function callStaffApi(method: 'POST' | 'PATCH' | 'DELETE', body: unknown): Promise<{ error: string | null; staff?: Staff }> {
  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) return { error: 'Not signed in.' };
  try {
    const res = await fetch('/api/admin/staff', {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return { error: (json as { error?: string }).error ?? 'Request failed' };
    return { error: null, staff: (json as { staff?: Staff }).staff };
  } catch {
    return { error: 'Network error — could not reach the server.' };
  }
}

async function seedIfEmpty(data: AdminData): Promise<AdminData> {
  const isEmpty = data.leads.length === 0 && data.clients.length === 0
    && data.projects.length === 0 && data.payments.length === 0
    && data.investments.length === 0;
  if (!isEmpty) return data;
  await Promise.all([
    supabase.from('leads').insert(SEED_DATA.leads),
    supabase.from('clients').insert(SEED_DATA.clients),
    supabase.from('projects').insert(SEED_DATA.projects),
    supabase.from('payments').insert(SEED_DATA.payments),
    supabase.from('investments').insert(SEED_DATA.investments),
  ]);
  return SEED_DATA;
}

async function wipeAndInsert(next: AdminData): Promise<void> {
  const tables = ['leads', 'clients', 'projects', 'payments', 'investments'] as const;
  await Promise.all(
    tables.map((t) => supabase.from(t).delete().neq('id', '__none__')),
  );
  await Promise.all([
    supabase.from('leads').insert(next.leads),
    supabase.from('clients').insert(next.clients),
    supabase.from('projects').insert(next.projects),
    supabase.from('payments').insert(next.payments),
    supabase.from('investments').insert(next.investments),
  ]);
}

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AdminData>(EMPTY_DATA);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const loadedRef = useRef(false);

  useEffect(() => {
    // Only load once a session exists (RLS blocks anonymous reads), and
    // reload after sign-in so the login page → dashboard flow gets data.
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session || loadedRef.current) return;
      loadedRef.current = true;
      fetchAll()
        .then(async ({ data: d, staff: s }) => {
          setData(await seedIfEmpty(d));
          setStaff(s);
          setLoadError(null);
          setReady(true);
        })
        .catch((e: Error) => {
          console.error('[admin] initial load failed:', e.message);
          setLoadError(e.message);
          setReady(true);
        });
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const addStaff = useCallback<AdminStore['addStaff']>(async (input) => {
    const result = await callStaffApi('POST', input);
    if (!result.error && result.staff) {
      setStaff((s) => [result.staff!, ...s]);
    }
    return result.error;
  }, []);

  const deleteStaff = useCallback<AdminStore['deleteStaff']>(async (id) => {
    const result = await callStaffApi('DELETE', { id });
    if (!result.error) {
      setStaff((s) => s.filter((m) => m.id !== id));
      setData((d) => ({
        ...d,
        leads: d.leads.map((l) => (l.assignedTo === id ? { ...l, assignedTo: '' } : l)),
      }));
    }
    return result.error;
  }, []);

  const resetStaffPassword = useCallback<AdminStore['resetStaffPassword']>(async (id, password) => {
    const result = await callStaffApi('PATCH', { id, password });
    return result.error;
  }, []);

  const setStaffActive = useCallback<AdminStore['setStaffActive']>((id, active) => {
    setStaff((s) => s.map((m) => (m.id === id ? { ...m, active } : m)));
    supabase.from('staff').update({ active }).eq('id', id).then(logDbError('setStaffActive'));
  }, []);

  const addLead = useCallback<AdminStore['addLead']>((lead) => {
    const row: Lead = { ...lead, id: uid('lead'), createdAt: today(), updatedAt: today() };
    setData((d) => ({ ...d, leads: [row, ...d.leads] }));
    supabase.from('leads').insert(row).then(logDbError('addLead'));
  }, []);

  const addLeads = useCallback<AdminStore['addLeads']>((leads) => {
    const rows: Lead[] = leads.map((lead) => ({
      ...lead, id: uid('lead'), createdAt: today(), updatedAt: today(),
    }));
    if (rows.length === 0) return 0;
    setData((d) => ({ ...d, leads: [...rows, ...d.leads] }));
    supabase.from('leads').insert(rows).then(logDbError('addLeads'));
    return rows.length;
  }, []);

  const updateLead = useCallback<AdminStore['updateLead']>((id, patch) => {
    const full = { ...patch, updatedAt: today() };
    setData((d) => ({
      ...d,
      leads: d.leads.map((l) => (l.id === id ? { ...l, ...full } : l)),
    }));
    supabase.from('leads').update(full).eq('id', id).then(logDbError('updateLead'));
  }, []);

  const deleteLead = useCallback<AdminStore['deleteLead']>((id) => {
    setData((d) => ({ ...d, leads: d.leads.filter((l) => l.id !== id) }));
    supabase.from('leads').delete().eq('id', id).then(logDbError('deleteLead'));
  }, []);

  const convertLead = useCallback<AdminStore['convertLead']>((id) => {
    let newClientId: string | null = null;
    setData((d) => {
      const lead = d.leads.find((l) => l.id === id);
      if (!lead) return d;
      newClientId = uid('client');
      const client: Client = {
        id: newClientId,
        name: lead.name,
        company: lead.company,
        email: lead.email,
        phone: lead.phone,
        city: lead.city ?? '',
        status: 'active',
        leadId: lead.id,
        notes: `Converted from lead (${lead.serviceInterest}).`,
        createdAt: today(),
      };
      supabase.from('clients').insert(client).then(logDbError('convertLead:client'));
      supabase.from('leads').update({ status: 'won', updatedAt: today() }).eq('id', id)
        .then(logDbError('convertLead:lead'));
      return {
        ...d,
        leads: d.leads.map((l) => (l.id === id ? { ...l, status: 'won' as const, updatedAt: today() } : l)),
        clients: [client, ...d.clients],
      };
    });
    return newClientId;
  }, []);

  const addClient = useCallback<AdminStore['addClient']>((client) => {
    const row: Client = { ...client, id: uid('client'), createdAt: today() };
    setData((d) => ({ ...d, clients: [row, ...d.clients] }));
    supabase.from('clients').insert(row).then(logDbError('addClient'));
  }, []);

  const updateClient = useCallback<AdminStore['updateClient']>((id, patch) => {
    setData((d) => ({
      ...d,
      clients: d.clients.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
    supabase.from('clients').update(patch).eq('id', id).then(logDbError('updateClient'));
  }, []);

  const deleteClient = useCallback<AdminStore['deleteClient']>((id) => {
    setData((d) => ({ ...d, clients: d.clients.filter((c) => c.id !== id) }));
    supabase.from('clients').delete().eq('id', id).then(logDbError('deleteClient'));
  }, []);

  const addProject = useCallback<AdminStore['addProject']>((project) => {
    const row: Project = { ...project, id: uid('proj'), createdAt: today() };
    setData((d) => ({ ...d, projects: [row, ...d.projects] }));
    supabase.from('projects').insert(row).then(logDbError('addProject'));
  }, []);

  const updateProject = useCallback<AdminStore['updateProject']>((id, patch) => {
    setData((d) => ({
      ...d,
      projects: d.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
    supabase.from('projects').update(patch).eq('id', id).then(logDbError('updateProject'));
  }, []);

  const deleteProject = useCallback<AdminStore['deleteProject']>((id) => {
    setData((d) => ({
      ...d,
      projects: d.projects.filter((p) => p.id !== id),
      payments: d.payments.filter((p) => p.projectId !== id),
      investments: d.investments.filter((i) => i.projectId !== id),
    }));
    supabase.from('payments').delete().eq('projectId', id).then(logDbError('deleteProject:payments'));
    supabase.from('investments').delete().eq('projectId', id).then(logDbError('deleteProject:investments'));
    supabase.from('projects').delete().eq('id', id).then(logDbError('deleteProject'));
  }, []);

  const addPayment = useCallback<AdminStore['addPayment']>((payment) => {
    const row: Payment = { ...payment, id: uid('pay') };
    setData((d) => ({ ...d, payments: [row, ...d.payments] }));
    supabase.from('payments').insert(row).then(logDbError('addPayment'));
  }, []);

  const updatePayment = useCallback<AdminStore['updatePayment']>((id, patch) => {
    setData((d) => ({
      ...d,
      payments: d.payments.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
    supabase.from('payments').update(patch).eq('id', id).then(logDbError('updatePayment'));
  }, []);

  const deletePayment = useCallback<AdminStore['deletePayment']>((id) => {
    setData((d) => ({ ...d, payments: d.payments.filter((p) => p.id !== id) }));
    supabase.from('payments').delete().eq('id', id).then(logDbError('deletePayment'));
  }, []);

  const addInvestment = useCallback<AdminStore['addInvestment']>((investment) => {
    const row: Investment = { ...investment, id: uid('inv') };
    setData((d) => ({ ...d, investments: [row, ...d.investments] }));
    supabase.from('investments').insert(row).then(logDbError('addInvestment'));
  }, []);

  const updateInvestment = useCallback<AdminStore['updateInvestment']>((id, patch) => {
    setData((d) => ({
      ...d,
      investments: d.investments.map((i) => (i.id === id ? { ...i, ...patch } : i)),
    }));
    supabase.from('investments').update(patch).eq('id', id).then(logDbError('updateInvestment'));
  }, []);

  const deleteInvestment = useCallback<AdminStore['deleteInvestment']>((id) => {
    setData((d) => ({ ...d, investments: d.investments.filter((i) => i.id !== id) }));
    supabase.from('investments').delete().eq('id', id).then(logDbError('deleteInvestment'));
  }, []);

  const replaceAll = useCallback<AdminStore['replaceAll']>((next) => {
    setData(next);
    wipeAndInsert(next).catch((e: Error) => console.error('[admin] replaceAll failed:', e.message));
  }, []);

  const resetToSeed = useCallback(() => {
    setData(SEED_DATA);
    wipeAndInsert(SEED_DATA).catch((e: Error) => console.error('[admin] reset failed:', e.message));
  }, []);

  const store: AdminStore = {
    data, staff, ready, loadError,
    addStaff, deleteStaff, resetStaffPassword, setStaffActive,
    addLead, addLeads, updateLead, deleteLead, convertLead,
    addClient, updateClient, deleteClient,
    addProject, updateProject, deleteProject,
    addPayment, updatePayment, deletePayment,
    addInvestment, updateInvestment, deleteInvestment,
    replaceAll, resetToSeed,
  };

  return <AdminContext.Provider value={store}>{children}</AdminContext.Provider>;
}

export function useAdmin(): AdminStore {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider');
  return ctx;
}
