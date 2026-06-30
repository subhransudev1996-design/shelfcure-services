'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, Printer, Download } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import { monthlyPnL, formatINRCompact } from '@/lib/admin/types';
import { toCsv, downloadCsv } from '@/lib/admin/csv';
import styles from '../../admin.module.css';

export default function PnlReportPage() {
  const { data, ready } = useAdmin();
  const pnl = useMemo(() => monthlyPnL(data, 12, { month: 'short', year: 'numeric' }), [data]);

  const exportPnl = () => {
    const rows = pnl.map((r) => [r.label, r.revenue, r.invested, r.profit]);
    downloadCsv('shelfcure-pnl.csv', toCsv(['Month', 'Revenue', 'Invested', 'Profit'], rows));
  };

  if (!ready) return null;

  return (
    <div className={styles.reportPrint}>
      <Link href="/admin/reports" className={`${styles.backLink} ${styles.noPrint}`}><ArrowLeft size={14} /> Back to reports</Link>

      <div className={`${styles.topbar} ${styles.noPrint}`}>
        <div>
          <h1 className={styles.pageTitle}>P&amp;L — last 12 months</h1>
          <p className={styles.pageSub}>Revenue, investment, and profit by month.</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className={styles.btnGhost} onClick={exportPnl}>
            <Download size={14} /> Export CSV
          </button>
          <button type="button" className={styles.btnGhost} onClick={() => window.print()}>
            <Printer size={14} /> Print
          </button>
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead><tr><th>Month</th><th>Revenue</th><th>Invested</th><th>Profit</th></tr></thead>
            <tbody>
              {pnl.map((r) => (
                <tr key={r.key}>
                  <td>{r.label}</td>
                  <td className={styles.cellMono}>{formatINRCompact(r.revenue)}</td>
                  <td className={styles.cellMono}>{formatINRCompact(r.invested)}</td>
                  <td className={styles.cellMono} style={{ color: r.profit >= 0 ? 'var(--color-neon-green)' : '#FF8FA3' }}>
                    {formatINRCompact(r.profit)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
