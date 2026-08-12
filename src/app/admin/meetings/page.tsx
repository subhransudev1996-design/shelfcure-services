'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Plus, Search, Pencil, Trash2, Video, ExternalLink } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import {
  type Meeting, type MeetingMode,
  MEETING_MODES, labelize, formatDate,
} from '@/lib/admin/types';
import { Modal, StatusBadge } from '../components';
import styles from '../admin.module.css';

type Scope = 'none' | 'lead' | 'project';
type MeetingForm = Omit<Meeting, 'id' | 'createdAt'>;

const EMPTY_FORM: MeetingForm = {
  leadId: '', projectId: '', title: '', date: '', mode: 'video-call',
  staffAttendees: [], externalAttendees: '', recordingUrl: '', notes: '',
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
  const [form, setForm] = useState<MeetingForm>(() => ({
    ...EMPTY_FORM, leadId: prefillLeadId, projectId: prefillProjectId,
    date: new Date().toISOString().slice(0, 10),
  }));
  const [scope, setScope] = useState<Scope>(() => (prefillLeadId ? 'lead' : prefillProjectId ? 'project' : 'none'));

  const leadName = (id: string) => data.leads.find((l) => l.id === id)?.company ?? 'Unknown lead';
  const projectName = (id: string) => data.projects.find((p) => p.id === id)?.name ?? 'Unknown project';
  const staffName = (id: string) => staff.find((s) => s.id === id)?.name ?? '';

  const meetings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...data.meetings]
      .filter((m) => {
        if (modeFilter !== 'all' && m.mode !== modeFilter) return false;
        if (!q) return true;
        return [m.title, m.externalAttendees, m.notes].join(' ').toLowerCase().includes(q);
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [data.meetings, search, modeFilter]);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, date: new Date().toISOString().slice(0, 10) });
    setScope('none');
    setModalOpen(true);
  };
  const openEdit = (m: Meeting) => {
    setEditingId(m.id);
    setForm({
      leadId: m.leadId, projectId: m.projectId, title: m.title, date: m.date, mode: m.mode,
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
        <select className={styles.select} style={{ width: 'auto' }} value={modeFilter}
          onChange={(e) => setModeFilter(e.target.value as 'all' | MeetingMode)}>
          <option value="all">All modes</option>
          {MEETING_MODES.map((m) => <option key={m} value={m}>{labelize(m)}</option>)}
        </select>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Meeting</th>
              <th>Linked To</th>
              <th>Mode</th>
              <th>Date</th>
              <th>Attendees</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {meetings.length === 0 && (
              <tr><td colSpan={6}><div className={styles.emptyState}>No meetings match your filters.</div></td></tr>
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
                <td><StatusBadge status={m.mode} /></td>
                <td className={styles.cellMono}>{formatDate(m.date)}</td>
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
                <label className={styles.formLabel}>Date</label>
                <input className={styles.input} type="date" value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Mode</label>
                <select className={styles.select} value={form.mode}
                  onChange={(e) => setForm({ ...form, mode: e.target.value as MeetingMode })}>
                  {MEETING_MODES.map((m) => <option key={m} value={m}>{labelize(m)}</option>)}
                </select>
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
