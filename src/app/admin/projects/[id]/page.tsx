'use client';

import React, { use, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus, Pencil, Trash2 } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import {
  type Payment, type PaymentStatus, type Investment, type InvestmentCategory,
  PAYMENT_STATUSES, INVESTMENT_CATEGORIES,
  labelize, formatINR, formatINRCompact, formatDate,
} from '@/lib/admin/types';
import { Modal, StatusBadge } from '../../components';
import styles from '../../admin.module.css';

type PaymentForm = Omit<Payment, 'id' | 'projectId' | 'clientId'>;
type InvestmentForm = Omit<Investment, 'id' | 'projectId'>;

const EMPTY_PAYMENT: PaymentForm = {
  invoiceNo: '', amount: 0, status: 'pending', date: '', note: '',
};
const EMPTY_INVESTMENT: InvestmentForm = {
  category: 'infrastructure', amount: 0, date: '', description: '',
};

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const {
    data, ready,
    addPayment, updatePayment, deletePayment,
    addInvestment, updateInvestment, deleteInvestment,
  } = useAdmin();

  const [payModal, setPayModal] = useState(false);
  const [payEditId, setPayEditId] = useState<string | null>(null);
  const [payForm, setPayForm] = useState<PaymentForm>(EMPTY_PAYMENT);

  const [invModal, setInvModal] = useState(false);
  const [invEditId, setInvEditId] = useState<string | null>(null);
  const [invForm, setInvForm] = useState<InvestmentForm>(EMPTY_INVESTMENT);

  const project = data.projects.find((p) => p.id === id);
  const client = project ? data.clients.find((c) => c.id === project.clientId) : undefined;

  const payments = useMemo(
    () => data.payments.filter((p) => p.projectId === id).sort((a, b) => b.date.localeCompare(a.date)),
    [data.payments, id],
  );
  const investments = useMemo(
    () => data.investments.filter((i) => i.projectId === id).sort((a, b) => b.date.localeCompare(a.date)),
    [data.investments, id],
  );

  const received = payments.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
  const outstanding = payments.filter((p) => p.status !== 'paid').reduce((s, p) => s + p.amount, 0);
  const invested = investments.reduce((s, i) => s + i.amount, 0);
  const profit = received - invested;

  if (!ready) return null;

  if (!project) {
    return (
      <>
        <Link href="/admin/projects" className={styles.backLink}><ArrowLeft size={14} /> Back to projects</Link>
        <div className={styles.card}><div className={styles.emptyState}>Project not found.</div></div>
      </>
    );
  }

  const today = new Date().toISOString().slice(0, 10);

  const openAddPayment = () => {
    setPayEditId(null);
    setPayForm({ ...EMPTY_PAYMENT, date: today, invoiceNo: `SC-${new Date().getFullYear()}-` });
    setPayModal(true);
  };
  const openEditPayment = (p: Payment) => {
    setPayEditId(p.id);
    setPayForm({ invoiceNo: p.invoiceNo, amount: p.amount, status: p.status, date: p.date, note: p.note });
    setPayModal(true);
  };
  const submitPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (payEditId) updatePayment(payEditId, payForm);
    else addPayment({ ...payForm, projectId: project.id, clientId: project.clientId });
    setPayModal(false);
  };

  const openAddInvestment = () => {
    setInvEditId(null);
    setInvForm({ ...EMPTY_INVESTMENT, date: today });
    setInvModal(true);
  };
  const openEditInvestment = (i: Investment) => {
    setInvEditId(i.id);
    setInvForm({ category: i.category, amount: i.amount, date: i.date, description: i.description });
    setInvModal(true);
  };
  const submitInvestment = (e: React.FormEvent) => {
    e.preventDefault();
    if (invEditId) updateInvestment(invEditId, invForm);
    else addInvestment({ ...invForm, projectId: project.id });
    setInvModal(false);
  };

  return (
    <>
      <Link href="/admin/projects" className={styles.backLink}><ArrowLeft size={14} /> Back to projects</Link>

      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>{project.name}</h1>
          <p className={styles.pageSub}>
            {client?.company ?? 'Unknown client'} · {project.service} · {formatDate(project.startDate)} → {formatDate(project.endDate)}
          </p>
        </div>
        <StatusBadge status={project.status} />
      </div>

      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Contract Budget</div>
          <div className={styles.kpiValue}>{formatINRCompact(project.budget)}</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Received</div>
          <div className={`${styles.kpiValue} ${styles.kpiCyan}`}>{formatINRCompact(received)}</div>
          <div className={styles.kpiHint}>{formatINRCompact(outstanding)} outstanding</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Invested</div>
          <div className={styles.kpiValue}>{formatINRCompact(invested)}</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Project Profit</div>
          <div className={`${styles.kpiValue} ${profit >= 0 ? styles.kpiPositive : styles.kpiNegative}`}>
            {formatINRCompact(profit)}
          </div>
          <div className={styles.kpiHint}>
            {received > 0 ? `${Math.round((profit / received) * 100)}% margin on received` : 'No revenue yet'}
          </div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Progress</div>
          <div className={styles.kpiValue}>{project.progress}%</div>
          <div className={styles.progressTrack} style={{ marginTop: 10 }}>
            <div className={styles.progressFill} style={{ width: `${project.progress}%` }} />
          </div>
        </div>
      </div>

      {project.description && (
        <div className={`${styles.card} ${styles.sectionGap}`}>
          <div className={styles.cardTitle}>About this project</div>
          <p style={{ fontSize: '0.88rem', lineHeight: 1.7, color: 'var(--color-silver)' }}>{project.description}</p>
        </div>
      )}

      <div className={`${styles.card} ${styles.sectionGap}`} style={{ padding: 0 }}>
        <div className={styles.cardTitle} style={{ padding: '20px 22px 0' }}>
          Payments / Revenue
          <button type="button" className={styles.btnPrimary} style={{ padding: '8px 14px' }} onClick={openAddPayment}>
            <Plus size={14} /> Add Payment
          </button>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Invoice</th><th>Amount</th><th>Status</th><th>Date</th><th>Note</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 && (
                <tr><td colSpan={6}><div className={styles.emptyState}>No payments recorded for this project yet.</div></td></tr>
              )}
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className={styles.cellMono}>{p.invoiceNo}</td>
                  <td className={styles.cellMono}>{formatINR(p.amount)}</td>
                  <td><StatusBadge status={p.status} /></td>
                  <td className={styles.cellMono}>{formatDate(p.date)}</td>
                  <td>{p.note || '—'}</td>
                  <td>
                    <div className={styles.actionsCell}>
                      <button type="button" className={styles.btnIcon} title="Edit" onClick={() => openEditPayment(p)}>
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
      </div>

      <div className={styles.card} style={{ padding: 0 }}>
        <div className={styles.cardTitle} style={{ padding: '20px 22px 0' }}>
          Project Investments / Expenses
          <button type="button" className={styles.btnPrimary} style={{ padding: '8px 14px' }} onClick={openAddInvestment}>
            <Plus size={14} /> Add Investment
          </button>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Category</th><th>Amount</th><th>Date</th><th>Description</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {investments.length === 0 && (
                <tr><td colSpan={5}><div className={styles.emptyState}>No investments recorded for this project yet.</div></td></tr>
              )}
              {investments.map((i) => (
                <tr key={i.id}>
                  <td>{labelize(i.category)}</td>
                  <td className={styles.cellMono}>{formatINR(i.amount)}</td>
                  <td className={styles.cellMono}>{formatDate(i.date)}</td>
                  <td>{i.description || '—'}</td>
                  <td>
                    <div className={styles.actionsCell}>
                      <button type="button" className={styles.btnIcon} title="Edit" onClick={() => openEditInvestment(i)}>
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
      </div>

      {payModal && (
        <Modal title={payEditId ? 'Edit Payment' : 'Add Payment'} onClose={() => setPayModal(false)}>
          <form onSubmit={submitPayment}>
            <div className={styles.formGrid}>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Invoice No *</label>
                <input className={styles.input} required value={payForm.invoiceNo}
                  onChange={(e) => setPayForm({ ...payForm, invoiceNo: e.target.value })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Amount (₹) *</label>
                <input className={styles.input} type="number" min={0} required value={payForm.amount}
                  onChange={(e) => setPayForm({ ...payForm, amount: Number(e.target.value) })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Status</label>
                <select className={styles.select} value={payForm.status}
                  onChange={(e) => setPayForm({ ...payForm, status: e.target.value as PaymentStatus })}>
                  {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Date</label>
                <input className={styles.input} type="date" value={payForm.date}
                  onChange={(e) => setPayForm({ ...payForm, date: e.target.value })} />
              </div>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Note</label>
                <input className={styles.input} value={payForm.note}
                  onChange={(e) => setPayForm({ ...payForm, note: e.target.value })} />
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button type="button" className={styles.btnGhost} onClick={() => setPayModal(false)}>Cancel</button>
              <button type="submit" className={styles.btnPrimary}>{payEditId ? 'Save Changes' : 'Add Payment'}</button>
            </div>
          </form>
        </Modal>
      )}

      {invModal && (
        <Modal title={invEditId ? 'Edit Investment' : 'Add Investment'} onClose={() => setInvModal(false)}>
          <form onSubmit={submitInvestment}>
            <div className={styles.formGrid}>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Category</label>
                <select className={styles.select} value={invForm.category}
                  onChange={(e) => setInvForm({ ...invForm, category: e.target.value as InvestmentCategory })}>
                  {INVESTMENT_CATEGORIES.map((c) => <option key={c} value={c}>{labelize(c)}</option>)}
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Amount (₹) *</label>
                <input className={styles.input} type="number" min={0} required value={invForm.amount}
                  onChange={(e) => setInvForm({ ...invForm, amount: Number(e.target.value) })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Date</label>
                <input className={styles.input} type="date" value={invForm.date}
                  onChange={(e) => setInvForm({ ...invForm, date: e.target.value })} />
              </div>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Description</label>
                <input className={styles.input} value={invForm.description}
                  onChange={(e) => setInvForm({ ...invForm, description: e.target.value })} />
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button type="button" className={styles.btnGhost} onClick={() => setInvModal(false)}>Cancel</button>
              <button type="submit" className={styles.btnPrimary}>{invEditId ? 'Save Changes' : 'Add Investment'}</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
