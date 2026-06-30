'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import type { ClientUser, Client, Project, Invoice, Deliverable, Ticket, TicketReply } from '@/lib/admin/types';
import { uid } from '@/lib/admin/types';
import { supabase } from '@/lib/supabase/client';

// ─── Auth (Supabase Auth — same project as staff, different profile table) ───

export async function portalLogin(email: string, password: string): Promise<boolean> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  return !error;
}

export async function portalLogout(): Promise<void> {
  await supabase.auth.signOut();
}

/** The signed-in user's client_users profile (null when signed out or not a client). */
export async function fetchMyClientProfile(): Promise<ClientUser | null> {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return null;
  const { data } = await supabase
    .from('client_users')
    .select('*')
    .eq('id', userData.user.id)
    .maybeSingle();
  return (data as ClientUser | null) ?? null;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function logDbError(op: string) {
  return ({ error }: { error: { message: string } | null }) => {
    if (error) console.error(`[portal] ${op} failed:`, error.message);
  };
}

interface PortalStore {
  /** The signed-in user's client_users profile (null if signed out, or if this auth user isn't a client). */
  profile: ClientUser | null;
  client: Client | null;
  projects: Project[];
  invoices: Invoice[];
  deliverables: Deliverable[];
  tickets: Ticket[];
  ready: boolean;
  loadError: string | null;

  /** Client approves or requests changes on a deliverable the team marked 'submitted'. */
  respondToDeliverable: (id: string, status: 'approved' | 'changes-requested', clientNote: string) => void;
  addTicket: (input: { projectId: string; subject: string; description: string }) => void;
  /** Appends a client-authored reply. */
  addTicketReply: (ticketId: string, text: string) => void;
}

const PortalContext = createContext<PortalStore | null>(null);

async function fetchPortalData(): Promise<{
  profile: ClientUser | null; client: Client | null;
  projects: Project[]; invoices: Invoice[]; deliverables: Deliverable[]; tickets: Ticket[];
}> {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return { profile: null, client: null, projects: [], invoices: [], deliverables: [], tickets: [] };

  const { data: profileRow } = await supabase
    .from('client_users').select('*').eq('id', userData.user.id).maybeSingle();
  const profile = (profileRow as ClientUser | null) ?? null;
  if (!profile) return { profile: null, client: null, projects: [], invoices: [], deliverables: [], tickets: [] };

  const [clientRes, projectsRes, invoicesRes, deliverablesRes, ticketsRes] = await Promise.all([
    supabase.from('clients').select('*').eq('id', profile.clientId).maybeSingle(),
    supabase.from('projects').select('*').order('createdAt', { ascending: false }),
    supabase.from('invoices').select('*').order('createdAt', { ascending: false }),
    supabase.from('deliverables').select('*').order('createdAt', { ascending: false }),
    supabase.from('tickets').select('*').order('createdAt', { ascending: false }),
  ]);
  const firstError = [clientRes, projectsRes, invoicesRes, deliverablesRes, ticketsRes].find((r) => r.error)?.error;
  if (firstError) throw new Error(firstError.message);

  return {
    profile,
    client: (clientRes.data as Client | null) ?? null,
    projects: (projectsRes.data ?? []) as Project[],
    invoices: (invoicesRes.data ?? []) as Invoice[],
    deliverables: (deliverablesRes.data ?? []) as Deliverable[],
    tickets: (ticketsRes.data ?? []) as Ticket[],
  };
}

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<ClientUser | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [deliverables, setDeliverables] = useState<Deliverable[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const loadedRef = useRef(false);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session || loadedRef.current) return;
      loadedRef.current = true;
      fetchPortalData()
        .then((d) => {
          setProfile(d.profile);
          setClient(d.client);
          setProjects(d.projects);
          setInvoices(d.invoices);
          setDeliverables(d.deliverables);
          setTickets(d.tickets);
          setLoadError(null);
          setReady(true);
        })
        .catch((e: Error) => {
          console.error('[portal] initial load failed:', e.message);
          setLoadError(e.message);
          setReady(true);
        });
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const respondToDeliverable = useCallback<PortalStore['respondToDeliverable']>((id, status, clientNote) => {
    const patch = { status, clientNote, respondedAt: today() };
    setDeliverables((ds) => ds.map((d) => (d.id === id ? { ...d, ...patch } : d)));
    supabase.from('deliverables').update(patch).eq('id', id).then(logDbError('respondToDeliverable'));
  }, []);

  const addTicket = useCallback<PortalStore['addTicket']>((input) => {
    if (!profile) return;
    const row: Ticket = {
      id: uid('ticket'), clientId: profile.clientId, projectId: input.projectId,
      subject: input.subject, description: input.description, status: 'open',
      replies: [], createdAt: today(), updatedAt: today(),
    };
    setTickets((ts) => [row, ...ts]);
    supabase.from('tickets').insert(row).then(logDbError('addTicket'));
  }, [profile]);

  const addTicketReply = useCallback<PortalStore['addTicketReply']>((ticketId, text) => {
    if (!profile || !text.trim()) return;
    const reply: TicketReply = {
      id: uid('reply'), authorId: profile.id, authorName: client?.name ?? profile.email, authorType: 'client',
      text: text.trim(), createdAt: new Date().toISOString(),
    };
    setTickets((ts) => {
      const ticket = ts.find((t) => t.id === ticketId);
      if (!ticket) return ts;
      const replies = [...ticket.replies, reply];
      supabase.from('tickets').update({ replies, updatedAt: today() }).eq('id', ticketId)
        .then(logDbError('addTicketReply'));
      return ts.map((t) => (t.id === ticketId ? { ...t, replies, updatedAt: today() } : t));
    });
  }, [profile, client]);

  const store: PortalStore = {
    profile, client, projects, invoices, deliverables, tickets, ready, loadError,
    respondToDeliverable, addTicket, addTicketReply,
  };

  return <PortalContext.Provider value={store}>{children}</PortalContext.Provider>;
}

export function usePortal(): PortalStore {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used within PortalProvider');
  return ctx;
}
