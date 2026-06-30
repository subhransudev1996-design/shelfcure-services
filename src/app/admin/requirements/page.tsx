'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Plus, Search, ArrowUpRight } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import {
  type RequirementStatus,
  REQUIREMENT_STATUSES, labelize, formatDate,
} from '@/lib/admin/types';
import { Modal, StatusBadge } from '../components';
import styles from '../admin.module.css';

type Scope = 'lead' | 'project';

export default function RequirementsPage() {
  return (
    <Suspense fallback={null}>
      <RequirementsPageInner />
    </Suspense>
  );
}

function RequirementsPageInner() {
  const { data, ready, addRequirement } = useAdmin();
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefillLeadId = searchParams.get('lead') ?? '';
  const prefillProjectId = searchParams.get('project') ?? '';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | RequirementStatus>('all');
  const [modalOpen, setModalOpen] = useState(() => Boolean(prefillLeadId || prefillProjectId));
  const [title, setTitle] = useState('');
  const [scope, setScope] = useState<Scope>(() => (prefillLeadId ? 'lead' : 'project'));
  const [scopeId, setScopeId] = useState(() => prefillLeadId || prefillProjectId);

  const leadName = (id: string) => data.leads.find((l) => l.id === id)?.company ?? 'Unknown lead';
  const projectName = (id: string) => data.projects.find((p) => p.id === id)?.name ?? 'Unknown project';

  const requirements = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...data.requirements]
      .filter((r) => {
        if (statusFilter !== 'all' && r.status !== statusFilter) return false;
        if (!q) return true;
        return r.title.toLowerCase().includes(q);
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [data.requirements, search, statusFilter]);

  const openAdd = () => {
    setTitle('');
    setScope('project');
    setScopeId('');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scopeId) return;
    const id = addRequirement({
      title,
      content: '',
      leadId: scope === 'lead' ? scopeId : '',
      projectId: scope === 'project' ? scopeId : '',
    });
    setModalOpen(false);
    router.push(`/admin/requirements/${id}`);
  };

  if (!ready) return null;

  return (
    <>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>Requirements</h1>
          <p className={styles.pageSub}>{requirements.length} document{requirements.length === 1 ? '' : 's'} across leads and projects.</p>
        </div>
        <button type="button" className={styles.btnPrimary} onClick={openAdd}>
          <Plus size={15} /> Add Requirement
        </button>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.searchBox}>
          <Search size={15} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title…"
          />
        </div>
        <select className={styles.select} style={{ width: 'auto' }} value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | RequirementStatus)}>
          <option value="all">All statuses</option>
          {REQUIREMENT_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
        </select>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Document</th>
              <th>Linked To</th>
              <th>Version</th>
              <th>Status</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody>
            {requirements.length === 0 && (
              <tr><td colSpan={5}><div className={styles.emptyState}>No requirement documents match your filters.</div></td></tr>
            )}
            {requirements.map((r) => (
              <tr key={r.id}>
                <td>
                  <Link href={`/admin/requirements/${r.id}`} className={styles.rowLink}>
                    <span className={styles.cellMain}>{r.title} <ArrowUpRight size={12} style={{ verticalAlign: -1, opacity: 0.5 }} /></span>
                  </Link>
                </td>
                <td>
                  {r.projectId ? (
                    <Link href={`/admin/projects/${r.projectId}`} className={styles.rowLink}>{projectName(r.projectId)}</Link>
                  ) : r.leadId ? (
                    <Link href={`/admin/leads/${r.leadId}`} className={styles.rowLink}>{leadName(r.leadId)}</Link>
                  ) : '—'}
                </td>
                <td className={styles.cellMono}>v{r.versionNumber}</td>
                <td><StatusBadge status={r.status} /></td>
                <td className={styles.cellMono}>{formatDate(r.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <Modal title="Add Requirement" onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Title *</label>
                <input className={styles.input} required value={title}
                  onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Attach to</label>
                <select className={styles.select} value={scope}
                  onChange={(e) => { setScope(e.target.value as Scope); setScopeId(''); }}>
                  <option value="project">A Project</option>
                  <option value="lead">A Lead</option>
                </select>
              </div>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>{scope === 'project' ? 'Project' : 'Lead'} *</label>
                <select className={styles.select} required value={scopeId}
                  onChange={(e) => setScopeId(e.target.value)}>
                  <option value="" disabled>Select {scope}…</option>
                  {scope === 'project'
                    ? data.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)
                    : data.leads.map((l) => <option key={l.id} value={l.id}>{l.company}</option>)}
                </select>
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button type="button" className={styles.btnGhost} onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className={styles.btnPrimary}>Create &amp; Open</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
