'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, Printer, Download } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import { computeSalesPerformance, formatINRCompact } from '@/lib/admin/types';
import { toCsv, downloadCsv } from '@/lib/admin/csv';
import styles from '../../admin.module.css';

export default function SalesPerformanceReportPage() {
  const { data, staff, ready } = useAdmin();

  const salesPerf = useMemo(() => computeSalesPerformance(staff, data.leads), [staff, data.leads]);
  const salesStaff = useMemo(() => staff.filter((s) => s.role === 'sales-manager' || s.role === 'telecaller'), [staff]);

  const exportSalesPerf = () => {
    const rows = salesStaff.map((s) => {
      const p = salesPerf.get(s.id)!;
      return [s.name, p.assigned, p.open, p.won, p.overdue, p.pipeline];
    });
    downloadCsv('shelfcure-sales-performance.csv', toCsv(
      ['Member', 'Assigned', 'Open', 'Won', 'Overdue', 'Pipeline'], rows,
    ));
  };

  if (!ready) return null;

  return (
    <div className={styles.reportPrint}>
      <Link href="/admin/reports" className={`${styles.backLink} ${styles.noPrint}`}><ArrowLeft size={14} /> Back to reports</Link>

      <div className={`${styles.topbar} ${styles.noPrint}`}>
        <div>
          <h1 className={styles.pageTitle}>Employee Performance — Sales Pipeline</h1>
          <p className={styles.pageSub}>Assigned, open, won, and overdue leads plus pipeline value per sales staff member.</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className={styles.btnGhost} onClick={exportSalesPerf}>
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
            <thead><tr><th>Member</th><th>Assigned</th><th>Open</th><th>Won</th><th>Overdue</th><th>Pipeline</th></tr></thead>
            <tbody>
              {salesStaff.length === 0 && (
                <tr><td colSpan={6}><div className={styles.emptyState}>No sales staff yet.</div></td></tr>
              )}
              {salesStaff.map((s) => {
                const p = salesPerf.get(s.id)!;
                return (
                  <tr key={s.id}>
                    <td>{s.name}</td>
                    <td className={styles.cellMono}>{p.assigned}</td>
                    <td className={styles.cellMono}>{p.open}</td>
                    <td className={styles.cellMono}>{p.won}</td>
                    <td className={styles.cellMono}>{p.overdue}</td>
                    <td className={styles.cellMono}>{formatINRCompact(p.pipeline)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
