'use client';

import React, { use, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Send, Printer, Copy, Check, X } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import { formatINR, formatDate } from '@/lib/admin/types';
import { StatusBadge } from '../../components';
import styles from '../../admin.module.css';

export default function QuotationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data, ready, sendQuotation, acceptQuotation, rejectQuotation } = useAdmin();
  const [copied, setCopied] = useState(false);

  const quote = data.quotations.find((q) => q.id === id);
  const lead = quote ? data.leads.find((l) => l.id === quote.leadId) : undefined;
  const client = quote?.clientId ? data.clients.find((c) => c.id === quote.clientId) : undefined;

  if (!ready) return null;

  if (!quote) {
    return (
      <>
        <Link href="/admin/quotations" className={styles.backLink}><ArrowLeft size={14} /> Back to quotations</Link>
        <div className={styles.card}><div className={styles.emptyState}>Quotation not found.</div></div>
      </>
    );
  }

  const acceptanceUrl = quote.acceptanceToken
    ? `${typeof window !== 'undefined' ? window.location.origin : ''}/quote/${quote.acceptanceToken}`
    : '';

  const handleCopy = () => {
    if (!acceptanceUrl) return;
    navigator.clipboard.writeText(acceptanceUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleAccept = () => {
    if (window.confirm('Mark this quotation as accepted and create a project from it?')) {
      const projectId = acceptQuotation(quote.id);
      if (projectId) router.push(`/admin/projects/${projectId}`);
    }
  };

  return (
    <>
      <Link href="/admin/quotations" className={`${styles.backLink} ${styles.noPrint}`}><ArrowLeft size={14} /> Back to quotations</Link>

      <div className={`${styles.topbar} ${styles.noPrint}`}>
        <div>
          <h1 className={styles.pageTitle}>{quote.quoteNo}</h1>
          <p className={styles.pageSub}>{lead?.company ?? 'Unknown lead'} · Valid until {formatDate(quote.validUntil)}</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <StatusBadge status={quote.status} />
          {quote.status === 'draft' && (
            <button type="button" className={styles.btnPrimary} onClick={() => sendQuotation(quote.id)}>
              <Send size={14} /> Send to Client
            </button>
          )}
          {quote.status === 'sent' && (
            <>
              <button type="button" className={styles.btnPrimary} onClick={handleAccept}>
                <Check size={14} /> Mark Accepted
              </button>
              <button type="button" className={styles.btnDanger} onClick={() => rejectQuotation(quote.id)}>
                <X size={14} /> Mark Rejected
              </button>
            </>
          )}
          <button type="button" className={styles.btnGhost} onClick={() => window.print()}>
            <Printer size={14} /> Print
          </button>
        </div>
      </div>

      {acceptanceUrl && (
        <div className={`${styles.loginHint} ${styles.noPrint}`} style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'space-between' }}>
          <span>Client acceptance link: <code style={{ fontFamily: 'var(--font-mono)' }}>{acceptanceUrl}</code></span>
          <button type="button" className={styles.btnGhost} style={{ padding: '6px 12px' }} onClick={handleCopy}>
            {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      )}

      <div className={`${styles.docSheet} ${styles.sectionGap}`}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
          <div>
            <h2 style={{ margin: 0 }}>ShelfCure Services</h2>
            <p style={{ color: '#666', fontSize: '0.85rem' }}>Quotation {quote.quoteNo}</p>
          </div>
          <div style={{ textAlign: 'right', fontSize: '0.85rem', color: '#666' }}>
            <div>Date: {formatDate(quote.createdAt)}</div>
            <div>Valid Until: {formatDate(quote.validUntil)}</div>
          </div>
        </div>

        <div style={{ marginBottom: 20, fontSize: '0.9rem' }}>
          <strong>To:</strong> {lead?.name}{lead?.company ? `, ${lead.company}` : ''}
          {client && <div>Client ref: {client.company}</div>}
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
            {quote.items.map((item, idx) => (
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
              <span>Subtotal</span><span>{formatINR(quote.subtotal)}</span>
            </div>
            {quote.discount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                <span>Discount</span><span>-{formatINR(quote.discount)}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
              <span>GST ({quote.gstRate}%)</span><span>{formatINR(quote.gstAmount)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderTop: '1px solid #ddd', fontWeight: 700 }}>
              <span>Total</span><span>{formatINR(quote.total)}</span>
            </div>
          </div>
        </div>

        {quote.notes && (
          <div style={{ marginTop: 20, fontSize: '0.85rem' }}>
            <strong>Notes:</strong> {quote.notes}
          </div>
        )}
        {quote.terms && (
          <div style={{ marginTop: 8, fontSize: '0.85rem' }}>
            <strong>Terms:</strong> {quote.terms}
          </div>
        )}
      </div>
    </>
  );
}
