import {
  type Lead, type Client, type Project, type Payment, type Investment, type Invoice, type Campaign, type Staff,
  followUpDueState, amcRenewalDueState, computeCampaignMetrics, formatINRCompact, formatDate,
} from '@/lib/admin/types';

export type DailyDigestData = { leads: Lead[]; projects: Project[]; payments: Payment[]; invoices: Invoice[] };
export type WeeklyDigestData = {
  leads: Lead[]; clients: Client[]; projects: Project[]; payments: Payment[]; investments: Investment[]; campaigns: Campaign[];
};

/** AMC renewals due within this many days (besides anything already overdue) are included in the daily digest. */
const AMC_RENEWAL_WINDOW_DAYS = 30;

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function section(title: string, rows: string[][], emptyMessage: string): string {
  if (rows.length === 0) {
    return `<h2 style="font-size:15px;margin:24px 0 6px;color:#0f172a;">${title}</h2>
      <p style="color:#64748b;font-size:13px;margin:0;">${emptyMessage}</p>`;
  }
  const body = rows
    .map((r) => `<tr>${r.map((c) => `<td style="padding:6px 10px;border-bottom:1px solid #e2e8f0;font-size:13px;color:#0f172a;">${c}</td>`).join('')}</tr>`)
    .join('');
  return `<h2 style="font-size:15px;margin:24px 0 6px;color:#0f172a;">${title}</h2>
    <table style="width:100%;border-collapse:collapse;">${body}</table>`;
}

/** Daily ops digest: follow-ups due, overdue payments, AMC renewals due — everything a staff member would otherwise have to remember to check the dashboard for. */
export function buildDailyDigest(data: DailyDigestData, staff: Staff[]): { subject: string; html: string } {
  const today = new Date().toISOString().slice(0, 10);
  const staffName = (id: string) => staff.find((s) => s.id === id)?.name ?? 'Unassigned';

  const followUpRows = data.leads
    .filter((l) => l.status !== 'won' && l.status !== 'lost')
    .map((l) => ({ lead: l, state: followUpDueState(l.nextFollowUpDate) }))
    .filter((x) => x.state === 'overdue' || x.state === 'today')
    .sort((a, b) => a.lead.nextFollowUpDate.localeCompare(b.lead.nextFollowUpDate))
    .map(({ lead, state }) => [
      escapeHtml(lead.company || lead.name),
      escapeHtml(staffName(lead.assignedTo ?? '')),
      state === 'overdue' ? `Overdue (${formatDate(lead.nextFollowUpDate)})` : 'Today',
    ]);

  const overdueInvoiceProjectIds = new Set(
    data.invoices.filter((inv) => inv.dueDate && inv.dueDate < today && inv.status !== 'paid' && inv.status !== 'cancelled').map((inv) => inv.projectId),
  );
  const paymentRows = data.payments
    .filter((p) => p.status === 'overdue' || overdueInvoiceProjectIds.has(p.projectId))
    .map((p) => {
      const project = data.projects.find((pr) => pr.id === p.projectId);
      return [escapeHtml(project?.name ?? 'Unknown project'), escapeHtml(p.invoiceNo || '—'), formatINRCompact(p.amount)];
    });

  const amcRows = data.projects
    .map((p) => ({ project: p, state: amcRenewalDueState(p.amcRenewalDate) }))
    .filter((x) => {
      if (x.state === 'overdue' || x.state === 'today') return true;
      if (x.state !== 'upcoming') return false;
      const days = Math.round((new Date(x.project.amcRenewalDate).getTime() - new Date(today).getTime()) / 86_400_000);
      return days <= AMC_RENEWAL_WINDOW_DAYS;
    })
    .sort((a, b) => a.project.amcRenewalDate.localeCompare(b.project.amcRenewalDate))
    .map(({ project, state }) => [
      escapeHtml(project.name),
      formatDate(project.amcRenewalDate),
      state === 'overdue' ? 'Overdue' : state === 'today' ? 'Today' : 'Upcoming',
    ]);

  const html = `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;max-width:560px;margin:0 auto;">
    <h1 style="font-size:18px;margin:0 0 4px;color:#0f172a;">ShelfCure Daily Ops Digest</h1>
    <p style="color:#64748b;font-size:13px;margin:0 0 8px;">${formatDate(today)}</p>
    ${section('Follow-ups Due', followUpRows, 'No follow-ups due today or overdue.')}
    ${section('Payments Overdue', paymentRows, 'No overdue payments.')}
    ${section('AMC Renewals Due', amcRows, 'No AMC renewals due in the next 30 days.')}
  </div>`;

  return { subject: `ShelfCure Daily Digest — ${formatDate(today)}`, html };
}

/** Weekly business summary: pipeline, win rate, this month's revenue/profit, top campaigns by ROAS. */
export function buildWeeklyDigest(data: WeeklyDigestData): { subject: string; html: string } {
  const today = new Date().toISOString().slice(0, 10);
  const monthKey = today.slice(0, 7);

  const openLeads = data.leads.filter((l) => l.status !== 'won' && l.status !== 'lost');
  const pipelineValue = openLeads.reduce((s, l) => s + l.estimatedValue, 0);
  const closed = data.leads.filter((l) => l.status === 'won' || l.status === 'lost');
  const winRate = closed.length
    ? Math.round((data.leads.filter((l) => l.status === 'won').length / closed.length) * 100)
    : 0;
  const monthRevenue = data.payments
    .filter((p) => p.status === 'paid' && p.date.startsWith(monthKey))
    .reduce((s, p) => s + p.amount, 0);
  const monthInvested = data.investments
    .filter((i) => i.date.startsWith(monthKey))
    .reduce((s, i) => s + i.amount, 0);

  const topCampaigns = data.campaigns
    .map((c) => ({ campaign: c, metrics: computeCampaignMetrics(c.id, data) }))
    .filter((x) => x.metrics.roas !== null)
    .sort((a, b) => (b.metrics.roas ?? 0) - (a.metrics.roas ?? 0))
    .slice(0, 3)
    .map(({ campaign, metrics }) => [escapeHtml(campaign.name), `${metrics.roas}x ROAS`]);

  const kpiRows = [
    ['Pipeline Value', formatINRCompact(pipelineValue)],
    ['Win Rate', `${winRate}%`],
    [`Revenue (${monthKey})`, formatINRCompact(monthRevenue)],
    [`Net Profit (${monthKey})`, formatINRCompact(monthRevenue - monthInvested)],
  ];

  const html = `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;max-width:560px;margin:0 auto;">
    <h1 style="font-size:18px;margin:0 0 4px;color:#0f172a;">ShelfCure Weekly Business Summary</h1>
    <p style="color:#64748b;font-size:13px;margin:0 0 8px;">Week of ${formatDate(today)}</p>
    ${section('This Week at a Glance', kpiRows, '')}
    ${section('Top Campaigns by ROAS', topCampaigns, 'No campaigns with measurable ROAS yet.')}
  </div>`;

  return { subject: `ShelfCure Weekly Summary — ${formatDate(today)}`, html };
}
