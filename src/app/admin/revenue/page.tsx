'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Search, Pencil, Trash2, CheckCircle2, Clock3, AlertTriangle } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import {
  type Payment, type PaymentStatus, PAYMENT_STATUSES,
  labelize, formatINR, formatINRCompact, formatDate,
} from '@/lib/admin/types';
import { Modal, StatusBadge } from '../components';
import styles from '../admin.module.css';

type PaymentForm = Omit<Payment, 'id' | 'clientId'>;

export default function RevenuePage() {
  const { data, ready, addPayment, updatePayment, deletePayment } = useAdmin();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PaymentStatus>('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<PaymentForm>({
    projectId: '', invoiceNo: '', amount: 0, status: 'pending', date: '', note: '',
  });

  const projectName = (id: string) => data.projects.find((p) => p.id === id)?.name ?? 'Unknown project';
  const clientName = (id: string) => data.clients.find((c) => c.id === id)?.company ?? '—';

  const payments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...data.payments]
      .filter((p) => {
        if (statusFilter !== 'all' && p.status !== statusFilter) return false;
        if (projectFilter !== 'all' && p.projectId !== projectFilter) return false;
        if (!q) return true;
        return [p.invoiceNo, p.note, projectName(p.projectId), clientName(p.clientId)]
          .join(' ').toLowerCase().includes(q);
      })
      .sort((a, b) => b.date.localeCompare(a.date));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, search, statusFilter, projectFilter]);

  const totals = useMemo(() => ({
    paid: data.payments.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0),
    pending: data.payments.filter((p) => p.status === 'pending').reduce((s, p) => s + p.amount, 0),
    overdue: data.payments.filter((p) => p.status === 'overdue').reduce((s, p) => s + p.amount, 0),
  }), [data.payments]);

  const openAdd = () => {
    setEditingId(null);
    setForm({
      projectId: data.projects[0]?.id ?? '',
      invoiceNo: `SC-${new Date().getFullYear()}-`,
      amount: 0, status: 'pending',
      date: new Date().toISOString().slice(0, 10),
      note: '',
    });
    setModalOpen(true);
  };

  const openEdit = (p: Payment) => {
    setEditingId(p.id);
    setForm({
      projectId: p.projectId, invoiceNo: p.invoiceNo, amount: p.amount,
      status: p.status, date: p.date, note: p.note,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clientId = data.projects.find((p) => p.id === form.projectId)?.clientId ?? '';
    if (editingId) updatePayment(editingId, { ...form, clientId });
    else addPayment({ ...form, clientId });
    setModalOpen(false);
  };

  if (!ready) return null;

  return (
    <>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>Revenue</h1>
          <p className={styles.pageSub}>All invoices and payments across projects.</p>
        </div>
        <button type="button" className={styles.btnPrimary} onClick={openAdd}>
          <Plus size={15} /> Add Payment
        </button>
      </div>

      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}><CheckCircle2 size={13} /> Collected</div>
          <div className={`${styles.kpiValue} ${styles.kpiPositive}`}>{formatINRCompact(totals.paid)}</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}><Clock3 size={13} /> Pending</div>
          <div className={styles.kpiValue} style={{ color: "var(--warning)" }}>{formatINRCompact(totals.pending)}</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}><AlertTriangle size={13} /> Overdue</div>
          <div className={`${styles.kpiValue} ${styles.kpiNegative}`}>{formatINRCompact(totals.overdue)}</div>
        </div>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.searchBox}>
          <Search size={15} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search invoice, project, client…"
          />
        </div>
        <select className={styles.select} style={{ width: 'auto' }} value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | PaymentStatus)}>
          <option value="all">All statuses</option>
          {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
        </select>
        <select className={styles.select} style={{ width: 'auto', maxWidth: 240 }} value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}>
          <option value="all">All projects</option>
          {data.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Project</th>
              <th>Client</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Date</th>
              <th>Note</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 && (
              <tr><td colSpan={8}><div className={styles.emptyState}>No payments match your filters.</div></td></tr>
            )}
            {payments.map((p) => (
              <tr key={p.id}>
                <td className={`${styles.cellMono} ${styles.cellMain}`}>{p.invoiceNo}</td>
                <td>
                  <Link href={`/admin/projects/${p.projectId}`} className={styles.rowLink}>
                    {projectName(p.projectId)}
                  </Link>
                </td>
                <td>{clientName(p.clientId)}</td>
                <td className={styles.cellMono}>{formatINR(p.amount)}</td>
                <td><StatusBadge status={p.status} /></td>
                <td className={styles.cellMono}>{formatDate(p.date)}</td>
                <td>{p.note || '—'}</td>
                <td>
                  <div className={styles.actionsCell}>
                    <button type="button" className={styles.btnIcon} title="Edit" onClick={() => openEdit(p)}>
                      <Pencil size={15} />
                    </button>
                    <button type="button" className={styles.btnIconDanger} title="Delete"
                      onClick={() => { if (window.confirm(`Delete payment ${p.invoiceNo}?`)) deletePayment(p.id); }}>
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
        <Modal title={editingId ? 'Edit Payment' : 'Add Payment'} onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Project *</label>
                <select className={styles.select} required value={form.projectId}
                  onChange={(e) => setForm({ ...form, projectId: e.target.value })}>
                  <option value="" disabled>Select project…</option>
                  {data.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Invoice No *</label>
                <input className={styles.input} required value={form.invoiceNo}
                  onChange={(e) => setForm({ ...form, invoiceNo: e.target.value })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Amount (₹) *</label>
                <input className={styles.input} type="number" min={0} required value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Status</label>
                <select className={styles.select} value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as PaymentStatus })}>
                  {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Date</label>
                <input className={styles.input} type="date" value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Note</label>
                <input className={styles.input} value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })} />
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button type="button" className={styles.btnGhost} onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className={styles.btnPrimary}>{editingId ? 'Save Changes' : 'Add Payment'}</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
