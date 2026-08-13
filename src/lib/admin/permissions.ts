import type { StaffRole } from './types';

export type Module =
  | 'dashboard' | 'leads' | 'clients' | 'projects'
  | 'quotations' | 'invoices' | 'revenue' | 'investments'
  | 'staff' | 'settings' | 'my-tasks' | 'campaigns'
  | 'meetings' | 'requirements' | 'bugs' | 'my-bugs' | 'reports' | 'tickets'
  | 'inbox' | 'alerts' | 'knowledge' | 'availability';

type AccessLevel = 'full' | 'read' | 'none';

const DELIVERY_ROLES: StaffRole[] = ['developer', 'designer', 'qa', 'devops'];

/** Fixed role → module capability table. Leads/Tasks have their own row-level scoping (assignee) handled by RLS, not here. */
const MODULE_ACCESS: Record<Module, { full: StaffRole[]; readOnly?: StaffRole[] }> = {
  dashboard: { full: ['admin', 'finance'] },
  // Deeper-dive companion to the dashboard — same access tier.
  reports: { full: ['admin', 'finance'] },
  leads: { full: ['admin', 'sales-manager', 'telecaller'] },
  // WhatsApp inbox. Same roles as Leads: a telecaller has to be able to reply
  // to the lead they're assigned. Row scoping (admin/sales-manager see every
  // thread, everyone else only their assigned ones) is enforced in the
  // app.v_conversations view, not here.
  inbox: { full: ['admin', 'sales-manager', 'telecaller'] },
  // Handover alert numbers. Admin-only: these decide who gets paged, and a
  // telecaller quietly adding their own number would reroute escalations.
  alerts: { full: ['admin'] },
  // AI knowledge base. Sales-manager included: they hear the questions the AI
  // cannot answer, so they are the ones who should be writing the answers.
  knowledge: { full: ['admin', 'sales-manager'] },
  // Working hours. Admin-only, because these decide the times the AI offers
  // leads on its own — anyone who can edit them can silently change what the
  // business promises. Individual time-off is handled by RLS on
  // app.availability_blocks, where a person may manage their own.
  availability: { full: ['admin'] },
  campaigns: { full: ['admin', 'sales-manager'], readOnly: ['finance'] },
  meetings: { full: ['admin', 'sales-manager', 'project-manager'] },
  requirements: { full: ['admin', 'sales-manager', 'project-manager'] },
  clients: { full: ['admin', 'sales-manager'], readOnly: ['project-manager', 'finance'] },
  projects: { full: ['admin', 'project-manager'], readOnly: ['finance'] },
  quotations: { full: ['admin', 'sales-manager'], readOnly: ['finance'] },
  invoices: { full: ['admin', 'finance'], readOnly: ['project-manager'] },
  revenue: { full: ['admin', 'finance'] },
  investments: { full: ['admin', 'finance', 'project-manager'] },
  staff: { full: ['admin'] },
  settings: { full: ['admin'] },
  // Personal task view for the 4 delivery roles — deliberately separate from
  // 'projects' (the full per-project kanban), which they have no access to.
  'my-tasks': { full: ['admin', 'project-manager', ...DELIVERY_ROLES] },
  // Global bug triage — QA's real workspace (they have no 'projects' access).
  bugs: { full: ['admin', 'project-manager', 'qa'] },
  // Personal bug view for developer/designer/devops (kept separate from
  // 'my-tasks' — bugs and tasks are tracked as distinct work items).
  'my-bugs': { full: ['admin', 'project-manager', 'qa', ...DELIVERY_ROLES] },
  // Global client-support-ticket triage — the same roles that already manage
  // Clients/Projects on the staff side (Deliverables have no module of their
  // own; they're gated implicitly by 'projects' access, same as Tasks).
  tickets: { full: ['admin', 'project-manager', 'sales-manager'] },
};

export function accessLevel(role: StaffRole, module: Module): AccessLevel {
  const access = MODULE_ACCESS[module];
  if (access.full.includes(role)) return 'full';
  if (access.readOnly?.includes(role)) return 'read';
  return 'none';
}

/** Where to send a role after login / when it hits a page it can't access. */
export function landingPathFor(role: StaffRole): string {
  if (role === 'sales-manager' || role === 'telecaller') return '/admin/leads';
  if (role === 'project-manager') return '/admin/projects';
  if (role === 'qa') return '/admin/bugs';
  if (DELIVERY_ROLES.includes(role)) return '/admin/my-tasks';
  return '/admin';
}

/** Resolves a pathname under /admin to the module that gates it. */
export function moduleForPath(pathname: string): Module {
  const segment = pathname.split('/')[2] ?? '';
  const map: Record<string, Module> = {
    '': 'dashboard',
    inbox: 'inbox',
    alerts: 'alerts',
    knowledge: 'knowledge',
    availability: 'availability',
    leads: 'leads',
    campaigns: 'campaigns',
    meetings: 'meetings',
    requirements: 'requirements',
    clients: 'clients',
    projects: 'projects',
    quotations: 'quotations',
    invoices: 'invoices',
    revenue: 'revenue',
    investments: 'investments',
    staff: 'staff',
    settings: 'settings',
    'my-tasks': 'my-tasks',
    bugs: 'bugs',
    'my-bugs': 'my-bugs',
    reports: 'reports',
    tickets: 'tickets',
  };
  return map[segment] ?? 'dashboard';
}
