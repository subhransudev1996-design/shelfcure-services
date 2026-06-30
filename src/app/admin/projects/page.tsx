'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Search, Pencil, Trash2, ArrowUpRight, Download } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import {
  type Project, type ProjectStatus, PROJECT_STATUSES, SERVICE_LINES,
  labelize, formatINRCompact, formatDate, computeProgress,
} from '@/lib/admin/types';
import { toCsv, downloadCsv } from '@/lib/admin/csv';
import { Modal, StatusBadge } from '../components';
import styles from '../admin.module.css';

type ProjectForm = Omit<Project, 'id' | 'createdAt'>;

const EMPTY_FORM: ProjectForm = {
  name: '', clientId: '', service: SERVICE_LINES[0], status: 'planning',
  budget: 0, progress: 0, startDate: '', endDate: '', description: '', amcRenewalDate: '',
};

export default function ProjectsPage() {
  const { data, ready, addProject, updateProject, deleteProject } = useAdmin();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProjectForm>(EMPTY_FORM);

  const clientName = (id: string) =>
    data.clients.find((c) => c.id === id)?.company ?? 'Unknown client';

  const projects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.projects.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (!q) return true;
      return [p.name, p.service, clientName(p.clientId)].join(' ').toLowerCase().includes(q);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.projects, data.clients, search, statusFilter]);

  const finance = useMemo(() => {
    const map = new Map<string, { received: number; invested: number }>();
    for (const p of data.projects) map.set(p.id, { received: 0, invested: 0 });
    for (const pay of data.payments) {
      const f = map.get(pay.projectId);
      if (f && pay.status === 'paid') f.received += pay.amount;
    }
    for (const inv of data.investments) {
      const f = map.get(inv.projectId);
      if (f) f.invested += inv.amount;
    }
    return map;
  }, [data]);

  const progressFor = (project: Project) =>
    computeProgress(data.tasks.filter((t) => t.projectId === project.id)) ?? project.progress;

  const handleExport = () => {
    const rows = projects.map((p) => {
      const f = finance.get(p.id) ?? { received: 0, invested: 0 };
      return [
        p.name, clientName(p.clientId), p.service, labelize(p.status),
        p.budget, f.received, f.invested, f.received - f.invested, progressFor(p),
      ];
    });
    downloadCsv('shelfcure-projects.csv', toCsv(
      ['Project', 'Client', 'Service', 'Status', 'Budget', 'Received', 'Invested', 'Profit', 'Progress %'], rows,
    ));
  };

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, clientId: data.clients[0]?.id ?? '' });
    setModalOpen(true);
  };
  const openEdit = (project: Project) => {
    setEditingId(project.id);
    setForm({
      name: project.name, clientId: project.clientId, service: project.service,
      status: project.status, budget: project.budget, progress: project.progress,
      startDate: project.startDate, endDate: project.endDate, description: project.description,
      amcRenewalDate: project.amcRenewalDate,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) updateProject(editingId, form);
    else addProject(form);
    setModalOpen(false);
  };

  const handleDelete = (project: Project) => {
    if (window.confirm(`Delete project "${project.name}"? Its payments and investments will be removed too.`)) {
      deleteProject(project.id);
    }
  };

  if (!ready) return null;

  return (
    <>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>Projects</h1>
          <p className={styles.pageSub}>{projects.length} project{projects.length === 1 ? '' : 's'} · click a row for project-wise finance.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className={styles.btnGhost} onClick={handleExport}>
            <Download size={15} /> Export CSV
          </button>
          <button type="button" className={styles.btnPrimary} onClick={openAdd}>
            <Plus size={15} /> Add Project
          </button>
        </div>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.searchBox}>
          <Search size={15} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search project, client, service…"
          />
        </div>
        <select
          className={styles.select}
          style={{ width: 'auto' }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | ProjectStatus)}
        >
          <option value="all">All statuses</option>
          {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
        </select>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Project</th>
              <th>Client</th>
              <th>Budget</th>
              <th>Received</th>
              <th>Invested</th>
              <th>Profit</th>
              <th style={{ width: 130 }}>Progress</th>
              <th>Status</th>
              <th>Timeline</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.length === 0 && (
              <tr><td colSpan={10}><div className={styles.emptyState}>No projects match your filters.</div></td></tr>
            )}
            {projects.map((project) => {
              const f = finance.get(project.id) ?? { received: 0, invested: 0 };
              const profit = f.received - f.invested;
              const progress = progressFor(project);
              return (
                <tr key={project.id}>
                  <td>
                    <Link href={`/admin/projects/${project.id}`} className={styles.rowLink}>
                      <span className={styles.cellMain}>{project.name} <ArrowUpRight size={12} style={{ verticalAlign: -1, opacity: 0.5 }} /></span>
                      <span className={styles.cellSub}>{project.service}</span>
                    </Link>
                  </td>
                  <td>{clientName(project.clientId)}</td>
                  <td className={styles.cellMono}>{formatINRCompact(project.budget)}</td>
                  <td className={styles.cellMono}>{formatINRCompact(f.received)}</td>
                  <td className={styles.cellMono}>{formatINRCompact(f.invested)}</td>
                  <td className={styles.cellMono} style={{ color: profit >= 0 ? 'var(--color-neon-green)' : '#FF8FA3' }}>
                    {formatINRCompact(profit)}
                  </td>
                  <td>
                    <div className={styles.progressTrack}>
                      <div className={styles.progressFill} style={{ width: `${progress}%` }} />
                    </div>
                    <span className={styles.cellSub}>{progress}%</span>
                  </td>
                  <td><StatusBadge status={project.status} /></td>
                  <td className={styles.cellMono} style={{ fontSize: '0.75rem' }}>
                    {formatDate(project.startDate)}
                    <span className={styles.cellSub}>→ {formatDate(project.endDate)}</span>
                  </td>
                  <td>
                    <div className={styles.actionsCell}>
                      <button type="button" className={styles.btnIcon} title="Edit" onClick={() => openEdit(project)}>
                        <Pencil size={15} />
                      </button>
                      <button type="button" className={styles.btnIconDanger} title="Delete" onClick={() => handleDelete(project)}>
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
        <Modal title={editingId ? 'Edit Project' : 'Add Project'} onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Project Name *</label>
                <input className={styles.input} required value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Client *</label>
                <select className={styles.select} required value={form.clientId}
                  onChange={(e) => setForm({ ...form, clientId: e.target.value })}>
                  <option value="" disabled>Select client…</option>
                  {data.clients.map((c) => <option key={c.id} value={c.id}>{c.company}</option>)}
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Service Line</label>
                <select className={styles.select} value={form.service}
                  onChange={(e) => setForm({ ...form, service: e.target.value })}>
                  {SERVICE_LINES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Budget (₹)</label>
                <input className={styles.input} type="number" min={0} value={form.budget}
                  onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Progress (%)</label>
                <input className={styles.input} type="number" min={0} max={100} value={form.progress}
                  onChange={(e) => setForm({ ...form, progress: Math.min(100, Math.max(0, Number(e.target.value))) })} />
                <span className={styles.cellSub}>Used only until this project has tasks — then it&apos;s derived automatically.</span>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Start Date</label>
                <input className={styles.input} type="date" value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>End Date</label>
                <input className={styles.input} type="date" value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>AMC Renewal Date</label>
                <input className={styles.input} type="date" value={form.amcRenewalDate}
                  onChange={(e) => setForm({ ...form, amcRenewalDate: e.target.value })} />
                <span className={styles.cellSub}>Optional — leave blank if there&apos;s no maintenance contract.</span>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Status</label>
                <select className={styles.select} value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as ProjectStatus })}>
                  {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
                </select>
              </div>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Description</label>
                <textarea className={styles.textarea} value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button type="button" className={styles.btnGhost} onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className={styles.btnPrimary}>{editingId ? 'Save Changes' : 'Add Project'}</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
