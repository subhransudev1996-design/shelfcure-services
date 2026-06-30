'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { FolderKanban, FileCheck2, Receipt, LifeBuoy } from 'lucide-react';
import { usePortal } from '@/lib/portal/store';
import { formatINRCompact } from '@/lib/admin/types';
import styles from '../admin/admin.module.css';

export default function PortalDashboard() {
  const { client, projects, invoices, deliverables, tickets, ready } = usePortal();

  const stats = useMemo(() => {
    const pendingReview = deliverables.filter((d) => d.status === 'submitted').length;
    const due = invoices.filter((i) => i.status !== 'paid' && i.status !== 'cancelled');
    const dueAmount = due.reduce((s, i) => s + i.total, 0);
    const openTickets = tickets.filter((t) => t.status !== 'resolved').length;
    return { pendingReview, dueAmount, dueCount: due.length, openTickets };
  }, [deliverables, invoices, tickets]);

  if (!ready) return null;

  return (
    <>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>Welcome{client ? `, ${client.name}` : ''}</h1>
          <p className={styles.pageSub}>Here&apos;s where things stand on your project{projects.length === 1 ? '' : 's'}.</p>
        </div>
      </div>

      <div className={styles.kpiGrid}>
        <Link href="/portal/deliverables" style={{ textDecoration: 'none' }}>
          <div className={styles.kpiCard}>
            <div className={styles.kpiLabel}><FileCheck2 size={13} /> Awaiting Your Review</div>
            <div className={`${styles.kpiValue} ${stats.pendingReview > 0 ? styles.kpiCyan : ''}`}>{stats.pendingReview}</div>
            <div className={styles.kpiHint}>deliverable{stats.pendingReview === 1 ? '' : 's'} ready to approve</div>
          </div>
        </Link>
        <Link href="/portal/invoices" style={{ textDecoration: 'none' }}>
          <div className={styles.kpiCard}>
            <div className={styles.kpiLabel}><Receipt size={13} /> Amount Due</div>
            <div className={styles.kpiValue}>{formatINRCompact(stats.dueAmount)}</div>
            <div className={styles.kpiHint}>across {stats.dueCount} invoice{stats.dueCount === 1 ? '' : 's'}</div>
          </div>
        </Link>
        <Link href="/portal/tickets" style={{ textDecoration: 'none' }}>
          <div className={styles.kpiCard}>
            <div className={styles.kpiLabel}><LifeBuoy size={13} /> Open Tickets</div>
            <div className={styles.kpiValue}>{stats.openTickets}</div>
            <div className={styles.kpiHint}>support requests in progress</div>
          </div>
        </Link>
      </div>

      <div className={styles.card}>
        <div className={styles.cardTitle}><span><FolderKanban size={15} style={{ marginRight: 7, verticalAlign: -2 }} />Your Projects</span></div>
        {projects.length === 0 && <div className={styles.emptyState}>No projects yet.</div>}
        {projects.map((p) => (
          <div className={styles.statRow} key={p.id}>
            <div style={{ minWidth: 0, flex: 1 }}>
              <span className={styles.cellMain}>{p.name}</span>
              <span className={styles.cellSub}>{p.service}</span>
              <div className={styles.progressTrack} style={{ marginTop: 8 }}>
                <div className={styles.progressFill} style={{ width: `${p.progress}%` }} />
              </div>
            </div>
            <span className={styles.cellMono} style={{ marginLeft: 16 }}>{p.progress}%</span>
          </div>
        ))}
      </div>
    </>
  );
}
