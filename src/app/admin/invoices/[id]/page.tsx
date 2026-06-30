'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { ArrowLeft, Printer } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import {
  type InvoiceStatus, INVOICE_STATUSES, labelize, formatINR, formatDate,
} from '@/lib/admin/types';
import { StatusBadge } from '../../components';
import styles from '../../admin.module.css';

export default function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, ready, updateInvoice } = useAdmin();

  const invoice = data.invoices.find((i) => i.id === id);
  const project = invoice ? data.projects.find((p) => p.id === invoice.projectId) : undefined;
  const client = invoice ? data.clients.find((c) => c.id === invoice.clientId) : undefined;

  if (!ready) return null;

  if (!invoice) {
    return (
      <>
        <Link href="/admin/invoices" className={styles.backLink}><ArrowLeft size={14} /> Back to invoices</Link>
        <div className={styles.card}><div className={styles.emptyState}>Invoice not found.</div></div>
      </>
    );
  }

  return (
    <>
      <Link href="/admin/invoices" className={`${styles.backLink} ${styles.noPrint}`}><ArrowLeft size={14} /> Back to invoices</Link>

      <div className={`${styles.topbar} ${styles.noPrint}`}>
        <div>
          <h1 className={styles.pageTitle}>{invoice.invoiceNo}</h1>
          <p className={styles.pageSub}>{project?.name ?? 'Unknown project'} · {labelize(invoice.type)}</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <select className={styles.select} style={{ width: 'auto' }} value={invoice.status}
            onChange={(e) => updateInvoice(invoice.id, { status: e.target.value as InvoiceStatus })}>
            {INVOICE_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
          </select>
          <StatusBadge status={invoice.status} />
          <button type="button" className={styles.btnGhost} onClick={() => window.print()}>
            <Printer size={14} /> Print
          </button>
        </div>
      </div>

      <div className={`${styles.docSheet} ${styles.sectionGap}`}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
          <div>
            <h2 style={{ margin: 0 }}>ShelfCure Services</h2>
            <p style={{ color: '#666', fontSize: '0.85rem' }}>{labelize(invoice.type)} {invoice.invoiceNo}</p>
          </div>
          <div style={{ textAlign: 'right', fontSize: '0.85rem', color: '#666' }}>
            <div>Issued: {formatDate(invoice.issuedDate)}</div>
            <div>Due: {formatDate(invoice.dueDate)}</div>
          </div>
        </div>

        <div style={{ marginBottom: 20, fontSize: '0.9rem' }}>
          <strong>Billed to:</strong> {client?.company ?? 'Unknown client'}
          <div>Project: {project?.name ?? '—'}</div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th style={{ textAlign: 'right' }}>Qty</th>
              <th style={{ textAlign: 'right' }}>Unit Price</th>
              <th style={{ textAlign: 'right' }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item, idx) => (
              <tr key={idx}>
                <td>{item.description}</td>
                <td style={{ textAlign: 'right' }}>{item.qty}</td>
                <td style={{ textAlign: 'right' }}>{formatINR(item.unitPrice)}</td>
                <td style={{ textAlign: 'right' }}>{formatINR(item.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
          <div style={{ width: 280, fontSize: '0.9rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
              <span>Subtotal</span><span>{formatINR(invoice.subtotal)}</span>
            </div>
            {invoice.discount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                <span>Discount</span><span>-{formatINR(invoice.discount)}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
              <span>GST ({invoice.gstRate}%)</span><span>{formatINR(invoice.gstAmount)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderTop: '1px solid #ddd', fontWeight: 700 }}>
              <span>Total</span><span>{formatINR(invoice.total)}</span>
            </div>
          </div>
        </div>

        {invoice.notes && (
          <div style={{ marginTop: 20, fontSize: '0.85rem' }}>
            <strong>Notes:</strong> {invoice.notes}
          </div>
        )}
      </div>
    </>
  );
}
