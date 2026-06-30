'use client';

import React, {
  createContext, useContext, useEffect, useState, useCallback, useRef,
} from 'react';
import type {
  AdminData, Lead, Client, Project, Payment, Investment, Staff, Quotation, Invoice, StaffRole,
  Task, TaskComment, TaskStatus, Campaign, Meeting, Requirement, RequirementVersionSnapshot,
  Bug, BugStatus, ClientUser, Deliverable, Ticket, TicketReply,
} from './types';
import { uid, pickAutoAssignee } from './types';
import { SEED_DATA } from './seed';
import { supabase } from '@/lib/supabase/client';

const EMPTY_DATA: AdminData = {
  leads: [], clients: [], projects: [], payments: [], investments: [],
  quotations: [], invoices: [], tasks: [], campaigns: [], meetings: [], requirements: [], bugs: [],
  deliverables: [], tickets: [],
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
  /** Client portal logins (separate from AdminData, same reason as staff) */
  clientUsers: ClientUser[];
  /** The signed-in user's own Staff profile (null until loaded / if signed out) */
  profile: Staff | null;
  /** False until the first Supabase fetch completes */
  ready: boolean;
  /** Set when the initial load failed (e.g. schema.sql not run yet) */
  loadError: string | null;

  /** Create a staff login. Resolves to an error message, or null on success. */
  addStaff: (input: { name: string; email: string; phone: string; password: string; role: StaffRole }) => Promise<string | null>;
  /** Delete a staff login and unassign their leads. */
  deleteStaff: (id: string) => Promise<string | null>;
  /** Reset a staff member's password. */
  resetStaffPassword: (id: string, password: string) => Promise<string | null>;
  /** Enable/disable a staff account (disabled staff can't pass RLS admin checks). */
  setStaffActive: (id: string, active: boolean) => void;
  /** Change a non-admin staff member's role. */
  setStaffRole: (id: string, role: StaffRole) => void;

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

  addQuotation: (quotation: Omit<Quotation, 'id' | 'createdAt' | 'sentAt' | 'respondedAt' | 'acceptanceToken' | 'status'>) => void;
  updateQuotation: (id: string, patch: Partial<Quotation>) => void;
  deleteQuotation: (id: string) => void;
  /** Marks the quotation sent and generates its client-facing acceptance token. */
  sendQuotation: (id: string) => void;
  /** Marks the quotation won and creates a Project from it. Returns the new project id. */
  acceptQuotation: (id: string) => string | null;
  rejectQuotation: (id: string) => void;

  addInvoice: (invoice: Omit<Invoice, 'id' | 'createdAt'>) => void;
  updateInvoice: (id: string, patch: Partial<Invoice>) => void;
  deleteInvoice: (id: string) => void;

  addTask: (task: Omit<Task, 'id' | 'comments' | 'createdAt' | 'updatedAt'>) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  /** Convenience wrapper over updateTask for kanban drag/status-select actions. */
  updateTaskStatus: (id: string, status: TaskStatus) => void;
  /** Appends a comment authored by the signed-in user (`profile`). */
  addTaskComment: (taskId: string, text: string) => void;

  addCampaign: (campaign: Omit<Campaign, 'id' | 'createdAt'>) => void;
  updateCampaign: (id: string, patch: Partial<Campaign>) => void;
  /** Deletes the campaign and unlinks any leads/investments that referenced it. */
  deleteCampaign: (id: string) => void;

  addMeeting: (meeting: Omit<Meeting, 'id' | 'createdAt'>) => void;
  updateMeeting: (id: string, patch: Partial<Meeting>) => void;
  deleteMeeting: (id: string) => void;

  /** Creates a draft requirement doc and returns its new id (for navigating to the detail page). */
  addRequirement: (input: { leadId: string; projectId: string; title: string; content: string }) => string;
  updateRequirementContent: (id: string, patch: Partial<Pick<Requirement, 'title' | 'content' | 'leadId' | 'projectId'>>) => void;
  /** Marks the current version 'sent' and generates its public approval token. */
  sendRequirementForApproval: (id: string) => void;
  /** Snapshots the current (resolved) version into history and starts a new draft version. */
  reviseRequirement: (id: string, newContent: string) => void;
  deleteRequirement: (id: string) => void;

  addBug: (bug: Omit<Bug, 'id' | 'createdAt' | 'resolvedAt'>) => void;
  updateBug: (id: string, patch: Partial<Bug>) => void;
  /** Convenience wrapper over updateBug that also sets/clears resolvedAt. */
  updateBugStatus: (id: string, status: BugStatus) => void;
  deleteBug: (id: string) => void;

  /** Create a client's /portal login. Resolves to an error message, or null on success. */
  inviteClientUser: (input: { clientId: string; email: string; password: string }) => Promise<string | null>;
  /** Reset a client user's password. */
  resetClientUserPassword: (id: string, password: string) => Promise<string | null>;
  /** Revoke a client's portal login entirely. */
  revokeClientUser: (id: string) => Promise<string | null>;

  addDeliverable: (deliverable: Omit<Deliverable, 'id' | 'createdAt' | 'submittedAt' | 'respondedAt' | 'clientNote'>) => void;
  updateDeliverable: (id: string, patch: Partial<Deliverable>) => void;
  deleteDeliverable: (id: string) => void;

  addTicket: (ticket: Omit<Ticket, 'id' | 'replies' | 'createdAt' | 'updatedAt'>) => void;
  updateTicket: (id: string, patch: Partial<Ticket>) => void;
  /** Appends a staff-authored reply (uses `profile`). */
  addTicketReply: (ticketId: string, text: string) => void;
  deleteTicket: (id: string) => void;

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

async function fetchAll(): Promise<{ data: AdminData; staff: Staff[]; clientUsers: ClientUser[] }> {
  const [leads, clients, projects, payments, investments, quotations, invoices, tasks, campaigns, meetings, requirements, bugs, deliverables, tickets, staff, clientUsers] = await Promise.all([
    supabase.from('leads').select('*').order('createdAt', { ascending: false }),
    supabase.from('clients').select('*').order('createdAt', { ascending: false }),
    supabase.from('projects').select('*').order('createdAt', { ascending: false }),
    supabase.from('payments').select('*').order('date', { ascending: false }),
    supabase.from('investments').select('*').order('date', { ascending: false }),
    supabase.from('quotations').select('*').order('createdAt', { ascending: false }),
    supabase.from('invoices').select('*').order('createdAt', { ascending: false }),
    supabase.from('tasks').select('*').order('createdAt', { ascending: false }),
    supabase.from('campaigns').select('*').order('createdAt', { ascending: false }),
    supabase.from('meetings').select('*').order('date', { ascending: false }),
    supabase.from('requirements').select('*').order('createdAt', { ascending: false }),
    supabase.from('bugs').select('*').order('createdAt', { ascending: false }),
    supabase.from('deliverables').select('*').order('createdAt', { ascending: false }),
    supabase.from('tickets').select('*').order('createdAt', { ascending: false }),
    supabase.from('staff').select('*').order('createdAt', { ascending: false }),
    supabase.from('client_users').select('*').order('createdAt', { ascending: false }),
  ]);
  const firstError = [leads, clients, projects, payments, investments, quotations, invoices, tasks, campaigns, meetings, requirements, bugs, deliverables, tickets, staff, clientUsers]
    .find((r) => r.error)?.error;
  if (firstError) throw new Error(firstError.message);
  return {
    data: {
      leads: (leads.data ?? []) as Lead[],
      clients: (clients.data ?? []) as Client[],
      projects: (projects.data ?? []) as Project[],
      payments: (payments.data ?? []) as Payment[],
      investments: (investments.data ?? []) as Investment[],
      quotations: (quotations.data ?? []) as Quotation[],
      invoices: (invoices.data ?? []) as Invoice[],
      tasks: (tasks.data ?? []) as Task[],
      campaigns: (campaigns.data ?? []) as Campaign[],
      meetings: (meetings.data ?? []) as Meeting[],
      requirements: (requirements.data ?? []) as Requirement[],
      bugs: (bugs.data ?? []) as Bug[],
      deliverables: (deliverables.data ?? []) as Deliverable[],
      tickets: (tickets.data ?? []) as Ticket[],
    },
    staff: (staff.data ?? []) as Staff[],
    clientUsers: (clientUsers.data ?? []) as ClientUser[],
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

async function callClientUserApi(method: 'POST' | 'PATCH' | 'DELETE', body: unknown): Promise<{ error: string | null; clientUser?: ClientUser }> {
  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) return { error: 'Not signed in.' };
  try {
    const res = await fetch('/api/admin/client-users', {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return { error: (json as { error?: string }).error ?? 'Request failed' };
    return { error: null, clientUser: (json as { clientUser?: ClientUser }).clientUser };
  } catch {
    return { error: 'Network error — could not reach the server.' };
  }
}

async function seedIfEmpty(data: AdminData): Promise<AdminData> {
  const isEmpty = data.leads.length === 0 && data.clients.length === 0
    && data.projects.length === 0 && data.payments.length === 0
    && data.investments.length === 0 && data.quotations.length === 0
    && data.invoices.length === 0 && data.tasks.length === 0 && data.campaigns.length === 0
    && data.meetings.length === 0 && data.requirements.length === 0 && data.bugs.length === 0
    && data.deliverables.length === 0 && data.tickets.length === 0;
  if (!isEmpty) return data;
  await Promise.all([
    supabase.from('leads').insert(SEED_DATA.leads),
    supabase.from('clients').insert(SEED_DATA.clients),
    supabase.from('projects').insert(SEED_DATA.projects),
    supabase.from('payments').insert(SEED_DATA.payments),
    supabase.from('investments').insert(SEED_DATA.investments),
    supabase.from('quotations').insert(SEED_DATA.quotations),
    supabase.from('invoices').insert(SEED_DATA.invoices),
    supabase.from('tasks').insert(SEED_DATA.tasks),
    supabase.from('campaigns').insert(SEED_DATA.campaigns),
    supabase.from('meetings').insert(SEED_DATA.meetings),
    supabase.from('requirements').insert(SEED_DATA.requirements),
    supabase.from('bugs').insert(SEED_DATA.bugs),
    supabase.from('deliverables').insert(SEED_DATA.deliverables),
    supabase.from('tickets').insert(SEED_DATA.tickets),
  ]);
  return SEED_DATA;
}

async function wipeAndInsert(next: AdminData): Promise<void> {
  const tables = [
    'leads', 'clients', 'projects', 'payments', 'investments', 'quotations', 'invoices',
    'tasks', 'campaigns', 'meetings', 'requirements', 'bugs', 'deliverables', 'tickets',
  ] as const;
  await Promise.all(
    tables.map((t) => supabase.from(t).delete().neq('id', '__none__')),
  );
  await Promise.all([
    supabase.from('leads').insert(next.leads),
    supabase.from('clients').insert(next.clients),
    supabase.from('projects').insert(next.projects),
    supabase.from('payments').insert(next.payments),
    supabase.from('investments').insert(next.investments),
    supabase.from('quotations').insert(next.quotations),
    supabase.from('invoices').insert(next.invoices),
    supabase.from('tasks').insert(next.tasks),
    supabase.from('campaigns').insert(next.campaigns),
    supabase.from('meetings').insert(next.meetings),
    supabase.from('requirements').insert(next.requirements),
    supabase.from('bugs').insert(next.bugs),
    supabase.from('deliverables').insert(next.deliverables),
    supabase.from('tickets').insert(next.tickets),
  ]);
}

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AdminData>(EMPTY_DATA);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [clientUsers, setClientUsers] = useState<ClientUser[]>([]);
  const [profile, setProfile] = useState<Staff | null>(null);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const loadedRef = useRef(false);

  useEffect(() => {
    // Only load once a session exists (RLS blocks anonymous reads), and
    // reload after sign-in so the login page → dashboard flow gets data.
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session || loadedRef.current) return;
      loadedRef.current = true;
      Promise.all([fetchAll(), fetchMyProfile()])
        .then(async ([{ data: d, staff: s, clientUsers: cu }, p]) => {
          setData(await seedIfEmpty(d));
          setStaff(s);
          setClientUsers(cu);
          setProfile(p);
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

  const setStaffRole = useCallback<AdminStore['setStaffRole']>((id, role) => {
    setStaff((s) => s.map((m) => (m.id === id ? { ...m, role } : m)));
    supabase.from('staff').update({ role }).eq('id', id).then(logDbError('setStaffRole'));
  }, []);

  const addLead = useCallback<AdminStore['addLead']>((lead) => {
    setData((d) => {
      const assignedTo = lead.assignedTo || pickAutoAssignee(staff, d.leads);
      const row: Lead = { ...lead, assignedTo, id: uid('lead'), createdAt: today(), updatedAt: today() };
      supabase.from('leads').insert(row).then(logDbError('addLead'));
      return { ...d, leads: [row, ...d.leads] };
    });
  }, [staff]);

  const addLeads = useCallback<AdminStore['addLeads']>((leads) => {
    let count = 0;
    setData((d) => {
      if (leads.length === 0) return d;
      const existing = [...d.leads];
      const rows: Lead[] = leads.map((lead) => {
        const assignedTo = lead.assignedTo || pickAutoAssignee(staff, existing);
        const row: Lead = { ...lead, assignedTo, id: uid('lead'), createdAt: today(), updatedAt: today() };
        existing.push(row); // counts toward load-balancing for the rest of this batch
        return row;
      });
      count = rows.length;
      supabase.from('leads').insert(rows).then(logDbError('addLeads'));
      return { ...d, leads: [...rows, ...d.leads] };
    });
    return count;
  }, [staff]);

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

  const addQuotation = useCallback<AdminStore['addQuotation']>((quotation) => {
    const row: Quotation = {
      ...quotation, id: uid('quote'), status: 'draft',
      acceptanceToken: '', createdAt: today(), sentAt: '', respondedAt: '',
    };
    setData((d) => ({ ...d, quotations: [row, ...d.quotations] }));
    supabase.from('quotations').insert(row).then(logDbError('addQuotation'));
  }, []);

  const updateQuotation = useCallback<AdminStore['updateQuotation']>((id, patch) => {
    setData((d) => ({
      ...d,
      quotations: d.quotations.map((q) => (q.id === id ? { ...q, ...patch } : q)),
    }));
    supabase.from('quotations').update(patch).eq('id', id).then(logDbError('updateQuotation'));
  }, []);

  const deleteQuotation = useCallback<AdminStore['deleteQuotation']>((id) => {
    setData((d) => ({ ...d, quotations: d.quotations.filter((q) => q.id !== id) }));
    supabase.from('quotations').delete().eq('id', id).then(logDbError('deleteQuotation'));
  }, []);

  const sendQuotation = useCallback<AdminStore['sendQuotation']>((id) => {
    const patch = { status: 'sent' as const, acceptanceToken: uid('tok'), sentAt: today() };
    setData((d) => ({
      ...d,
      quotations: d.quotations.map((q) => (q.id === id ? { ...q, ...patch } : q)),
    }));
    supabase.from('quotations').update(patch).eq('id', id).then(logDbError('sendQuotation'));
  }, []);

  const acceptQuotation = useCallback<AdminStore['acceptQuotation']>((id) => {
    let newProjectId: string | null = null;
    setData((d) => {
      const quote = d.quotations.find((q) => q.id === id);
      if (!quote) return d;
      const client = quote.clientId ? d.clients.find((c) => c.id === quote.clientId) : undefined;
      const lead = d.leads.find((l) => l.id === quote.leadId);
      newProjectId = uid('proj');
      const project: Project = {
        id: newProjectId,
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
      const patch = { status: 'accepted' as const, respondedAt: today(), projectId: newProjectId };
      supabase.from('projects').insert(project).then(logDbError('acceptQuotation:project'));
      supabase.from('quotations').update(patch).eq('id', id).then(logDbError('acceptQuotation:quote'));
      return {
        ...d,
        projects: [project, ...d.projects],
        quotations: d.quotations.map((q) => (q.id === id ? { ...q, ...patch } : q)),
      };
    });
    return newProjectId;
  }, []);

  const rejectQuotation = useCallback<AdminStore['rejectQuotation']>((id) => {
    const patch = { status: 'rejected' as const, respondedAt: today() };
    setData((d) => ({
      ...d,
      quotations: d.quotations.map((q) => (q.id === id ? { ...q, ...patch } : q)),
    }));
    supabase.from('quotations').update(patch).eq('id', id).then(logDbError('rejectQuotation'));
  }, []);

  const addInvoice = useCallback<AdminStore['addInvoice']>((invoice) => {
    const row: Invoice = { ...invoice, id: uid('invoice'), createdAt: today() };
    setData((d) => ({ ...d, invoices: [row, ...d.invoices] }));
    supabase.from('invoices').insert(row).then(logDbError('addInvoice'));
  }, []);

  const updateInvoice = useCallback<AdminStore['updateInvoice']>((id, patch) => {
    setData((d) => ({
      ...d,
      invoices: d.invoices.map((i) => (i.id === id ? { ...i, ...patch } : i)),
    }));
    supabase.from('invoices').update(patch).eq('id', id).then(logDbError('updateInvoice'));
  }, []);

  const deleteInvoice = useCallback<AdminStore['deleteInvoice']>((id) => {
    setData((d) => ({ ...d, invoices: d.invoices.filter((i) => i.id !== id) }));
    supabase.from('invoices').delete().eq('id', id).then(logDbError('deleteInvoice'));
  }, []);

  const addTask = useCallback<AdminStore['addTask']>((task) => {
    const row: Task = { ...task, id: uid('task'), comments: [], createdAt: today(), updatedAt: today() };
    setData((d) => ({ ...d, tasks: [row, ...d.tasks] }));
    supabase.from('tasks').insert(row).then(logDbError('addTask'));
  }, []);

  const updateTask = useCallback<AdminStore['updateTask']>((id, patch) => {
    const full = { ...patch, updatedAt: today() };
    setData((d) => ({
      ...d,
      tasks: d.tasks.map((t) => (t.id === id ? { ...t, ...full } : t)),
    }));
    supabase.from('tasks').update(full).eq('id', id).then(logDbError('updateTask'));
  }, []);

  const deleteTask = useCallback<AdminStore['deleteTask']>((id) => {
    setData((d) => ({ ...d, tasks: d.tasks.filter((t) => t.id !== id) }));
    supabase.from('tasks').delete().eq('id', id).then(logDbError('deleteTask'));
  }, []);

  const updateTaskStatus = useCallback<AdminStore['updateTaskStatus']>((id, status) => {
    updateTask(id, { status });
  }, [updateTask]);

  const addTaskComment = useCallback<AdminStore['addTaskComment']>((taskId, text) => {
    if (!profile || !text.trim()) return;
    const comment: TaskComment = {
      id: uid('comment'), authorId: profile.id, authorName: profile.name,
      text: text.trim(), createdAt: new Date().toISOString(),
    };
    setData((d) => {
      const task = d.tasks.find((t) => t.id === taskId);
      if (!task) return d;
      const comments = [...task.comments, comment];
      supabase.from('tasks').update({ comments, updatedAt: today() }).eq('id', taskId)
        .then(logDbError('addTaskComment'));
      return {
        ...d,
        tasks: d.tasks.map((t) => (t.id === taskId ? { ...t, comments, updatedAt: today() } : t)),
      };
    });
  }, [profile]);

  const addCampaign = useCallback<AdminStore['addCampaign']>((campaign) => {
    const row: Campaign = { ...campaign, id: uid('campaign'), createdAt: today() };
    setData((d) => ({ ...d, campaigns: [row, ...d.campaigns] }));
    supabase.from('campaigns').insert(row).then(logDbError('addCampaign'));
  }, []);

  const updateCampaign = useCallback<AdminStore['updateCampaign']>((id, patch) => {
    setData((d) => ({
      ...d,
      campaigns: d.campaigns.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
    supabase.from('campaigns').update(patch).eq('id', id).then(logDbError('updateCampaign'));
  }, []);

  const deleteCampaign = useCallback<AdminStore['deleteCampaign']>((id) => {
    setData((d) => ({
      ...d,
      campaigns: d.campaigns.filter((c) => c.id !== id),
      leads: d.leads.map((l) => (l.campaignId === id ? { ...l, campaignId: '' } : l)),
      investments: d.investments.map((i) => (i.campaignId === id ? { ...i, campaignId: '' } : i)),
    }));
    supabase.from('leads').update({ campaignId: '' }).eq('campaignId', id).then(logDbError('deleteCampaign:leads'));
    supabase.from('investments').update({ campaignId: '' }).eq('campaignId', id).then(logDbError('deleteCampaign:investments'));
    supabase.from('campaigns').delete().eq('id', id).then(logDbError('deleteCampaign'));
  }, []);

  const addMeeting = useCallback<AdminStore['addMeeting']>((meeting) => {
    const row: Meeting = { ...meeting, id: uid('meeting'), createdAt: today() };
    setData((d) => ({ ...d, meetings: [row, ...d.meetings] }));
    supabase.from('meetings').insert(row).then(logDbError('addMeeting'));
  }, []);

  const updateMeeting = useCallback<AdminStore['updateMeeting']>((id, patch) => {
    setData((d) => ({
      ...d,
      meetings: d.meetings.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
    supabase.from('meetings').update(patch).eq('id', id).then(logDbError('updateMeeting'));
  }, []);

  const deleteMeeting = useCallback<AdminStore['deleteMeeting']>((id) => {
    setData((d) => ({ ...d, meetings: d.meetings.filter((m) => m.id !== id) }));
    supabase.from('meetings').delete().eq('id', id).then(logDbError('deleteMeeting'));
  }, []);

  const addRequirement = useCallback<AdminStore['addRequirement']>((input) => {
    const row: Requirement = {
      ...input, id: uid('req'), versionNumber: 1, status: 'draft',
      approvalToken: '', clientNote: '', sentAt: '', respondedAt: '', history: [],
      createdAt: today(), updatedAt: today(),
    };
    setData((d) => ({ ...d, requirements: [row, ...d.requirements] }));
    supabase.from('requirements').insert(row).then(logDbError('addRequirement'));
    return row.id;
  }, []);

  const updateRequirementContent = useCallback<AdminStore['updateRequirementContent']>((id, patch) => {
    const full = { ...patch, updatedAt: today() };
    setData((d) => ({
      ...d,
      requirements: d.requirements.map((r) => (r.id === id ? { ...r, ...full } : r)),
    }));
    supabase.from('requirements').update(full).eq('id', id).then(logDbError('updateRequirementContent'));
  }, []);

  const sendRequirementForApproval = useCallback<AdminStore['sendRequirementForApproval']>((id) => {
    const patch = { status: 'sent' as const, approvalToken: uid('tok'), sentAt: today(), updatedAt: today() };
    setData((d) => ({
      ...d,
      requirements: d.requirements.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
    supabase.from('requirements').update(patch).eq('id', id).then(logDbError('sendRequirementForApproval'));
  }, []);

  const reviseRequirement = useCallback<AdminStore['reviseRequirement']>((id, newContent) => {
    setData((d) => {
      const req = d.requirements.find((r) => r.id === id);
      if (!req) return d;
      const snapshot: RequirementVersionSnapshot = {
        versionNumber: req.versionNumber, content: req.content, status: req.status,
        clientNote: req.clientNote, sentAt: req.sentAt, respondedAt: req.respondedAt,
        createdAt: req.createdAt,
      };
      const patch = {
        content: newContent, versionNumber: req.versionNumber + 1, status: 'draft' as const,
        approvalToken: '', clientNote: '', sentAt: '', respondedAt: '',
        history: [snapshot, ...req.history], updatedAt: today(),
      };
      supabase.from('requirements').update(patch).eq('id', id).then(logDbError('reviseRequirement'));
      return {
        ...d,
        requirements: d.requirements.map((r) => (r.id === id ? { ...r, ...patch } : r)),
      };
    });
  }, []);

  const deleteRequirement = useCallback<AdminStore['deleteRequirement']>((id) => {
    setData((d) => ({ ...d, requirements: d.requirements.filter((r) => r.id !== id) }));
    supabase.from('requirements').delete().eq('id', id).then(logDbError('deleteRequirement'));
  }, []);

  const addBug = useCallback<AdminStore['addBug']>((bug) => {
    const row: Bug = { ...bug, id: uid('bug'), createdAt: today(), resolvedAt: '' };
    setData((d) => ({ ...d, bugs: [row, ...d.bugs] }));
    supabase.from('bugs').insert(row).then(logDbError('addBug'));
  }, []);

  const updateBug = useCallback<AdminStore['updateBug']>((id, patch) => {
    setData((d) => ({
      ...d,
      bugs: d.bugs.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
    supabase.from('bugs').update(patch).eq('id', id).then(logDbError('updateBug'));
  }, []);

  const updateBugStatus = useCallback<AdminStore['updateBugStatus']>((id, status) => {
    updateBug(id, { status, resolvedAt: status === 'client-approved' ? today() : '' });
  }, [updateBug]);

  const deleteBug = useCallback<AdminStore['deleteBug']>((id) => {
    setData((d) => ({ ...d, bugs: d.bugs.filter((b) => b.id !== id) }));
    supabase.from('bugs').delete().eq('id', id).then(logDbError('deleteBug'));
  }, []);

  const inviteClientUser = useCallback<AdminStore['inviteClientUser']>(async (input) => {
    const result = await callClientUserApi('POST', input);
    if (!result.error && result.clientUser) {
      setClientUsers((cu) => [result.clientUser!, ...cu]);
    }
    return result.error;
  }, []);

  const resetClientUserPassword = useCallback<AdminStore['resetClientUserPassword']>(async (id, password) => {
    const result = await callClientUserApi('PATCH', { id, password });
    return result.error;
  }, []);

  const revokeClientUser = useCallback<AdminStore['revokeClientUser']>(async (id) => {
    const result = await callClientUserApi('DELETE', { id });
    if (!result.error) {
      setClientUsers((cu) => cu.filter((c) => c.id !== id));
    }
    return result.error;
  }, []);

  const addDeliverable = useCallback<AdminStore['addDeliverable']>((deliverable) => {
    const row: Deliverable = {
      ...deliverable, id: uid('deliverable'), clientNote: '', submittedAt: '', respondedAt: '', createdAt: today(),
    };
    setData((d) => ({ ...d, deliverables: [row, ...d.deliverables] }));
    supabase.from('deliverables').insert(row).then(logDbError('addDeliverable'));
  }, []);

  const updateDeliverable = useCallback<AdminStore['updateDeliverable']>((id, patch) => {
    setData((d) => ({
      ...d,
      deliverables: d.deliverables.map((x) => (x.id === id ? { ...x, ...patch } : x)),
    }));
    supabase.from('deliverables').update(patch).eq('id', id).then(logDbError('updateDeliverable'));
  }, []);

  const deleteDeliverable = useCallback<AdminStore['deleteDeliverable']>((id) => {
    setData((d) => ({ ...d, deliverables: d.deliverables.filter((x) => x.id !== id) }));
    supabase.from('deliverables').delete().eq('id', id).then(logDbError('deleteDeliverable'));
  }, []);

  const addTicket = useCallback<AdminStore['addTicket']>((ticket) => {
    const row: Ticket = { ...ticket, id: uid('ticket'), replies: [], createdAt: today(), updatedAt: today() };
    setData((d) => ({ ...d, tickets: [row, ...d.tickets] }));
    supabase.from('tickets').insert(row).then(logDbError('addTicket'));
  }, []);

  const updateTicket = useCallback<AdminStore['updateTicket']>((id, patch) => {
    const full = { ...patch, updatedAt: today() };
    setData((d) => ({
      ...d,
      tickets: d.tickets.map((t) => (t.id === id ? { ...t, ...full } : t)),
    }));
    supabase.from('tickets').update(full).eq('id', id).then(logDbError('updateTicket'));
  }, []);

  const addTicketReply = useCallback<AdminStore['addTicketReply']>((ticketId, text) => {
    if (!profile || !text.trim()) return;
    const reply: TicketReply = {
      id: uid('reply'), authorId: profile.id, authorName: profile.name, authorType: 'staff',
      text: text.trim(), createdAt: new Date().toISOString(),
    };
    setData((d) => {
      const ticket = d.tickets.find((t) => t.id === ticketId);
      if (!ticket) return d;
      const replies = [...ticket.replies, reply];
      supabase.from('tickets').update({ replies, updatedAt: today() }).eq('id', ticketId)
        .then(logDbError('addTicketReply'));
      return {
        ...d,
        tickets: d.tickets.map((t) => (t.id === ticketId ? { ...t, replies, updatedAt: today() } : t)),
      };
    });
  }, [profile]);

  const deleteTicket = useCallback<AdminStore['deleteTicket']>((id) => {
    setData((d) => ({ ...d, tickets: d.tickets.filter((t) => t.id !== id) }));
    supabase.from('tickets').delete().eq('id', id).then(logDbError('deleteTicket'));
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
    data, staff, clientUsers, profile, ready, loadError,
    addStaff, deleteStaff, resetStaffPassword, setStaffActive, setStaffRole,
    addLead, addLeads, updateLead, deleteLead, convertLead,
    addClient, updateClient, deleteClient,
    addProject, updateProject, deleteProject,
    addPayment, updatePayment, deletePayment,
    addInvestment, updateInvestment, deleteInvestment,
    addQuotation, updateQuotation, deleteQuotation, sendQuotation, acceptQuotation, rejectQuotation,
    addInvoice, updateInvoice, deleteInvoice,
    addTask, updateTask, deleteTask, updateTaskStatus, addTaskComment,
    addCampaign, updateCampaign, deleteCampaign,
    addMeeting, updateMeeting, deleteMeeting,
    addRequirement, updateRequirementContent, sendRequirementForApproval, reviseRequirement, deleteRequirement,
    addBug, updateBug, updateBugStatus, deleteBug,
    inviteClientUser, resetClientUserPassword, revokeClientUser,
    addDeliverable, updateDeliverable, deleteDeliverable,
    addTicket, updateTicket, addTicketReply, deleteTicket,
    replaceAll, resetToSeed,
  };

  return <AdminContext.Provider value={store}>{children}</AdminContext.Provider>;
}

export function useAdmin(): AdminStore {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider');
  return ctx;
}
