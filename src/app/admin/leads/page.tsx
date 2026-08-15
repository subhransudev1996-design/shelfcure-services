'use client';

import React, { Suspense, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Plus, Search, Pencil, Trash2, UserCheck, PhoneCall, Upload, Download, Eye, StickyNote, Bot } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import {
  type Lead, type LeadStatus,
  LEAD_STATUSES, SERVICE_LINES,
  labelize, formatINRCompact, formatDate, followUpDueState, latestNote,
} from '@/lib/admin/types';
import { csvToLeads, toCsv, downloadCsv, type CsvImportResult } from '@/lib/admin/csv';
import { Modal, StatusBadge } from '../components';
import { LeadFormModal, FollowUpModal } from './modals';
import styles from '../admin.module.css';

type FollowUpFilter = 'all' | 'overdue' | 'today' | 'upcoming' | 'none';

const isOpen = (l: Lead) => l.status !== 'won' && l.status !== 'lost';

/** Lower = more urgent. Open leads with due follow-ups float to the top. */
function urgencyRank(lead: Lead): number {
  if (!isOpen(lead)) return 4;
  const due = followUpDueState(lead.nextFollowUpDate);
  if (due === 'overdue') return 0;
  if (due === 'today') return 1;
  if (due === 'upcoming') return 2;
  return 3;
}

/**
 * The most recent note, shown inline on the list.
 *
 * The point is scanning: knowing "budget is tight, wants to see the preview
 * first" without opening the lead. Clamped to two lines so one long note
 * cannot push every other row off the screen, with the full text on hover.
 */
function NoteLine({ lead }: { lead: Lead }) {
  const note = latestNote(lead);
  if (!note) return null;

  return (
    <div className={styles.cellNote} title={note.text}>
      {/* Different icon for a machine summary, so nobody mistakes it for a
          colleague's note and acts on it as if someone had verified it. */}
      {note.source === 'ai' ? <Bot size={11} /> : <StickyNote size={11} />}
      <span>
        {note.source === 'follow-up' && note.date && (
          <strong>{formatDate(note.date)} · </strong>
        )}
        {note.text}
      </span>
    </div>
  );
}

function FollowUpCell({ lead }: { lead: Lead }) {
  if (!isOpen(lead)) return <span style={{ color: 'rgba(203,213,225,0.35)' }}>—</span>;
  const due = followUpDueState(lead.nextFollowUpDate);
  const attempts = (lead.followUps ?? []).length;
  const badge = {
    overdue: <span className={styles.badgeRed}>Overdue · {formatDate(lead.nextFollowUpDate)}</span>,
    today: <span className={styles.badgeAmber}>Today</span>,
    upcoming: <span className={styles.badgeCyan}>{formatDate(lead.nextFollowUpDate)}</span>,
    none: <span className={styles.badgeGray}>Not scheduled</span>,
  }[due];
  return (
    <>
      {badge}
      <span className={styles.cellSub}>
        {attempts === 0 ? 'No attempts yet' : `${attempts} attempt${attempts === 1 ? '' : 's'}`}
      </span>
    </>
  );
}

export default function LeadsPage() {
  return (
    <Suspense fallback={null}>
      <LeadsPageInner />
    </Suspense>
  );
}

function LeadsPageInner() {
  const { data, staff, ready, addLeads, deleteLead, convertLead } = useAdmin();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | LeadStatus>('all');
  const [followUpFilter, setFollowUpFilter] = useState<FollowUpFilter>('all');
  const [staffFilter, setStaffFilter] = useState('all'); // 'all' | 'unassigned' | staff id
  const [campaignFilter, setCampaignFilter] = useState(searchParams.get('campaign') ?? 'all'); // 'all' | campaign id

  const [formOpen, setFormOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [fuLead, setFuLead] = useState<Lead | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importResult, setImportResult] = useState<CsvImportResult | null>(null);
  const [importFileName, setImportFileName] = useState('');
  const [importService, setImportService] = useState(SERVICE_LINES[0]);
  const [importAssignTo, setImportAssignTo] = useState('');
  const [importSummary, setImportSummary] = useState('');

  const staffName = (id?: string) => staff.find((s) => s.id === id)?.name ?? '';
  const campaignName = (id?: string) => data.campaigns.find((c) => c.id === id)?.name ?? '';

  const leads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.leads
      .filter((l) => {
        if (statusFilter !== 'all' && l.status !== statusFilter) return false;
        if (staffFilter === 'unassigned' && (l.assignedTo ?? '') !== '') return false;
        if (staffFilter !== 'all' && staffFilter !== 'unassigned' && l.assignedTo !== staffFilter) return false;
        if (campaignFilter !== 'all' && l.campaignId !== campaignFilter) return false;
        if (followUpFilter !== 'all') {
          if (!isOpen(l)) return false;
          if (followUpDueState(l.nextFollowUpDate) !== followUpFilter) return false;
        }
        if (!q) return true;
        return [l.name, l.company, l.email, l.phone, l.city ?? '', l.serviceInterest]
          .join(' ').toLowerCase().includes(q);
      })
      .sort((a, b) => {
        const r = urgencyRank(a) - urgencyRank(b);
        if (r !== 0) return r;
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [data.leads, search, statusFilter, followUpFilter, staffFilter, campaignFilter]);

  const stats = useMemo(() => {
    const open = data.leads.filter(isOpen);
    const states = open.map((l) => followUpDueState(l.nextFollowUpDate));
    return {
      pipeline: open.reduce((s, l) => s + l.estimatedValue, 0),
      overdue: states.filter((s) => s === 'overdue').length,
      dueToday: states.filter((s) => s === 'today').length,
      unscheduled: states.filter((s) => s === 'none').length,
    };
  }, [data.leads]);

  const handleDelete = (lead: Lead) => {
    if (window.confirm(`Delete lead "${lead.name || lead.company}"?`)) deleteLead(lead.id);
  };

  const handleConvert = (lead: Lead) => {
    if (window.confirm(`Convert "${lead.name || lead.company}" into a client? The lead will be marked as won.`)) {
      convertLead(lead.id);
    }
  };

  const handleExport = () => {
    const rows = leads.map((l) => [
      l.company, l.name, l.phone, l.email, l.serviceInterest, labelize(l.status),
      l.assignedTo ? staffName(l.assignedTo) : 'Unassigned', l.estimatedValue, l.nextFollowUpDate,
    ]);
    downloadCsv('shelfcure-leads.csv', toCsv(
      ['Company', 'Name', 'Phone', 'Email', 'Interest', 'Status', 'Assigned To', 'Est. Value', 'Next Follow-up'], rows,
    ));
  };

  // ── CSV import ──────────────────────────────────────────────────────────

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImportSummary('');
    try {
      const text = await file.text();
      setImportFileName(file.name);
      setImportResult(csvToLeads(text, importService));
    } catch {
      setImportSummary('Could not read that file. Make sure it is a CSV.');
    }
  };

  const confirmImport = () => {
    if (!importResult) return;
    const keyOf = (l: { company: string; phone: string }) =>
      `${l.company.trim().toLowerCase()}|${l.phone.trim()}`;
    const existing = new Set(data.leads.map(keyOf));
    const fresh: typeof importResult.leads = [];
    let duplicates = 0;
    for (const lead of importResult.leads) {
      const key = keyOf(lead);
      if (existing.has(key)) { duplicates++; continue; }
      existing.add(key);
      fresh.push({ ...lead, serviceInterest: importService, assignedTo: importAssignTo });
    }
    const inserted = addLeads(fresh);
    setImportResult(null);
    setImportSummary(
      `Imported ${inserted} lead${inserted === 1 ? '' : 's'} from ${importFileName}`
      + (duplicates ? ` · ${duplicates} duplicate${duplicates === 1 ? '' : 's'} skipped` : '')
      + (importResult.skippedRows ? ` · ${importResult.skippedRows} empty row${importResult.skippedRows === 1 ? '' : 's'} skipped` : ''),
    );
  };

  if (!ready) return null;

  return (
    <>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>Leads</h1>
          <p className={styles.pageSub}>
            Pipeline {formatINRCompact(stats.pipeline)}
            {' · '}<span style={{ color: stats.overdue ? 'var(--danger)' : undefined }}>{stats.overdue} overdue</span>
            {' · '}<span style={{ color: stats.dueToday ? 'var(--warning)' : undefined }}>{stats.dueToday} due today</span>
            {' · '}{stats.unscheduled} without a follow-up
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className={styles.btnGhost} onClick={handleExport}>
            <Download size={15} /> Export CSV
          </button>
          <button type="button" className={styles.btnGhost} onClick={() => fileInputRef.current?.click()}>
            <Upload size={15} /> Import CSV
          </button>
          <button type="button" className={styles.btnPrimary} onClick={() => { setEditingLead(null); setFormOpen(true); }}>
            <Plus size={15} /> Add Lead
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,text/csv"
          style={{ display: 'none' }}
          onChange={handleFileSelected}
        />
      </div>

      {importSummary && (
        <div className={styles.loginHint} style={{ marginTop: 0, marginBottom: 16 }}>{importSummary}</div>
      )}

      <div className={styles.toolbar}>
        <div className={styles.searchBox}>
          <Search size={15} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, company, city, phone…"
          />
        </div>
        <select
          className={styles.select}
          style={{ width: 'auto' }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | LeadStatus)}
        >
          <option value="all">All statuses</option>
          {LEAD_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
        </select>
        <select
          className={styles.select}
          style={{ width: 'auto' }}
          value={followUpFilter}
          onChange={(e) => setFollowUpFilter(e.target.value as FollowUpFilter)}
        >
          <option value="all">All follow-ups</option>
          <option value="overdue">Overdue</option>
          <option value="today">Due today</option>
          <option value="upcoming">Upcoming</option>
          <option value="none">Not scheduled</option>
        </select>
        <select
          className={styles.select}
          style={{ width: 'auto', maxWidth: 190 }}
          value={staffFilter}
          onChange={(e) => setStaffFilter(e.target.value)}
        >
          <option value="all">All staff</option>
          <option value="unassigned">Unassigned</option>
          {staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select
          className={styles.select}
          style={{ width: 'auto', maxWidth: 190 }}
          value={campaignFilter}
          onChange={(e) => setCampaignFilter(e.target.value)}
        >
          <option value="all">All campaigns</option>
          {data.campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Lead</th>
              <th>Contact</th>
              <th>Interest</th>
              <th>Est. Value</th>
              <th>Status</th>
              <th>Next Follow-up</th>
              <th>Updated</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {leads.length === 0 && (
              <tr><td colSpan={8}><div className={styles.emptyState}>No leads match your filters.</div></td></tr>
            )}
            {leads.map((lead) => (
              <tr key={lead.id}>
                <td>
                  <Link href={`/admin/leads/${lead.id}`} className={styles.rowLink}>
                    <span className={styles.cellMain}>{lead.name || lead.company}</span>
                    <span className={styles.cellSub}>
                      {lead.name ? `${lead.company} · ` : ''}
                      {lead.city ? `${lead.city} · ` : ''}
                      {labelize(lead.source)}
                      {lead.campaignId && campaignName(lead.campaignId)
                        ? <> · {campaignName(lead.campaignId)}</>
                        : ''}
                      {lead.assignedTo && staffName(lead.assignedTo)
                        ? <> · <span style={{ color: 'var(--accent-soft)' }}>{staffName(lead.assignedTo)}</span></>
                        : ''}
                    </span>
                  </Link>
                  <NoteLine lead={lead} />
                </td>
                <td>
                  {lead.email || lead.phone || '—'}
                  <span className={styles.cellSub}>
                    {lead.email ? lead.phone : (lead.altPhone ?? '')}
                    {lead.whatsapp && lead.whatsapp !== lead.phone ? ` · WA ${lead.whatsapp}` : ''}
                  </span>
                </td>
                <td>{lead.serviceInterest}</td>
                <td className={styles.cellMono}>{formatINRCompact(lead.estimatedValue)}</td>
                <td><StatusBadge status={lead.status} /></td>
                <td><FollowUpCell lead={lead} /></td>
                <td className={styles.cellMono}>{formatDate(lead.updatedAt)}</td>
                <td>
                  <div className={styles.actionsCell}>
                    <Link href={`/admin/leads/${lead.id}`} className={styles.btnIcon} title="View lead">
                      <Eye size={15} />
                    </Link>
                    {isOpen(lead) && (
                      <>
                        <button type="button" className={styles.btnIcon} title="Log follow-up" onClick={() => setFuLead(lead)}>
                          <PhoneCall size={15} />
                        </button>
                        <button type="button" className={styles.btnIcon} title="Convert to client" onClick={() => handleConvert(lead)}>
                          <UserCheck size={15} />
                        </button>
                      </>
                    )}
                    <button type="button" className={styles.btnIcon} title="Edit" onClick={() => { setEditingLead(lead); setFormOpen(true); }}>
                      <Pencil size={15} />
                    </button>
                    <button type="button" className={styles.btnIconDanger} title="Delete" onClick={() => handleDelete(lead)}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {formOpen && <LeadFormModal lead={editingLead} onClose={() => setFormOpen(false)} />}
      {fuLead && <FollowUpModal lead={fuLead} onClose={() => setFuLead(null)} />}

      {importResult && (
        <Modal title={`Import Leads — ${importFileName}`} onClose={() => setImportResult(null)}>
          {importResult.leads.length === 0 ? (
            <>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                No importable rows found. Make sure the CSV has a header row with at least a
                clinic/company name or contact name column.
              </p>
              <div className={styles.modalFooter}>
                <button type="button" className={styles.btnGhost} onClick={() => setImportResult(null)}>Close</button>
              </div>
            </>
          ) : (
            <>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 14 }}>
                <strong style={{ color: "var(--text-primary)" }}>{importResult.leads.length}</strong> lead{importResult.leads.length === 1 ? '' : 's'} ready to import
                {importResult.skippedRows > 0 && <> · {importResult.skippedRows} row{importResult.skippedRows === 1 ? '' : 's'} skipped (no name)</>}.
                Imported leads start as <strong style={{ color: 'var(--accent-soft)' }}>New</strong> with
                source <strong style={{ color: 'var(--accent-soft)' }}>Cold Outreach</strong>; duplicates already in the panel are skipped.
              </p>

              {importResult.unmappedHeaders.length > 0 && (
                <p style={{ fontSize: '0.78rem', color: "var(--warning)", marginBottom: 14 }}>
                  Ignored columns: {importResult.unmappedHeaders.join(', ')}
                </p>
              )}

              <div style={{ maxHeight: 170, overflowY: 'auto', marginBottom: 16 }}>
                {importResult.leads.slice(0, 8).map((l, i) => (
                  <div className={styles.statRow} key={i}>
                    <div>
                      <span className={styles.cellMain}>{l.company}</span>
                      <span className={styles.cellSub}>
                        {[l.name, l.city, l.phone].filter(Boolean).join(' · ') || '—'}
                      </span>
                    </div>
                  </div>
                ))}
                {importResult.leads.length > 8 && (
                  <div className={styles.cellSub} style={{ padding: '8px 0' }}>
                    …and {importResult.leads.length - 8} more
                  </div>
                )}
              </div>

              <div className={styles.formGrid} style={{ marginBottom: 6 }}>
                <div className={styles.formField}>
                  <label className={styles.formLabel}>Service Interest for imported leads</label>
                  <select className={styles.select} value={importService}
                    onChange={(e) => setImportService(e.target.value)}>
                    {SERVICE_LINES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className={styles.formField}>
                  <label className={styles.formLabel}>Assign all to</label>
                  <select className={styles.select} value={importAssignTo}
                    onChange={(e) => setImportAssignTo(e.target.value)}>
                    <option value="">Unassigned</option>
                    {staff.filter((s) => s.active).map((s) => (
                      <option key={s.id} value={s.id}>{s.name}{s.role === 'admin' ? ' (Admin)' : ''}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className={styles.modalFooter}>
                <button type="button" className={styles.btnGhost} onClick={() => setImportResult(null)}>Cancel</button>
                <button type="button" className={styles.btnPrimary} onClick={confirmImport}>
                  <Upload size={14} /> Import {importResult.leads.length} Leads
                </button>
              </div>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
