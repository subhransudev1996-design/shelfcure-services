'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Search, Trash2, ArrowUpRight, Send } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import {
  type Quotation, type QuotationStatus, type LineItem,
  QUOTATION_STATUSES, labelize, formatINRCompact, formatDate, calcGst,
} from '@/lib/admin/types';
import { Modal, StatusBadge, LineItemEditor } from '../components';
import styles from '../admin.module.css';

type QuotationForm = {
  leadId: string;
  clientId: string;
  quoteNo: string;
  items: LineItem[];
  discount: number;
  gstRate: number;
  validUntil: string;
  notes: string;
  terms: string;
};

function emptyForm(): QuotationForm {
  return {
    leadId: '', clientId: '', quoteNo: `SC-Q-${new Date().getFullYear()}-`,
    items: [{ description: '', qty: 1, unitPrice: 0, amount: 0 }],
    discount: 0, gstRate: 18, validUntil: '', notes: '', terms: '',
  };
}

export default function QuotationsPage() {
  const { data, ready, addQuotation, deleteQuotation, sendQuotation } = useAdmin();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | QuotationStatus>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<QuotationForm>(emptyForm());

  const leadName = (id: string) => data.leads.find((l) => l.id === id)?.company ?? 'Unknown lead';

  const quotations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.quotations.filter((quote) => {
      if (statusFilter !== 'all' && quote.status !== statusFilter) return false;
      if (!q) return true;
      return [quote.quoteNo, leadName(quote.leadId)].join(' ').toLowerCase().includes(q);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.quotations, data.leads, search, statusFilter]);

  const totals = useMemo(() => calcGst(
    form.items.reduce((s, i) => s + i.amount, 0), form.discount, form.gstRate,
  ), [form.items, form.discount, form.gstRate]);
  const subtotal = form.items.reduce((s, i) => s + i.amount, 0);

  const openAdd = () => {
    setForm({ ...emptyForm(), leadId: data.leads[0]?.id ?? '' });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addQuotation({
      leadId: form.leadId,
      clientId: form.clientId || undefined,
      quoteNo: form.quoteNo,
      items: form.items,
      subtotal,
      discount: form.discount,
      gstRate: form.gstRate,
      gstAmount: totals.gstAmount,
      total: totals.total,
      validUntil: form.validUntil,
      notes: form.notes,
      terms: form.terms,
    });
    setModalOpen(false);
  };

  const handleDelete = (quote: Quotation) => {
    if (window.confirm(`Delete quotation "${quote.quoteNo}"?`)) deleteQuotation(quote.id);
  };

  const handleSend = (quote: Quotation) => {
    if (window.confirm(`Mark "${quote.quoteNo}" as sent and generate a client acceptance link?`)) {
      sendQuotation(quote.id);
    }
  };

  if (!ready) return null;

  return (
    <>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>Quotations</h1>
          <p className={styles.pageSub}>{quotations.length} quotation{quotations.length === 1 ? '' : 's'} · proposals sent to leads before project approval.</p>
        </div>
        <button type="button" className={styles.btnPrimary} onClick={openAdd}>
          <Plus size={15} /> New Quotation
        </button>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.searchBox}>
          <Search size={15} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search quote no, lead…" />
        </div>
        <select className={styles.select} style={{ width: 'auto' }} value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | QuotationStatus)}>
          <option value="all">All statuses</option>
          {QUOTATION_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
        </select>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Quote No</th>
              <th>Lead</th>
              <th>Total</th>
              <th>Valid Until</th>
              <th>Status</th>
              <th>Created</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {quotations.length === 0 && (
              <tr><td colSpan={7}><div className={styles.emptyState}>No quotations match your filters.</div></td></tr>
            )}
            {quotations.map((quote) => (
              <tr key={quote.id}>
                <td>
                  <Link href={`/admin/quotations/${quote.id}`} className={styles.rowLink}>
                    <span className={styles.cellMain}>{quote.quoteNo} <ArrowUpRight size={12} style={{ verticalAlign: -1, opacity: 0.5 }} /></span>
                  </Link>
                </td>
                <td>{leadName(quote.leadId)}</td>
                <td className={styles.cellMono}>{formatINRCompact(quote.total)}</td>
                <td className={styles.cellMono}>{formatDate(quote.validUntil)}</td>
                <td><StatusBadge status={quote.status} /></td>
                <td className={styles.cellMono}>{formatDate(quote.createdAt)}</td>
                <td>
                  <div className={styles.actionsCell}>
                    {quote.status === 'draft' && (
                      <button type="button" className={styles.btnIcon} title="Send to client" onClick={() => handleSend(quote)}>
                        <Send size={15} />
                      </button>
                    )}
                    <button type="button" className={styles.btnIconDanger} title="Delete" onClick={() => handleDelete(quote)}>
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
        <Modal title="New Quotation" onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Lead *</label>
                <select className={styles.select} required value={form.leadId}
                  onChange={(e) => setForm({ ...form, leadId: e.target.value })}>
                  <option value="" disabled>Select lead…</option>
                  {data.leads.map((l) => <option key={l.id} value={l.id}>{l.company} — {l.name}</option>)}
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Quote No *</label>
                <input className={styles.input} required value={form.quoteNo}
                  onChange={(e) => setForm({ ...form, quoteNo: e.target.value })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Valid Until</label>
                <input className={styles.input} type="date" value={form.validUntil}
                  onChange={(e) => setForm({ ...form, validUntil: e.target.value })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>GST Rate (%)</label>
                <input className={styles.input} type="number" min={0} max={28} value={form.gstRate}
                  onChange={(e) => setForm({ ...form, gstRate: Number(e.target.value) })} />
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

            <div className={styles.formGrid} style={{ marginTop: 14 }}>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Notes</label>
                <textarea className={styles.textarea} value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Terms</label>
                <textarea className={styles.textarea} value={form.terms}
                  onChange={(e) => setForm({ ...form, terms: e.target.value })} />
              </div>
            </div>

            <div className={styles.modalFooter}>
              <button type="button" className={styles.btnGhost} onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className={styles.btnPrimary}>Create Quotation</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
