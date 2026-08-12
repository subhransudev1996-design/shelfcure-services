'use client';

import React, { useMemo } from 'react';
import { Landmark } from 'lucide-react';
import { usePortal } from '@/lib/portal/store';
import { formatINR, formatDate, labelize } from '@/lib/admin/types';
import { StatusBadge } from '../../admin/components';
import styles from '../../admin/admin.module.css';

export default function PortalInvoicesPage() {
  const { invoices, ready } = usePortal();

  const rows = useMemo(
    () => [...invoices].sort((a, b) => b.issuedDate.localeCompare(a.issuedDate)),
    [invoices],
  );

  if (!ready) return null;

  return (
    <>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>Invoices</h1>
          <p className={styles.pageSub}>Your billing history and outstanding dues.</p>
        </div>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Invoice</th><th>Type</th><th>Amount</th><th>Status</th><th>Issued</th><th>Due</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={6}><div className={styles.emptyState}>No invoices yet.</div></td></tr>
            )}
            {rows.map((inv) => (
              <tr key={inv.id}>
                <td className={styles.cellMono}>{inv.invoiceNo}</td>
                <td>{labelize(inv.type)}</td>
                <td className={styles.cellMono}>{formatINR(inv.total)}</td>
                <td><StatusBadge status={inv.status} /></td>
                <td className={styles.cellMono}>{formatDate(inv.issuedDate)}</td>
                <td className={styles.cellMono}>{formatDate(inv.dueDate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={`${styles.card} ${styles.sectionGap}`}>
        <div className={styles.cardTitle}><span><Landmark size={15} style={{ marginRight: 7, verticalAlign: -2 }} />How to Pay</span></div>
        <p style={{ fontSize: '0.85rem', lineHeight: 1.8, color: 'var(--text-secondary)' }}>
          Bank transfer or UPI to settle any invoice above, referencing the invoice number in your payment note:
        </p>
        <div className={styles.statRow}><span>Account Name</span><span className={styles.cellMono}>ShelfCure Services Pvt. Ltd.</span></div>
        <div className={styles.statRow}><span>Bank &amp; Account No.</span><span className={styles.cellMono}>Add your bank details here</span></div>
        <div className={styles.statRow}><span>IFSC</span><span className={styles.cellMono}>Add your IFSC here</span></div>
        <div className={styles.statRow}><span>UPI ID</span><span className={styles.cellMono}>Add your UPI ID here</span></div>
        <p style={{ fontSize: '0.8rem', color: 'rgba(203,213,225,0.5)', marginTop: 10 }}>
          Once paid, let your ShelfCure contact know — they&apos;ll mark it received here.
        </p>
      </div>
    </>
  );
}
