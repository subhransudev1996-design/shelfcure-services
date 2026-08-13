'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Plus, Search, Pencil, Trash2, Video, ExternalLink } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import {
  type Meeting, type MeetingMode, type MeetingStatus,
  MEETING_MODES, MEETING_STATUSES, labelize,
} from '@/lib/admin/types';
import { Modal, StatusBadge } from '../components';
import styles from '../admin.module.css';

type Scope = 'none' | 'lead' | 'project';
type MeetingForm = Omit<Meeting, 'id' | 'createdAt' | 'endsAt'>;

const IST = 'Asia/Kolkata';

/**
 * Always render in IST, never in the browser's zone. A meeting is with a lead
 * in India; showing it in whatever timezone the laptop happens to be set to is
 * how someone joins a call an hour late.
 */
function formatIst(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    timeZone: IST, day: '2-digit', month: 'short',
    hour: 'numeric', minute: '2-digit', hour12: true,
  });
}

/** <input type="datetime-local"> speaks local wall-clock; the store speaks ISO. */
function toLocalInput(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
function fromLocalInput(v: string): string {
  if (!v) return '';
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString();
}

function defaultSlot(): string {
  // Tomorrow 11:00 local — a sane default that is never in the past.
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(11, 0, 0, 0);
  return d.toISOString();
}

const EMPTY_FORM: MeetingForm = {
  leadId: '', projectId: '', title: '', scheduledAt: '', mode: 'video-call',
  durationMins: 20, status: 'scheduled', ownerId: null, bookedBy: 'human',
  meetLink: '', staffAttendees: [], externalAttendees: '', recordingUrl: '', notes: '',
};

export default function MeetingsPage() {
  return (
    <Suspense fallback={null}>
      <MeetingsPageInner />
    </Suspense>
  );
}

function MeetingsPageInner() {
  const { data, staff, ready, addMeeting, updateMeeting, deleteMeeting } = useAdmin();
  const searchParams = useSearchParams();
  const prefillLeadId = searchParams.get('lead') ?? '';
  const prefillProjectId = searchParams.get('project') ?? '';

  const [search, setSearch] = useState('');
  const [modeFilter, setModeFilter] = useState<'all' | MeetingMode>('all');
  const [modalOpen, setModalOpen] = useState(() => Boolean(prefillLeadId || prefillProjectId));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'upcoming' | MeetingStatus>('upcoming');
  const [form, setForm] = useState<MeetingForm>(() => ({
    ...EMPTY_FORM, leadId: prefillLeadId, projectId: prefillProjectId,
    scheduledAt: defaultSlot(),
  }));
  const [scope, setScope] = useState<Scope>(() => (prefillLeadId ? 'lead' : prefillProjectId ? 'project' : 'none'));

  const leadName = (id: string) => data.leads.find((l) => l.id === id)?.company ?? 'Unknown lead';
  const projectName = (id: string) => data.projects.find((p) => p.id === id)?.name ?? 'Unknown project';
  const staffName = (id: string) => staff.find((s) => s.id === id)?.name ?? '';

  const now = Date.now();

  const meetings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...data.meetings]
      .filter((m) => {
        if (modeFilter !== 'all' && m.mode !== modeFilter) return false;
        if (statusFilter === 'upcoming') {
          if (!['scheduled', 'confirmed'].includes(m.status)) return false;
          if (new Date(m.scheduledAt).getTime() < now) return false;
        } else if (statusFilter !== 'all' && m.status !== statusFilter) {
          return false;
        }
        if (!q) return true;
        return [m.title, m.externalAttendees, m.notes].join(' ').toLowerCase().includes(q);
      })
      // Upcoming reads best soonest-first; history reads best newest-first.
      .sort((a, b) => (statusFilter === 'upcoming'
        ? a.scheduledAt.localeCompare(b.scheduledAt)
        : b.scheduledAt.localeCompare(a.scheduledAt)));
  }, [data.meetings, search, modeFilter, statusFilter, now]);

  /**
   * Started more than 10 minutes ago and still merely 'scheduled'. Nobody
   * recorded whether it happened — the panel surfaces this because
   * meeting-reminders cannot: notifications.user_id is a foreign key to
   * profiles, and panel staff have no profiles row.
   */
  const awaitingOutcome = useMemo(
    () => data.meetings.filter(
      (m) => m.status === 'scheduled' && new Date(m.scheduledAt).getTime() < now - 10 * 60_000,
    ),
    [data.meetings, now],
  );

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, scheduledAt: defaultSlot() });
    setScope('none');
    setModalOpen(true);
  };
  const openEdit = (m: Meeting) => {
    setEditingId(m.id);
    setForm({
      leadId: m.leadId, projectId: m.projectId, title: m.title,
      scheduledAt: m.scheduledAt, durationMins: m.durationMins, status: m.status,
      ownerId: m.ownerId, bookedBy: m.bookedBy, meetLink: m.meetLink, mode: m.mode,
      staffAttendees: m.staffAttendees, externalAttendees: m.externalAttendees,
      recordingUrl: m.recordingUrl, notes: m.notes,
    });
    setScope(m.projectId ? 'project' : m.leadId ? 'lead' : 'none');
    setModalOpen(true);
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) updateMeeting(editingId, form);
    else addMeeting(form);
    setModalOpen(false);
  };
  const handleDelete = (m: Meeting) => {
    if (window.confirm(`Delete meeting "${m.title}"?`)) deleteMeeting(m.id);
  };

  if (!ready) return null;

  return (
    <>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>Meetings</h1>
          <p className={styles.pageSub}>{meetings.length} meeting{meetings.length === 1 ? '' : 's'} logged.</p>
        </div>
        <button type="button" className={styles.btnPrimary} onClick={openAdd}>
          <Plus size={15} /> Log Meeting
        </button>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.searchBox}>
          <Search size={15} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, attendees, notes…"
          />
        </div>
        <select className={styles.select} style={{ width: 'auto' }} value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | 'upcoming' | MeetingStatus)}>
          <option value="upcoming">Upcoming</option>
          <option value="all">All</option>
          {MEETING_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
        </select>
        <select className={styles.select} style={{ width: 'auto' }} value={modeFilter}
          onChange={(e) => setModeFilter(e.target.value as 'all' | MeetingMode)}>
          <option value="all">All modes</option>
          {MEETING_MODES.map((m) => <option key={m} value={m}>{labelize(m)}</option>)}
        </select>
      </div>

      {awaitingOutcome.length > 0 && (
        <div className={styles.emptyState} style={{
          textAlign: 'left', marginBottom: 14,
          background: 'var(--warning-bg)', border: '1px solid var(--warning-border)',
          color: 'var(--warning)', borderRadius: 10, padding: '11px 14px',
        }}>
          <strong>{awaitingOutcome.length} meeting{awaitingOutcome.length === 1 ? '' : 's'} awaiting an outcome.</strong>{' '}
          The time has passed and {awaitingOutcome.length === 1 ? 'it is' : 'they are'} still
          marked scheduled — mark {awaitingOutcome.length === 1 ? 'it' : 'them'} completed or a no-show.
        </div>
      )}

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Meeting</th>
              <th>Linked To</th>
              <th>When (IST)</th>
              <th>Status</th>
              <th>Mode</th>
              <th>Attendees</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {meetings.length === 0 && (
              <tr><td colSpan={7}><div className={styles.emptyState}>No meetings match your filters.</div></td></tr>
            )}
            {meetings.map((m) => (
              <tr key={m.id}>
                <td>
                  <span className={styles.cellMain}>{m.title}</span>
                  {m.recordingUrl && (
                    <span className={styles.cellSub}>
                      <a href={m.recordingUrl} target="_blank" rel="noopener noreferrer" className={styles.rowLink} style={{ color: 'var(--accent-soft)' }}>
                        <Video size={11} style={{ verticalAlign: -1 }} /> Recording <ExternalLink size={10} style={{ verticalAlign: -1 }} />
                      </a>
                    </span>
                  )}
                </td>
                <td>
                  {m.projectId ? (
                    <Link href={`/admin/projects/${m.projectId}`} className={styles.rowLink}>{projectName(m.projectId)}</Link>
                  ) : m.leadId ? (
                    <Link href={`/admin/leads/${m.leadId}`} className={styles.rowLink}>{leadName(m.leadId)}</Link>
                  ) : (
                    <span style={{ color: 'rgba(203,213,225,0.5)' }}>Internal</span>
                  )}
                </td>
                <td className={styles.cellMono}>
                  {formatIst(m.scheduledAt)}
                  <span className={styles.cellSub}>
                    {m.durationMins} min
                    {m.bookedBy === 'ai' && ' · booked by AI'}
                  </span>
                </td>
                <td><StatusBadge status={m.status} /></td>
                <td><StatusBadge status={m.mode} /></td>
                <td>
                  {m.staffAttendees.map((id) => staffName(id)).filter(Boolean).join(', ') || '—'}
                  {m.externalAttendees && <span className={styles.cellSub}>+ {m.externalAttendees}</span>}
                </td>
                <td>
                  <div className={styles.actionsCell}>
                    <button type="button" className={styles.btnIcon} title="Edit" onClick={() => openEdit(m)}>
                      <Pencil size={15} />
                    </button>
                    <button type="button" className={styles.btnIconDanger} title="Delete" onClick={() => handleDelete(m)}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <Modal title={editingId ? 'Edit Meeting' : 'Log Meeting'} onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Title *</label>
                <input className={styles.input} required value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Starts *</label>
                <input className={styles.input} type="datetime-local" required
                  value={toLocalInput(form.scheduledAt)}
                  onChange={(e) => setForm({ ...form, scheduledAt: fromLocalInput(e.target.value) })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Duration (minutes)</label>
                <input className={styles.input} type="number" min={5} max={480} step={5}
                  value={form.durationMins}
                  onChange={(e) => setForm({ ...form, durationMins: Number(e.target.value) || 20 })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Owner</label>
                <select className={styles.select} value={form.ownerId ?? ''}
                  onChange={(e) => setForm({ ...form, ownerId: e.target.value || null })}>
                  <option value="">Unassigned</option>
                  {staff.filter((s) => s.active).map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
                {/* The owner is what makes the slot unavailable to anyone else.
                    Leaving it unassigned means the AI can still offer this time. */}
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Status</label>
                <select className={styles.select} value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as MeetingStatus })}>
                  {MEETING_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Mode</label>
                <select className={styles.select} value={form.mode}
                  onChange={(e) => setForm({ ...form, mode: e.target.value as MeetingMode })}>
                  {MEETING_MODES.map((m) => <option key={m} value={m}>{labelize(m)}</option>)}
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Meeting link</label>
                <input className={styles.input} value={form.meetLink ?? ''}
                  placeholder="https://meet.google.com/…"
                  onChange={(e) => setForm({ ...form, meetLink: e.target.value })} />
              </div>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Linked To</label>
                <select className={styles.select} value={scope}
                  onChange={(e) => {
                    const next = e.target.value as Scope;
                    setScope(next);
                    setForm({ ...form, leadId: '', projectId: '' });
                  }}>
                  <option value="none">Internal (not linked)</option>
                  <option value="lead">A Lead</option>
                  <option value="project">A Project</option>
                </select>
              </div>
              {scope === 'lead' && (
                <div className={styles.formFieldFull}>
                  <label className={styles.formLabel}>Lead</label>
                  <select className={styles.select} value={form.leadId}
                    onChange={(e) => setForm({ ...form, leadId: e.target.value })}>
                    <option value="" disabled>Select lead…</option>
                    {data.leads.map((l) => <option key={l.id} value={l.id}>{l.company}</option>)}
                  </select>
                </div>
              )}
              {scope === 'project' && (
                <div className={styles.formFieldFull}>
                  <label className={styles.formLabel}>Project</label>
                  <select className={styles.select} value={form.projectId}
                    onChange={(e) => setForm({ ...form, projectId: e.target.value })}>
                    <option value="" disabled>Select project…</option>
                    {data.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
              )}
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Staff Attendees</label>
                <select className={styles.select} multiple style={{ height: 90 }} value={form.staffAttendees}
                  onChange={(e) => setForm({
                    ...form,
                    staffAttendees: Array.from(e.target.selectedOptions).map((o) => o.value),
                  })}>
                  {staff.filter((s) => s.active).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>External Attendees</label>
                <input className={styles.input} value={form.externalAttendees} placeholder="Client names / emails, comma separated"
                  onChange={(e) => setForm({ ...form, externalAttendees: e.target.value })} />
              </div>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Recording URL</label>
                <input className={styles.input} value={form.recordingUrl}
                  onChange={(e) => setForm({ ...form, recordingUrl: e.target.value })} />
              </div>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Notes</label>
                <textarea className={styles.textarea} value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button type="button" className={styles.btnGhost} onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className={styles.btnPrimary}>{editingId ? 'Save Changes' : 'Log Meeting'}</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
