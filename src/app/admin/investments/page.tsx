'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Search, Pencil, Trash2, Wallet, Building2, FolderKanban } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import {
  type Investment, type InvestmentCategory, INVESTMENT_CATEGORIES,
  labelize, formatINR, formatINRCompact, formatDate,
} from '@/lib/admin/types';
import { Modal } from '../components';
import styles from '../admin.module.css';

type InvestmentForm = Omit<Investment, 'id'>;

// A categorical palette, not a brand one: these slices only work if they stay
// visually distinct, so they are spaced around the wheel rather than being
// shades of the accent. Brand green leads because salaries are the largest
// line; the rest are deliberately non-green so neighbouring slices never blur.
const CATEGORY_COLORS: Record<string, string> = {
  'salaries': '#52D831',
  'infrastructure': '#4aa3e8',
  'software-licenses': '#a78bfa',
  'marketing': '#e8b04a',
  'outsourcing': '#4ae8c0',
  'equipment': '#e8804a',
  'office': '#e87ba8',
  'other': '#94a3b8',
};

export default function InvestmentsPage() {
  const { data, ready, addInvestment, updateInvestment, deleteInvestment } = useAdmin();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | InvestmentCategory>('all');
  const [scopeFilter, setScopeFilter] = useState<'all' | 'company' | 'project'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<InvestmentForm>({
    projectId: '', category: 'infrastructure', amount: 0, date: '', description: '', campaignId: '',
  });

  const campaignName = (id: string) =>
    id ? (data.campaigns.find((c) => c.id === id)?.name ?? 'Unknown campaign') : '';

  const projectName = (id: string) =>
    id ? (data.projects.find((p) => p.id === id)?.name ?? 'Unknown project') : 'Company-level';

  const investments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...data.investments]
      .filter((i) => {
        if (categoryFilter !== 'all' && i.category !== categoryFilter) return false;
        if (scopeFilter === 'company' && i.projectId) return false;
        if (scopeFilter === 'project' && !i.projectId) return false;
        if (!q) return true;
        return [i.description, labelize(i.category), projectName(i.projectId)]
          .join(' ').toLowerCase().includes(q);
      })
      .sort((a, b) => b.date.localeCompare(a.date));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, search, categoryFilter, scopeFilter]);

  const totals = useMemo(() => {
    const total = data.investments.reduce((s, i) => s + i.amount, 0);
    const company = data.investments.filter((i) => !i.projectId).reduce((s, i) => s + i.amount, 0);
    return { total, company, project: total - company };
  }, [data.investments]);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const i of data.investments) {
      map.set(i.category, (map.get(i.category) ?? 0) + i.amount);
    }
    const rows = [...map.entries()].sort((a, b) => b[1] - a[1]);
    const max = Math.max(1, ...rows.map(([, v]) => v));
    return { rows, max };
  }, [data.investments]);

  const byProject = useMemo(() => {
    const map = new Map<string, number>();
    for (const i of data.investments) {
      if (i.projectId) map.set(i.projectId, (map.get(i.projectId) ?? 0) + i.amount);
    }
    const rows = [...map.entries()].sort((a, b) => b[1] - a[1]);
    const max = Math.max(1, ...rows.map(([, v]) => v));
    return { rows, max };
  }, [data.investments]);

  const openAdd = () => {
    setEditingId(null);
    setForm({
      projectId: '', category: 'infrastructure', amount: 0,
      date: new Date().toISOString().slice(0, 10), description: '', campaignId: '',
    });
    setModalOpen(true);
  };

  const openEdit = (i: Investment) => {
    setEditingId(i.id);
    setForm({
      projectId: i.projectId, category: i.category, amount: i.amount,
      date: i.date, description: i.description, campaignId: i.campaignId ?? '',
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) updateInvestment(editingId, form);
    else addInvestment(form);
    setModalOpen(false);
  };

  if (!ready) return null;

  return (
    <>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>Investments</h1>
          <p className={styles.pageSub}>Company overheads and project-wise expenses.</p>
        </div>
        <button type="button" className={styles.btnPrimary} onClick={openAdd}>
          <Plus size={15} /> Add Investment
        </button>
      </div>

      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}><Wallet size={13} /> Total Invested</div>
          <div className={styles.kpiValue}>{formatINRCompact(totals.total)}</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}><Building2 size={13} /> Company-level</div>
          <div className={styles.kpiValue}>{formatINRCompact(totals.company)}</div>
          <div className={styles.kpiHint}>Salaries, office, marketing…</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}><FolderKanban size={13} /> Project-wise</div>
          <div className={`${styles.kpiValue} ${styles.kpiCyan}`}>{formatINRCompact(totals.project)}</div>
          <div className={styles.kpiHint}>Attributed to specific projects</div>
        </div>
      </div>

      <div className={styles.grid2}>
        <div className={styles.card}>
          <div className={styles.cardTitle}>By Category</div>
          {byCategory.rows.map(([cat, amount]) => (
            <div className={styles.breakdownRow} key={cat}>
              <span className={styles.breakdownLabel}>
                <span className={styles.legendDot} style={{ background: CATEGORY_COLORS[cat] ?? '#94A3B8' }} />
                {labelize(cat)}
              </span>
              <div className={styles.progressTrack}>
                <div
                  className={styles.progressFill}
                  style={{
                    width: `${(amount / byCategory.max) * 100}%`,
                    background: CATEGORY_COLORS[cat] ?? '#94A3B8',
                    boxShadow: 'none',
                  }}
                />
              </div>
              <span className={styles.breakdownValue}>{formatINRCompact(amount)}</span>
            </div>
          ))}
          {byCategory.rows.length === 0 && <div className={styles.emptyState}>No investments yet.</div>}
        </div>

        <div className={styles.card}>
          <div className={styles.cardTitle}>By Project</div>
          {byProject.rows.map(([projId, amount]) => (
            <div className={styles.breakdownRow} key={projId}>
              <span className={styles.breakdownLabel}>
                <Link href={`/admin/projects/${projId}`} className={styles.rowLink}>
                  {projectName(projId)}
                </Link>
              </span>
              <div className={styles.progressTrack}>
                <div className={styles.progressFill} style={{ width: `${(amount / byProject.max) * 100}%` }} />
              </div>
              <span className={styles.breakdownValue}>{formatINRCompact(amount)}</span>
            </div>
          ))}
          {byProject.rows.length === 0 && <div className={styles.emptyState}>No project investments yet.</div>}
        </div>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.searchBox}>
          <Search size={15} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search description, category, project…"
          />
        </div>
        <select className={styles.select} style={{ width: 'auto' }} value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'all' | InvestmentCategory)}>
          <option value="all">All categories</option>
          {INVESTMENT_CATEGORIES.map((c) => <option key={c} value={c}>{labelize(c)}</option>)}
        </select>
        <select className={styles.select} style={{ width: 'auto' }} value={scopeFilter}
          onChange={(e) => setScopeFilter(e.target.value as 'all' | 'company' | 'project')}>
          <option value="all">All scopes</option>
          <option value="company">Company-level</option>
          <option value="project">Project-wise</option>
        </select>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Description</th>
              <th>Category</th>
              <th>Scope</th>
              <th>Campaign</th>
              <th>Amount</th>
              <th>Date</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {investments.length === 0 && (
              <tr><td colSpan={7}><div className={styles.emptyState}>No investments match your filters.</div></td></tr>
            )}
            {investments.map((i) => (
              <tr key={i.id}>
                <td className={styles.cellMain}>{i.description || '—'}</td>
                <td>
                  <span className={styles.legendDot} style={{ background: CATEGORY_COLORS[i.category] ?? '#94A3B8' }} />
                  {labelize(i.category)}
                </td>
                <td>
                  {i.projectId ? (
                    <Link href={`/admin/projects/${i.projectId}`} className={styles.rowLink}>
                      {projectName(i.projectId)}
                    </Link>
                  ) : (
                    <span style={{ color: 'rgba(203,213,225,0.5)' }}>Company-level</span>
                  )}
                </td>
                <td>
                  {i.campaignId
                    ? <Link href={`/admin/leads?campaign=${i.campaignId}`} className={styles.rowLink}>{campaignName(i.campaignId)}</Link>
                    : <span style={{ color: 'rgba(203,213,225,0.35)' }}>—</span>}
                </td>
                <td className={styles.cellMono}>{formatINR(i.amount)}</td>
                <td className={styles.cellMono}>{formatDate(i.date)}</td>
                <td>
                  <div className={styles.actionsCell}>
                    <button type="button" className={styles.btnIcon} title="Edit" onClick={() => openEdit(i)}>
                      <Pencil size={15} />
                    </button>
                    <button type="button" className={styles.btnIconDanger} title="Delete"
                      onClick={() => { if (window.confirm('Delete this investment entry?')) deleteInvestment(i.id); }}>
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
        <Modal title={editingId ? 'Edit Investment' : 'Add Investment'} onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Scope</label>
                <select className={styles.select} value={form.projectId}
                  onChange={(e) => setForm({ ...form, projectId: e.target.value })}>
                  <option value="">Company-level (no project)</option>
                  {data.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Category</label>
                <select className={styles.select} value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as InvestmentCategory })}>
                  {INVESTMENT_CATEGORIES.map((c) => <option key={c} value={c}>{labelize(c)}</option>)}
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Amount (₹) *</label>
                <input className={styles.input} type="number" min={0} required value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Date</label>
                <input className={styles.input} type="date" value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Campaign</label>
                <select className={styles.select} value={form.campaignId}
                  onChange={(e) => setForm({ ...form, campaignId: e.target.value })}>
                  <option value="">Not attributed</option>
                  {data.campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Description</label>
                <input className={styles.input} value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button type="button" className={styles.btnGhost} onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className={styles.btnPrimary}>{editingId ? 'Save Changes' : 'Add Investment'}</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
