'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Search, Pencil, Trash2, Bug as BugIcon } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import {
  type Bug, type BugSeverity, type BugStatus, BUG_SEVERITIES, BUG_STATUSES, TASK_ASSIGNABLE_ROLES,
  labelize, formatDate, resolutionDays,
} from '@/lib/admin/types';
import { Modal, StatusBadge } from '../components';
import styles from '../admin.module.css';

type BugForm = Omit<Bug, 'id' | 'createdAt' | 'resolvedAt' | 'reportedBy'>;

const EMPTY_BUG: BugForm = {
  projectId: '', taskId: '', title: '', description: '', severity: 'medium', status: 'open', assignee: '',
};

export default function BugsPage() {
  const { data, staff, profile, ready, addBug, updateBug, deleteBug } = useAdmin();
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState<'all' | BugSeverity>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | BugStatus>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<BugForm>(EMPTY_BUG);

  const assignableStaff = useMemo(
    () => staff.filter((s) => s.active && TASK_ASSIGNABLE_ROLES.includes(s.role)),
    [staff],
  );
  const projectName = (id: string) => data.projects.find((p) => p.id === id)?.name ?? 'Unknown project';
  const staffName = (id: string) => staff.find((s) => s.id === id)?.name ?? 'Unassigned';
  const projectTasks = (projectId: string) => data.tasks.filter((t) => t.projectId === projectId);

  const bugs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...data.bugs]
      .filter((b) => {
        if (projectFilter !== 'all' && b.projectId !== projectFilter) return false;
        if (severityFilter !== 'all' && b.severity !== severityFilter) return false;
        if (statusFilter !== 'all' && b.status !== statusFilter) return false;
        if (!q) return true;
        return [b.title, b.description, projectName(b.projectId), staffName(b.assignee)]
          .join(' ').toLowerCase().includes(q);
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, search, projectFilter, severityFilter, statusFilter]);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_BUG);
    setModalOpen(true);
  };

  const openEdit = (b: Bug) => {
    setEditingId(b.id);
    setForm({
      projectId: b.projectId, taskId: b.taskId, title: b.title, description: b.description,
      severity: b.severity, status: b.status, assignee: b.assignee,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) updateBug(editingId, form);
    else addBug({ ...form, reportedBy: profile?.id ?? '' });
    setModalOpen(false);
  };

  const handleDelete = (b: Bug) => {
    if (window.confirm(`Delete bug "${b.title}"?`)) deleteBug(b.id);
  };

  if (!ready) return null;

  return (
    <>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>Bugs</h1>
          <p className={styles.pageSub}>Cross-project QA triage and bug tracking.</p>
        </div>
        <button type="button" className={styles.btnPrimary} onClick={openAdd}>
          <Plus size={15} /> Add Bug
        </button>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.searchBox}>
          <Search size={15} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, description, project, assignee…"
          />
        </div>
        <select className={styles.select} style={{ width: 'auto' }} value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}>
          <option value="all">All projects</option>
          {data.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <select className={styles.select} style={{ width: 'auto' }} value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value as 'all' | BugSeverity)}>
          <option value="all">All severities</option>
          {BUG_SEVERITIES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
        </select>
        <select className={styles.select} style={{ width: 'auto' }} value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | BugStatus)}>
          <option value="all">All statuses</option>
          {BUG_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
        </select>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Title</th>
              <th>Project</th>
              <th>Severity</th>
              <th>Status</th>
              <th>Assignee</th>
              <th>Reported</th>
              <th>Resolution</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bugs.length === 0 && (
              <tr><td colSpan={8}><div className={styles.emptyState}>No bugs match your filters.</div></td></tr>
            )}
            {bugs.map((b) => {
              const days = resolutionDays(b);
              return (
                <tr key={b.id}>
                  <td className={styles.cellMain}>{b.title}</td>
                  <td>
                    <Link href={`/admin/projects/${b.projectId}`} className={styles.rowLink}>
                      {projectName(b.projectId)}
                    </Link>
                  </td>
                  <td><StatusBadge status={b.severity} /></td>
                  <td><StatusBadge status={b.status} /></td>
                  <td>{staffName(b.assignee)}</td>
                  <td className={styles.cellMono}>{formatDate(b.createdAt)}</td>
                  <td className={styles.cellMono}>{days !== null ? `${days}d` : '—'}</td>
                  <td>
                    <div className={styles.actionsCell}>
                      <button type="button" className={styles.btnIcon} title="Edit" onClick={() => openEdit(b)}>
                        <Pencil size={15} />
                      </button>
                      <button type="button" className={styles.btnIconDanger} title="Delete" onClick={() => handleDelete(b)}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <Modal title={editingId ? 'Edit Bug' : 'Add Bug'} onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>
                  <BugIcon size={13} style={{ marginRight: 5, verticalAlign: -2 }} />Title *
                </label>
                <input className={styles.input} required value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Description</label>
                <textarea className={styles.textarea} value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Project *</label>
                <select className={styles.select} required value={form.projectId}
                  onChange={(e) => setForm({ ...form, projectId: e.target.value, taskId: '' })}>
                  <option value="">Select a project…</option>
                  {data.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Linked Task</label>
                <select className={styles.select} value={form.taskId} disabled={!form.projectId}
                  onChange={(e) => setForm({ ...form, taskId: e.target.value })}>
                  <option value="">None</option>
                  {projectTasks(form.projectId).map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Assignee</label>
                <select className={styles.select} value={form.assignee}
                  onChange={(e) => setForm({ ...form, assignee: e.target.value })}>
                  <option value="">Unassigned</option>
                  {assignableStaff.map((s) => <option key={s.id} value={s.id}>{s.name} ({labelize(s.role)})</option>)}
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Severity</label>
                <select className={styles.select} value={form.severity}
                  onChange={(e) => setForm({ ...form, severity: e.target.value as BugSeverity })}>
                  {BUG_SEVERITIES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Status</label>
                <select className={styles.select} value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as BugStatus })}>
                  {BUG_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
                </select>
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button type="button" className={styles.btnGhost} onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className={styles.btnPrimary}>{editingId ? 'Save Changes' : 'Add Bug'}</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
