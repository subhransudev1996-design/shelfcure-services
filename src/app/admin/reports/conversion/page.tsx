'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, Printer, Download } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import { leadStatusSnapshot, labelize } from '@/lib/admin/types';
import { toCsv, downloadCsv } from '@/lib/admin/csv';
import styles from '../../admin.module.css';

export default function ConversionReportPage() {
  const { data, ready } = useAdmin();

  const funnel = useMemo(() => leadStatusSnapshot(data.leads), [data.leads]);
  const winRate = useMemo(() => {
    const closed = data.leads.filter((l) => l.status === 'won' || l.status === 'lost');
    const won = data.leads.filter((l) => l.status === 'won').length;
    return closed.length ? Math.round((won / closed.length) * 100) : 0;
  }, [data.leads]);

  const exportFunnel = () => {
    const rows = funnel.map((r) => [labelize(r.status), r.count, `${r.pct}%`]);
    downloadCsv('shelfcure-conversion-snapshot.csv', toCsv(['Status', 'Count', '% of Total'], rows));
  };

  if (!ready) return null;

  return (
    <div className={styles.reportPrint}>
      <Link href="/admin/reports" className={`${styles.backLink} ${styles.noPrint}`}><ArrowLeft size={14} /> Back to reports</Link>

      <div className={`${styles.topbar} ${styles.noPrint}`}>
        <div>
          <h1 className={styles.pageTitle}>Conversion Snapshot</h1>
          <p className={styles.pageSub}>Current pipeline distribution — not a historical funnel (lead status has no stage-transition history).</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className={styles.btnGhost} onClick={exportFunnel}>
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
            <thead><tr><th>Status</th><th>Count</th><th>% of Total</th></tr></thead>
            <tbody>
              {funnel.map((r) => (
                <tr key={r.status}>
                  <td>{labelize(r.status)}</td>
                  <td className={styles.cellMono}>{r.count}</td>
                  <td className={styles.cellMono}>{r.pct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ fontSize: '0.85rem', marginTop: 16, marginBottom: 0, color: 'var(--text-secondary)' }}>
          Win rate (won ÷ won+lost): <strong style={{ color: "var(--text-primary)" }}>{winRate}%</strong>
        </p>
      </div>
    </div>
  );
}
