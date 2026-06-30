'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Search, Trash2, ArrowUpRight } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import {
  type Invoice, type InvoiceStatus, type InvoiceType, type LineItem,
  INVOICE_STATUSES, INVOICE_TYPES, labelize, formatINRCompact, formatDate, calcGst,
} from '@/lib/admin/types';
import { Modal, StatusBadge, LineItemEditor } from '../components';
import styles from '../admin.module.css';

type InvoiceForm = {
  projectId: string;
  invoiceNo: string;
  type: InvoiceType;
  items: LineItem[];
  discount: number;
  gstRate: number;
  issuedDate: string;
  dueDate: string;
  notes: string;
};

function emptyForm(): InvoiceForm {
  const today = new Date().toISOString().slice(0, 10);
  return {
    projectId: '', invoiceNo: `SC-INV-${new Date().getFullYear()}-`, type: 'tax-invoice',
    items: [{ description: '', qty: 1, unitPrice: 0, amount: 0 }],
    discount: 0, gstRate: 18, issuedDate: today, dueDate: '', notes: '',
  };
}

export default function InvoicesPage() {
  const { data, ready, addInvoice, deleteInvoice } = useAdmin();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | InvoiceStatus>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<InvoiceForm>(emptyForm());

  const projectName = (id: string) => data.projects.find((p) => p.id === id)?.name ?? 'Unknown project';
  const clientForProject = (projectId: string) => {
    const project = data.projects.find((p) => p.id === projectId);
    return project ? data.clients.find((c) => c.id === project.clientId) : undefined;
  };

  const invoices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.invoices.filter((inv) => {
      if (statusFilter !== 'all' && inv.status !== statusFilter) return false;
      if (!q) return true;
      return [inv.invoiceNo, projectName(inv.projectId)].join(' ').toLowerCase().includes(q);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.invoices, data.projects, search, statusFilter]);

  const subtotal = form.items.reduce((s, i) => s + i.amount, 0);
  const totals = useMemo(() => calcGst(subtotal, form.discount, form.gstRate), [subtotal, form.discount, form.gstRate]);

  const openAdd = () => {
    setForm({ ...emptyForm(), projectId: data.projects[0]?.id ?? '' });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const client = clientForProject(form.projectId);
    addInvoice({
      projectId: form.projectId,
      clientId: client?.id ?? '',
      invoiceNo: form.invoiceNo,
      type: form.type,
      items: form.items,
      subtotal,
      discount: form.discount,
      gstRate: form.gstRate,
      gstAmount: totals.gstAmount,
      total: totals.total,
      status: 'draft',
      issuedDate: form.issuedDate,
      dueDate: form.dueDate,
      notes: form.notes,
    });
    setModalOpen(false);
  };

  const handleDelete = (invoice: Invoice) => {
    if (window.confirm(`Delete invoice "${invoice.invoiceNo}"?`)) deleteInvoice(invoice.id);
  };

  if (!ready) return null;

  return (
    <>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>Invoices</h1>
          <p className={styles.pageSub}>{invoices.length} invoice{invoices.length === 1 ? '' : 's'} · formal GST invoices/proforma raised against projects.</p>
        </div>
        <button type="button" className={styles.btnPrimary} onClick={openAdd}>
          <Plus size={15} /> New Invoice
        </button>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.searchBox}>
          <Search size={15} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search invoice no, project…" />
        </div>
        <select className={styles.select} style={{ width: 'auto' }} value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | InvoiceStatus)}>
          <option value="all">All statuses</option>
          {INVOICE_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
        </select>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Invoice No</th>
              <th>Project</th>
              <th>Type</th>
              <th>Total</th>
              <th>Due Date</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {invoices.length === 0 && (
              <tr><td colSpan={7}><div className={styles.emptyState}>No invoices match your filters.</div></td></tr>
            )}
            {invoices.map((invoice) => (
              <tr key={invoice.id}>
                <td>
                  <Link href={`/admin/invoices/${invoice.id}`} className={styles.rowLink}>
                    <span className={styles.cellMain}>{invoice.invoiceNo} <ArrowUpRight size={12} style={{ verticalAlign: -1, opacity: 0.5 }} /></span>
                  </Link>
                </td>
                <td>{projectName(invoice.projectId)}</td>
                <td><StatusBadge status={invoice.type} /></td>
                <td className={styles.cellMono}>{formatINRCompact(invoice.total)}</td>
                <td className={styles.cellMono}>{formatDate(invoice.dueDate)}</td>
                <td><StatusBadge status={invoice.status} /></td>
                <td>
                  <div className={styles.actionsCell}>
                    <button type="button" className={styles.btnIconDanger} title="Delete" onClick={() => handleDelete(invoice)}>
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
        <Modal title="New Invoice" onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              <div className={styles.formField}>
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
                <label className={styles.formLabel}>Type</label>
                <select className={styles.select} value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as InvoiceType })}>
                  {INVOICE_TYPES.map((t) => <option key={t} value={t}>{labelize(t)}</option>)}
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>GST Rate (%)</label>
                <input className={styles.input} type="number" min={0} max={28} value={form.gstRate}
                  onChange={(e) => setForm({ ...form, gstRate: Number(e.target.value) })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Issued Date</label>
                <input className={styles.input} type="date" value={form.issuedDate}
                  onChange={(e) => setForm({ ...form, issuedDate: e.target.value })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Due Date</label>
                <input className={styles.input} type="date" value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
              </div>
            </div>

            <div className={styles.formFieldFull} style={{ marginBottom: 14 }}>
              <label className={styles.formLabel}>Line Items</label>
              <LineItemEditor items={form.items} onChange={(items) => setForm({ ...form, items })} />
            </div>

            <div className={styles.gstSummary}>
              <div className={styles.gstSummaryRow}><span>Subtotal</span><span>₹{subtotal.toLocaleString('en-IN')}</span></div>
              <div className={styles.formField} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <label className={styles.formLabel} style={{ marginBottom: 0 }}>Discount (₹)</label>
                <input className={styles.input} type="number" min={0} value={form.discount}
                  onChange={(e) => setForm({ ...form, discount: Number(e.target.value) })} />
              </div>
              <div className={styles.gstSummaryRow}><span>GST ({form.gstRate}%)</span><span>₹{totals.gstAmount.toLocaleString('en-IN')}</span></div>
              <div className={styles.gstSummaryTotal}><span>Total</span><span>₹{totals.total.toLocaleString('en-IN')}</span></div>
            </div>

            <div className={styles.formFieldFull} style={{ marginTop: 14 }}>
              <label className={styles.formLabel}>Notes</label>
              <textarea className={styles.textarea} value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>

            <div className={styles.modalFooter}>
              <button type="button" className={styles.btnGhost} onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className={styles.btnPrimary}>Create Invoice</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
