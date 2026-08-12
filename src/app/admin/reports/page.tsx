'use client';

import React from 'react';
import Link from 'next/link';
import { TrendingUp, GitBranch, Megaphone, Users, Wrench, ArrowUpRight } from 'lucide-react';
import styles from '../admin.module.css';

const REPORTS = [
  {
    href: '/admin/reports/pnl',
    icon: TrendingUp,
    title: 'P&L',
    desc: 'Revenue, investment, and profit by month over the last 12 months.',
  },
  {
    href: '/admin/reports/conversion',
    icon: GitBranch,
    title: 'Conversion Snapshot',
    desc: 'Current lead-pipeline distribution by status, plus overall win rate.',
  },
  {
    href: '/admin/reports/campaigns',
    icon: Megaphone,
    title: 'Campaign Performance',
    desc: 'Leads, spend, revenue, CPL, CPA, and ROAS per marketing campaign.',
  },
  {
    href: '/admin/reports/sales-performance',
    icon: Users,
    title: 'Sales Performance',
    desc: 'Assigned, open, won, and overdue leads plus pipeline value per sales staff member.',
  },
  {
    href: '/admin/reports/delivery-performance',
    icon: Wrench,
    title: 'Delivery Performance',
    desc: 'Task throughput, hours, and bug-resolution metrics per delivery staff member.',
  },
];

export default function ReportsLandingPage() {
  return (
    <>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>Reports</h1>
          <p className={styles.pageSub}>Pick a report to view its detail, export CSV, or print.</p>
        </div>
      </div>

      <div className={styles.reportGrid}>
        {REPORTS.map(({ href, icon: Icon, title, desc }) => (
          <Link href={href} className={styles.reportCard} key={href}>
            <div className={styles.reportCardTitle}>
              <Icon size={16} style={{ color: 'var(--accent-soft)' }} />
              <span style={{ flex: 1 }}>{title}</span>
              <ArrowUpRight size={15} style={{ opacity: 0.5 }} />
            </div>
            <p className={styles.reportCardDesc}>{desc}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
