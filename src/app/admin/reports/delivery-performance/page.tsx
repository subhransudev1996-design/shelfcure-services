'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, Printer, Download } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import { computeDeliveryPerformance } from '@/lib/admin/types';
import { toCsv, downloadCsv } from '@/lib/admin/csv';
import styles from '../../admin.module.css';

export default function DeliveryPerformanceReportPage() {
  const { data, staff, ready } = useAdmin();

  const deliveryPerf = useMemo(() => computeDeliveryPerformance(staff, data.tasks, data.bugs), [staff, data.tasks, data.bugs]);
  const deliveryStaff = useMemo(() => staff.filter((s) => deliveryPerf.has(s.id)), [staff, deliveryPerf]);

  const exportDeliveryPerf = () => {
    const rows = deliveryStaff.map((s) => {
      const p = deliveryPerf.get(s.id)!;
      return [s.name, p.tasksAssigned, p.tasksCompleted, p.estimatedHours, p.actualHours, p.bugsAssigned, p.bugsResolved, p.avgResolutionDays ?? ''];
    });
    downloadCsv('shelfcure-delivery-performance.csv', toCsv(
      ['Member', 'Tasks Assigned', 'Tasks Completed', 'Est. Hours', 'Actual Hours', 'Bugs Assigned', 'Bugs Resolved', 'Avg Resolution (days)'],
      rows,
    ));
  };

  if (!ready) return null;

  return (
    <div className={styles.reportPrint}>
      <Link href="/admin/reports" className={`${styles.backLink} ${styles.noPrint}`}><ArrowLeft size={14} /> Back to reports</Link>

      <div className={`${styles.topbar} ${styles.noPrint}`}>
        <div>
          <h1 className={styles.pageTitle}>Employee Performance — Delivery Throughput</h1>
          <p className={styles.pageSub}>Task throughput, hours, and bug-resolution metrics per delivery staff member.</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className={styles.btnGhost} onClick={exportDeliveryPerf}>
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
            <thead>
              <tr>
                <th>Member</th><th>Tasks Assigned</th><th>Tasks Completed</th><th>Est. Hours</th><th>Actual Hours</th>
                <th>Bugs Assigned</th><th>Bugs Resolved</th><th>Avg Resolution</th>
              </tr>
            </thead>
            <tbody>
              {deliveryStaff.length === 0 && (
                <tr><td colSpan={8}><div className={styles.emptyState}>No delivery staff yet.</div></td></tr>
              )}
              {deliveryStaff.map((s) => {
                const p = deliveryPerf.get(s.id)!;
                return (
                  <tr key={s.id}>
                    <td>{s.name}</td>
                    <td className={styles.cellMono}>{p.tasksAssigned}</td>
                    <td className={styles.cellMono}>{p.tasksCompleted}</td>
                    <td className={styles.cellMono}>{p.estimatedHours}</td>
                    <td className={styles.cellMono}>{p.actualHours}</td>
                    <td className={styles.cellMono}>{p.bugsAssigned}</td>
                    <td className={styles.cellMono}>{p.bugsResolved}</td>
                    <td className={styles.cellMono}>{p.avgResolutionDays !== null ? `${p.avgResolutionDays}d` : '—'}</td>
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
