// ─── Admin data model ────────────────────────────────────────────────────────
// Single source of truth for every entity the admin panel manages.
// Persistence is localStorage today; keep these JSON-serializable so a real
// API/DB can be swapped in behind the store later.

export type LeadStatus =
  | 'new'
  | 'contacted'
  | 'qualified'
  | 'proposal'
  | 'won'
  | 'lost';

export type LeadSource =
  | 'website'
  | 'referral'
  | 'linkedin'
  | 'cold-outreach'
  | 'event'
  | 'other';

export type FollowUpOutcome =
  | 'connected'
  | 'not-reachable'
  | 'not-available'
  | 'callback-requested'
  | 'meeting-scheduled'
  | 'no-response';

/** One follow-up attempt logged against a lead. */
export interface FollowUp {
  id: string;
  date: string; // ISO date of the attempt
  outcome: FollowUpOutcome;
  note: string;
}

export interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  source: LeadSource;
  status: LeadStatus;
  /** Estimated deal value in INR */
  estimatedValue: number;
  serviceInterest: string;
  notes: string;
  /** Next scheduled follow-up ('' = none scheduled) */
  nextFollowUpDate: string;
  /** Follow-up history, newest first */
  followUps: FollowUp[];
  /** Staff id (auth uid) this lead is assigned to; '' = unassigned */
  assignedTo?: string;

  // Outreach / prospect-list fields (all optional — used by CSV imports).
  address?: string;
  city?: string;
  district?: string;
  state?: string;
  pincode?: string;
  altPhone?: string;
  whatsapp?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  linkedinUrl?: string;
  youtubeUrl?: string;
  googleMapsUrl?: string;
  googleBusinessUrl?: string;
  reviewCount?: string;
  rating?: string;
  sourceUrl?: string;
  dateCollected?: string;
  websiteStatus?: string;

  createdAt: string; // ISO date
  updatedAt: string;
}

export type ClientStatus = 'active' | 'inactive' | 'prospect';

export interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  city: string;
  status: ClientStatus;
  /** Lead this client was converted from, if any */
  leadId?: string;
  notes: string;
  createdAt: string;
}

export type ProjectStatus =
  | 'planning'
  | 'in-progress'
  | 'on-hold'
  | 'completed'
  | 'cancelled';

export interface Project {
  id: string;
  name: string;
  clientId: string;
  service: string;
  status: ProjectStatus;
  /** Total contract value in INR */
  budget: number;
  /** 0–100 */
  progress: number;
  startDate: string;
  endDate: string;
  description: string;
  createdAt: string;
}

export type PaymentStatus = 'paid' | 'pending' | 'overdue';

/** A revenue entry — an invoice/payment received against a project. */
export interface Payment {
  id: string;
  projectId: string;
  clientId: string;
  invoiceNo: string;
  amount: number;
  status: PaymentStatus;
  date: string;
  note: string;
}

export type InvestmentCategory =
  | 'salaries'
  | 'infrastructure'
  | 'software-licenses'
  | 'marketing'
  | 'outsourcing'
  | 'equipment'
  | 'office'
  | 'other';

/** An investment/expense entry. projectId empty = company-level overhead. */
export interface Investment {
  id: string;
  /** Empty string for company-level (non-project) investments */
  projectId: string;
  category: InvestmentCategory;
  amount: number;
  date: string;
  description: string;
}

export interface AdminData {
  leads: Lead[];
  clients: Client[];
  projects: Project[];
  payments: Payment[];
  investments: Investment[];
}

/** A team member with their own Supabase Auth login. Not part of backups. */
export interface Staff {
  id: string; // auth user id (uuid)
  name: string;
  email: string;
  phone: string;
  role: 'admin' | 'staff';
  active: boolean;
  createdAt: string;
}

// ─── Display labels ──────────────────────────────────────────────────────────

export const LEAD_STATUSES: LeadStatus[] = [
  'new', 'contacted', 'qualified', 'proposal', 'won', 'lost',
];

export const LEAD_SOURCES: LeadSource[] = [
  'website', 'referral', 'linkedin', 'cold-outreach', 'event', 'other',
];

export const FOLLOWUP_OUTCOMES: FollowUpOutcome[] = [
  'connected', 'not-reachable', 'not-available',
  'callback-requested', 'meeting-scheduled', 'no-response',
];

export type FollowUpDueState = 'overdue' | 'today' | 'upcoming' | 'none';

/** Urgency of a scheduled follow-up date relative to today. */
export function followUpDueState(nextFollowUpDate: string): FollowUpDueState {
  if (!nextFollowUpDate) return 'none';
  const today = new Date().toISOString().slice(0, 10);
  if (nextFollowUpDate < today) return 'overdue';
  if (nextFollowUpDate === today) return 'today';
  return 'upcoming';
}

export const CLIENT_STATUSES: ClientStatus[] = ['active', 'inactive', 'prospect'];

export const PROJECT_STATUSES: ProjectStatus[] = [
  'planning', 'in-progress', 'on-hold', 'completed', 'cancelled',
];

export const PAYMENT_STATUSES: PaymentStatus[] = ['paid', 'pending', 'overdue'];

export const INVESTMENT_CATEGORIES: InvestmentCategory[] = [
  'salaries', 'infrastructure', 'software-licenses', 'marketing',
  'outsourcing', 'equipment', 'office', 'other',
];

export const SERVICE_LINES = [
  'Custom Web Software',
  'Healthcare Mobile Apps',
  'SaaS Applications',
  'Desktop Software',
  'Management Software',
  'AI Solutions',
];

export function labelize(value: string): string {
  return value
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Compact form: ₹12.5L, ₹1.2Cr */
export function formatINRCompact(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_00_00_000) return `${sign}₹${(abs / 1_00_00_000).toFixed(2)}Cr`;
  if (abs >= 1_00_000) return `${sign}₹${(abs / 1_00_000).toFixed(1)}L`;
  if (abs >= 1_000) return `${sign}₹${(abs / 1_000).toFixed(1)}K`;
  return `${sign}₹${abs}`;
}

export function formatDate(iso: string): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

export function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}
