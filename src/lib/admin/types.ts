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
  // Added when the WhatsApp pipeline started feeding this panel. Without
  // these two, every lead arriving from the Cloud API webhook collapsed to
  // 'other' — which silently destroys the ad attribution the whole Meta
  // campaign is measured on. 'meta-ads' means the lead clicked a
  // click-to-WhatsApp ad (the webhook's `referral` payload); 'whatsapp'
  // means they messaged the business number directly.
  | 'meta-ads'
  | 'whatsapp'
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
  /** What a HUMAN wrote about this lead. The AI never touches this field. */
  notes: string;
  /**
   * One-line summary rewritten by the AI after every WhatsApp exchange.
   * Read-only from the panel's point of view — editing it here would just be
   * overwritten on the lead's next message.
   */
  aiSummary?: string | null;
  /** Next scheduled follow-up ('' = none scheduled) */
  nextFollowUpDate: string;
  /** Follow-up history, newest first */
  followUps: FollowUp[];
  /** Staff id (auth uid) this lead is assigned to; '' = unassigned */
  assignedTo?: string;
  /** Paid campaign this lead came from, if any; '' = not tracked to a campaign */
  campaignId?: string;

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

// ─── Campaigns ───────────────────────────────────────────────────────────────

export type CampaignStatus = 'active' | 'paused' | 'ended';

export const CAMPAIGN_PLATFORMS = [
  'Google Ads',
  'Meta Ads (FB/Instagram)',
  'LinkedIn Ads',
  'SEO / Organic',
  'Email Marketing',
  'Event/Conference',
  'Referral Program',
  'Other',
];

export interface Campaign {
  id: string;
  name: string;
  platform: string;
  status: CampaignStatus;
  startDate: string;
  endDate: string;
  notes: string;
  createdAt: string;
}

export const CAMPAIGN_STATUSES: CampaignStatus[] = ['active', 'paused', 'ended'];

export interface CampaignMetrics {
  leadCount: number;
  wonCount: number;
  spend: number;
  revenue: number;
  cpl: number | null;
  cpa: number | null;
  roas: number | null;
}

/** Traces Lead → Client → Project → Payment to attribute real revenue to a campaign, and sums linked Investments for spend. */
export function computeCampaignMetrics(
  campaignId: string,
  data: { leads: Lead[]; clients: Client[]; projects: Project[]; payments: Payment[]; investments: Investment[] },
): CampaignMetrics {
  const leads = data.leads.filter((l) => l.campaignId === campaignId);
  const wonLeadIds = new Set(leads.filter((l) => l.status === 'won').map((l) => l.id));
  const clientIds = new Set(
    data.clients.filter((c) => c.leadId && wonLeadIds.has(c.leadId)).map((c) => c.id),
  );
  const projectIds = new Set(
    data.projects.filter((p) => clientIds.has(p.clientId)).map((p) => p.id),
  );
  const revenue = data.payments
    .filter((p) => p.status === 'paid' && projectIds.has(p.projectId))
    .reduce((s, p) => s + p.amount, 0);
  const spend = data.investments
    .filter((i) => i.campaignId === campaignId)
    .reduce((s, i) => s + i.amount, 0);
  const leadCount = leads.length;
  const wonCount = wonLeadIds.size;
  return {
    leadCount, wonCount, spend, revenue,
    cpl: leadCount > 0 ? Math.round(spend / leadCount) : null,
    cpa: wonCount > 0 ? Math.round(spend / wonCount) : null,
    roas: spend > 0 ? Math.round((revenue / spend) * 100) / 100 : null,
  };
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
  /** Renewal date for this project's AMC/support contract; '' = not applicable. */
  amcRenewalDate: string;
  createdAt: string;
}

// ─── Tasks ────────────────────────────────────────────────────────────────────
// Status is the fixed dev-workflow pipeline every task moves through — every
// ShelfCure service line is software delivery, so this mirrors the real build
// process rather than a generic kanban.

export type TaskStatus = 'design' | 'frontend' | 'backend' | 'api' | 'internal-testing' | 'uat' | 'deployment';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

/** One comment on a task, newest last. */
export interface TaskComment {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: string; // ISO datetime
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  /** Staff id this task is assigned to; '' = unassigned */
  assignee: string;
  priority: TaskPriority;
  status: TaskStatus;
  estimatedHours: number;
  actualHours: number;
  deadline: string;
  /** Ids of tasks that must reach `FINAL_TASK_STATUS` before this one can leave the first stage. */
  dependencies: string[];
  comments: TaskComment[];
  createdAt: string;
  updatedAt: string;
}

export const TASK_STATUSES: TaskStatus[] = [
  'design', 'frontend', 'backend', 'api', 'internal-testing', 'uat', 'deployment',
];
export const TASK_PRIORITIES: TaskPriority[] = ['low', 'medium', 'high', 'urgent'];

/** Labels for stages whose acronyms `labelize()` would otherwise mangle ('Api', 'Uat'). */
export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  design: 'Design',
  frontend: 'Frontend',
  backend: 'Backend',
  api: 'API',
  'internal-testing': 'Internal Testing',
  uat: 'UAT',
  deployment: 'Deployment',
};

export function taskStatusLabel(status: TaskStatus): string {
  return TASK_STATUS_LABELS[status];
}

/** The final stage of the dev pipeline — a task is "done" once it reaches this. */
export const FINAL_TASK_STATUS: TaskStatus = 'deployment';

/** Dependencies of `task` that haven't reached the final stage yet — non-empty means it's blocked. */
export function blockingTasks(task: { dependencies: string[] }, allTasks: Task[]): Task[] {
  return task.dependencies
    .map((id) => allTasks.find((t) => t.id === id))
    .filter((t): t is Task => !!t && t.status !== FINAL_TASK_STATUS);
}

/** Would adding `newDepId` as a dependency of `taskId` create a dependency cycle? */
export function wouldCreateCycle(allTasks: Task[], taskId: string, newDepId: string): boolean {
  if (taskId === newDepId) return true;
  const visited = new Set<string>();
  const stack = [newDepId];
  while (stack.length > 0) {
    const current = stack.pop()!;
    if (current === taskId) return true;
    if (visited.has(current)) continue;
    visited.add(current);
    const task = allTasks.find((t) => t.id === current);
    if (task) stack.push(...task.dependencies);
  }
  return false;
}

/** % of tasks done, or null when there are no tasks (caller should fall back to a manual value). */
export function computeProgress(tasks: Task[]): number | null {
  if (tasks.length === 0) return null;
  const done = tasks.filter((t) => t.status === FINAL_TASK_STATUS).length;
  return Math.round((done / tasks.length) * 100);
}

// ─── Bugs ─────────────────────────────────────────────────────────────────────

export type BugSeverity = 'low' | 'medium' | 'high' | 'critical';
export type BugStatus = 'open' | 'in-progress' | 'fixed' | 'qa-verified' | 'client-approved' | 'reopened';

export const BUG_SEVERITIES: BugSeverity[] = ['low', 'medium', 'high', 'critical'];
export const BUG_STATUSES: BugStatus[] = ['open', 'in-progress', 'fixed', 'qa-verified', 'client-approved', 'reopened'];

/** A QA-tracked bug/test-case finding, scoped to a project. */
export interface Bug {
  id: string;
  projectId: string;
  /** The Task this bug relates to, if any; '' = not linked. */
  taskId: string;
  title: string;
  description: string;
  severity: BugSeverity;
  status: BugStatus;
  /** Staff id this bug is assigned to; '' = unassigned */
  assignee: string;
  /** Staff id who reported it */
  reportedBy: string;
  createdAt: string;
  /** Set when status reaches 'client-approved'; '' otherwise (incl. if reopened). */
  resolvedAt: string;
}

/** Days from report to client approval, or null until resolved. */
export function resolutionDays(bug: Bug): number | null {
  if (!bug.resolvedAt) return null;
  const ms = new Date(bug.resolvedAt).getTime() - new Date(bug.createdAt).getTime();
  return Math.max(0, Math.round(ms / 86_400_000));
}

// ─── Client Portal ────────────────────────────────────────────────────────────
// A client login (auth.users row + a client_users profile row) is separate
// from staff — see schema.sql's client_id_for_auth_user(). ClientUser itself
// isn't part of AdminData; it's fetched/managed the same way `staff` is.

/** Maps a Supabase Auth user to a CRM Client row, granting that client a /portal login. */
export interface ClientUser {
  id: string; // auth user id (uuid)
  clientId: string;
  email: string;
  active: boolean;
  createdAt: string;
}

export type DeliverableStatus = 'pending' | 'submitted' | 'approved' | 'changes-requested';
export const DELIVERABLE_STATUSES: DeliverableStatus[] = ['pending', 'submitted', 'approved', 'changes-requested'];

/**
 * A discrete project milestone/output the team marks ready and the client
 * approves — lighter than Requirement on purpose (no version history; a
 * 'changes-requested' round just resubmits in place since this tracks
 * milestone status, not a versioned spec document).
 */
export interface Deliverable {
  id: string;
  projectId: string;
  title: string;
  description: string;
  dueDate: string;
  status: DeliverableStatus;
  /** Client's note when requesting changes; '' otherwise. */
  clientNote: string;
  /** Set when the team marks it ready for client review. */
  submittedAt: string;
  /** Set when the client approves or requests changes. */
  respondedAt: string;
  createdAt: string;
}

export type TicketStatus = 'open' | 'in-progress' | 'resolved';
export const TICKET_STATUSES: TicketStatus[] = ['open', 'in-progress', 'resolved'];

export interface TicketReply {
  id: string;
  authorId: string;
  authorName: string;
  authorType: 'staff' | 'client';
  text: string;
  createdAt: string;
}

/** A client-raised support request, with a staff/client reply thread. */
export interface Ticket {
  id: string;
  clientId: string;
  /** Optional — '' if not tied to a specific project. */
  projectId: string;
  subject: string;
  description: string;
  status: TicketStatus;
  replies: TicketReply[];
  createdAt: string;
  updatedAt: string;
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
  /** Formal Invoice this payment was recorded against, if any. */
  invoiceId?: string;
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
  /** Campaign this spend is attributed to, if any; '' = not linked */
  campaignId: string;
}

export interface AdminData {
  leads: Lead[];
  clients: Client[];
  projects: Project[];
  payments: Payment[];
  investments: Investment[];
  quotations: Quotation[];
  invoices: Invoice[];
  tasks: Task[];
  campaigns: Campaign[];
  meetings: Meeting[];
  requirements: Requirement[];
  bugs: Bug[];
  deliverables: Deliverable[];
  tickets: Ticket[];
}

// ─── Meetings ────────────────────────────────────────────────────────────────

export type MeetingMode = 'video-call' | 'phone-call' | 'in-person' | 'other';

export const MEETING_MODES: MeetingMode[] = ['video-call', 'phone-call', 'in-person', 'other'];

export type MeetingStatus = 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';

export const MEETING_STATUSES: MeetingStatus[] =
  ['scheduled', 'confirmed', 'completed', 'cancelled', 'no_show'];

/** Who created it. AI-booked meetings are the ones worth measuring separately. */
export type MeetingBookedBy = 'human' | 'ai' | 'lead';

/** A logged meeting; attaches to a Lead OR a Project (never both), or neither for an internal-only meeting. */
export interface Meeting {
  id: string;
  leadId: string;
  projectId: string;
  title: string;
  /**
   * ISO 8601 instant. Replaced the old date-only `date` string on 13 Aug 2026 —
   * that column could not express a time, so "Tuesday 3pm" was unrepresentable
   * and the AI had nothing real to offer a lead.
   */
  scheduledAt: string;
  /**
   * Maintained by a database trigger from scheduledAt + durationMins.
   * Optional here because the client never sets it — writing to it is ignored.
   */
  endsAt?: string | null;
  durationMins: number;
  status: MeetingStatus;
  /** Staff member the slot belongs to. Drives availability and the no-overlap constraint. */
  ownerId: string | null;
  bookedBy: MeetingBookedBy;
  mode: MeetingMode;
  meetLink: string | null;
  /** Staff ids who attended */
  staffAttendees: string[];
  /** Free-text external attendees (clients don't have logins yet) */
  externalAttendees: string;
  recordingUrl: string;
  notes: string;
  createdAt: string;
  // Server-managed. Set by meeting-reminders, never by the panel.
  reminder24hSent?: boolean;
  reminder1hSent?: boolean;
  // Google Calendar sync — columns exist so that phase is additive, unused today.
  googleEventId?: string | null;
  googleCalendarId?: string | null;
  googleSyncState?: 'not_synced' | 'pending' | 'synced' | 'failed';
}

/** One weekly working-hours window. Times are local Asia/Kolkata wall-clock. */
export interface Availability {
  id: string;
  staffId: string;
  /** 0 = Sunday .. 6 = Saturday, matching Postgres extract(dow). */
  weekday: number;
  startTime: string;
  endTime: string;
  active: boolean;
  createdAt: string;
}

/** A one-off busy period. staffId null = applies to everyone (holiday, closure). */
export interface AvailabilityBlock {
  id: string;
  staffId: string | null;
  startsAt: string;
  endsAt: string;
  reason: string | null;
  source: 'manual' | 'google';
  externalId: string | null;
  createdAt: string;
}

export const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** A free slot returned by app.get_available_slots(). */
export interface Slot {
  slot_start: string;
  slot_end: string;
}

// ─── Requirements ────────────────────────────────────────────────────────────

export type RequirementStatus = 'draft' | 'sent' | 'approved' | 'changes-requested';

export const REQUIREMENT_STATUSES: RequirementStatus[] = ['draft', 'sent', 'approved', 'changes-requested'];

/** A frozen past version, pushed into Requirement.history when a doc is revised after being resolved. */
export interface RequirementVersionSnapshot {
  versionNumber: number;
  content: string;
  status: RequirementStatus;
  clientNote: string;
  sentAt: string;
  respondedAt: string;
  createdAt: string;
}

/**
 * A version-controlled requirement doc; attaches to a Lead OR a Project (never both).
 * `content`/`status`/`approvalToken`/etc. always describe the current (live) version;
 * `history` holds every version that's already been resolved.
 */
export interface Requirement {
  id: string;
  leadId: string;
  projectId: string;
  title: string;
  content: string;
  versionNumber: number;
  status: RequirementStatus;
  /** Random token for the public /requirement/[token] approval link; '' until sent. */
  approvalToken: string;
  /** Client's note when status is 'changes-requested'; '' otherwise. */
  clientNote: string;
  sentAt: string;
  respondedAt: string;
  history: RequirementVersionSnapshot[];
  createdAt: string;
  updatedAt: string;
}

export type StaffRole =
  | 'admin' | 'sales-manager' | 'telecaller' | 'project-manager' | 'finance'
  | 'developer' | 'designer' | 'qa' | 'devops';

export const STAFF_ROLES: StaffRole[] = [
  'admin', 'sales-manager', 'telecaller', 'project-manager', 'finance',
  'developer', 'designer', 'qa', 'devops',
];

/** Roles that can have tasks assigned to them (delivery roles, plus admin/PM who manage them). */
export const TASK_ASSIGNABLE_ROLES: StaffRole[] = [
  'admin', 'project-manager', 'developer', 'designer', 'qa', 'devops',
];

/** A team member with their own Supabase Auth login. Not part of backups. */
export interface Staff {
  id: string; // auth user id (uuid)
  name: string;
  email: string;
  phone: string;
  role: StaffRole;
  active: boolean;
  createdAt: string;
}

// ─── Quotations & Invoices ───────────────────────────────────────────────────

export interface LineItem {
  description: string;
  qty: number;
  unitPrice: number;
  amount: number;
}

export function lineItemAmount(qty: number, unitPrice: number): number {
  return Math.round(qty * unitPrice);
}

/** GST math shared by quotations and invoices. */
export function calcGst(subtotal: number, discount: number, gstRate: number): { taxable: number; gstAmount: number; total: number } {
  const taxable = Math.max(0, subtotal - discount);
  const gstAmount = Math.round((taxable * gstRate) / 100);
  return { taxable, gstAmount, total: taxable + gstAmount };
}

export type QuotationStatus = 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired';

export interface Quotation {
  id: string;
  leadId: string;
  clientId?: string;
  quoteNo: string;
  items: LineItem[];
  subtotal: number;
  discount: number;
  gstRate: number;
  gstAmount: number;
  total: number;
  validUntil: string;
  status: QuotationStatus;
  notes: string;
  terms: string;
  /** Random token embedded in the client-facing acceptance link; '' until sent. */
  acceptanceToken: string;
  /** Project created on acceptance, if any. */
  projectId?: string;
  createdAt: string;
  sentAt: string;
  respondedAt: string;
}

export type InvoiceType = 'proforma' | 'tax-invoice' | 'credit-note';
export type InvoiceStatus = 'draft' | 'sent' | 'partially-paid' | 'paid' | 'overdue' | 'cancelled';

export interface Invoice {
  id: string;
  projectId: string;
  clientId: string;
  invoiceNo: string;
  type: InvoiceType;
  items: LineItem[];
  subtotal: number;
  discount: number;
  gstRate: number;
  gstAmount: number;
  total: number;
  status: InvoiceStatus;
  issuedDate: string;
  dueDate: string;
  notes: string;
  createdAt: string;
}

export const QUOTATION_STATUSES: QuotationStatus[] = ['draft', 'sent', 'accepted', 'rejected', 'expired'];
export const INVOICE_TYPES: InvoiceType[] = ['proforma', 'tax-invoice', 'credit-note'];
export const INVOICE_STATUSES: InvoiceStatus[] = ['draft', 'sent', 'partially-paid', 'paid', 'overdue', 'cancelled'];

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

/** Urgency of a project's AMC renewal date relative to today. Mirrors followUpDueState(). */
export function amcRenewalDueState(amcRenewalDate: string): FollowUpDueState {
  if (!amcRenewalDate) return 'none';
  const today = new Date().toISOString().slice(0, 10);
  if (amcRenewalDate < today) return 'overdue';
  if (amcRenewalDate === today) return 'today';
  return 'upcoming';
}

/**
 * Picks the active telecaller with the fewest open (not won/lost) leads, for
 * load-balanced auto-assignment. Returns '' if no eligible telecaller exists.
 */
export function pickAutoAssignee(staff: Staff[], leads: Lead[]): string {
  const pool = staff.filter((s) => s.active && s.role === 'telecaller');
  if (pool.length === 0) return '';
  const openCount = (staffId: string) =>
    leads.filter((l) => l.assignedTo === staffId && l.status !== 'won' && l.status !== 'lost').length;
  return pool.reduce((best, s) => (openCount(s.id) < openCount(best.id) ? s : best), pool[0]).id;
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

/**
 * Date AND time, always rendered in IST regardless of the viewer's machine.
 *
 * Meetings are with leads in India. Formatting them in the browser's own
 * timezone is how someone reads "3:00 PM" on a laptop still set to another
 * zone and joins an hour late.
 */
export function formatDateTimeIst(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric', month: 'short',
    hour: 'numeric', minute: '2-digit', hour12: true,
  });
}

/**
 * Every WhatsApp lead is mirrored into the panel with its first message as the
 * lead note. Nine out of ten of those are the text our own ad prefills, so
 * showing it in the list would put the identical sentence on almost every row
 * — pure noise, and it defeats the point of a note column. The `AD` source
 * badge already says where they came from.
 */
const AD_PREFILL_NOTE = 'I want to purchase ShelfCure software. Share info';

export interface LeadNote {
  text: string;
  source: 'follow-up' | 'lead' | 'ai';
  date?: string;
}

/**
 * The most recent thing a human wrote about this lead.
 *
 * A follow-up note wins over the lead's own note whenever one exists — it is
 * newer by definition, and it is what someone learned by actually talking to
 * them.
 */
export function latestNote(lead: Lead): LeadNote | null {
  const fromFollowUps = [...(lead.followUps ?? [])]
    .filter((f) => f.note?.trim())
    .sort((a, b) => b.date.localeCompare(a.date))[0];

  if (fromFollowUps) {
    return { text: fromFollowUps.note.trim(), source: 'follow-up', date: fromFollowUps.date };
  }

  const own = lead.notes?.trim() ?? '';
  if (own && !own.startsWith(AD_PREFILL_NOTE)) {
    return { text: own, source: 'lead' };
  }

  // Last, always. The AI rewrites this after every exchange, so it is the
  // freshest thing here — but a human's words outrank a machine's summary of
  // them, and a telecaller must never wonder whether a colleague wrote this.
  const ai = lead.aiSummary?.trim() ?? '';
  if (ai) return { text: ai, source: 'ai' };

  return null;
}

export function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

// ─── Reports ──────────────────────────────────────────────────────────────────

/** Last n months (ending this month) with revenue/invested/profit. Generalizes the dashboard's monthly chart for reuse by the Reports page. */
export function monthlyPnL(
  data: { payments: Payment[]; investments: Investment[] },
  months: number,
  labelFormat: Intl.DateTimeFormatOptions = { month: 'short' },
): { key: string; label: string; revenue: number; invested: number; profit: number }[] {
  const out: { key: string; label: string; revenue: number; invested: number; profit: number }[] = [];
  const now = new Date();
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-IN', labelFormat);
    const revenue = data.payments
      .filter((p) => p.status === 'paid' && p.date.startsWith(key))
      .reduce((s, p) => s + p.amount, 0);
    const invested = data.investments
      .filter((inv) => inv.date.startsWith(key))
      .reduce((s, inv) => s + inv.amount, 0);
    out.push({ key, label, revenue, invested, profit: revenue - invested });
  }
  return out;
}

/** Snapshot of how many leads currently sit at each pipeline stage — NOT a historical cohort funnel (status has no transition history). */
export function leadStatusSnapshot(leads: Lead[]): { status: LeadStatus; count: number; pct: number }[] {
  const total = leads.length;
  return LEAD_STATUSES.map((status) => {
    const count = leads.filter((l) => l.status === status).length;
    return { status, count, pct: total > 0 ? Math.round((count / total) * 100) : 0 };
  });
}

export interface SalesPerformance {
  assigned: number; open: number; won: number; overdue: number; pipeline: number;
}

/** Sales-pipeline metrics per staff member (same calc the Staff page already shows). */
export function computeSalesPerformance(staff: Staff[], leads: Lead[]): Map<string, SalesPerformance> {
  const map = new Map<string, SalesPerformance>();
  for (const m of staff) map.set(m.id, { assigned: 0, open: 0, won: 0, overdue: 0, pipeline: 0 });
  for (const lead of leads) {
    const key = lead.assignedTo ?? '';
    const s = key ? map.get(key) : undefined;
    if (!s) continue;
    s.assigned++;
    if (lead.status === 'won') s.won++;
    const isOpen = lead.status !== 'won' && lead.status !== 'lost';
    if (isOpen) {
      s.open++;
      s.pipeline += lead.estimatedValue;
      if (followUpDueState(lead.nextFollowUpDate) === 'overdue') s.overdue++;
    }
  }
  return map;
}

export interface DeliveryPerformance {
  tasksAssigned: number; tasksCompleted: number; estimatedHours: number; actualHours: number;
  bugsAssigned: number; bugsResolved: number; avgResolutionDays: number | null;
}

/** Task/bug throughput per delivery-eligible staff member (developer/designer/qa/devops/project-manager). */
export function computeDeliveryPerformance(staff: Staff[], tasks: Task[], bugs: Bug[]): Map<string, DeliveryPerformance> {
  const map = new Map<string, DeliveryPerformance>();
  const eligible = staff.filter((s) => TASK_ASSIGNABLE_ROLES.includes(s.role) && s.role !== 'admin');
  for (const m of eligible) {
    map.set(m.id, {
      tasksAssigned: 0, tasksCompleted: 0, estimatedHours: 0, actualHours: 0,
      bugsAssigned: 0, bugsResolved: 0, avgResolutionDays: null,
    });
  }
  for (const task of tasks) {
    const d = map.get(task.assignee);
    if (!d) continue;
    d.tasksAssigned++;
    if (task.status === FINAL_TASK_STATUS) d.tasksCompleted++;
    d.estimatedHours += task.estimatedHours;
    d.actualHours += task.actualHours;
  }
  const resolutionDaysByStaff = new Map<string, number[]>();
  for (const bug of bugs) {
    const d = map.get(bug.assignee);
    if (!d) continue;
    d.bugsAssigned++;
    if (bug.status === 'client-approved') {
      d.bugsResolved++;
      const days = resolutionDays(bug);
      if (days !== null) {
        const list = resolutionDaysByStaff.get(bug.assignee) ?? [];
        list.push(days);
        resolutionDaysByStaff.set(bug.assignee, list);
      }
    }
  }
  for (const [staffId, d] of map) {
    const list = resolutionDaysByStaff.get(staffId);
    d.avgResolutionDays = list && list.length > 0 ? Math.round(list.reduce((s, n) => s + n, 0) / list.length) : null;
  }
  return map;
}
