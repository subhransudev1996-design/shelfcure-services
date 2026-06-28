'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  TrendingUp, Wallet, PiggyBank, Users, FolderKanban, Timer, ArrowUpRight, PhoneCall,
} from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import { formatINRCompact, formatDate, followUpDueState } from '@/lib/admin/types';
import { StatusBadge } from './components';
import styles from './admin.module.css';

/** Last n months as 'YYYY-MM' keys with short labels, ending this month. */
function lastMonths(n: number): { key: string; label: string }[] {
  const out: { key: string; label: string }[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: d.toLocaleDateString('en-IN', { month: 'short' }),
    });
  }
  return out;
}

export default function AdminDashboard() {
  const { data, ready } = useAdmin();

  const stats = useMemo(() => {
    const paid = data.payments.filter((p) => p.status === 'paid');
    const totalRevenue = paid.reduce((s, p) => s + p.amount, 0);
    const outstanding = data.payments
      .filter((p) => p.status !== 'paid')
      .reduce((s, p) => s + p.amount, 0);
    const totalInvested = data.investments.reduce((s, i) => s + i.amount, 0);
    const netProfit = totalRevenue - totalInvested;
    const openLeads = data.leads.filter((l) => l.status !== 'won' && l.status !== 'lost');
    const pipelineValue = openLeads.reduce((s, l) => s + l.estimatedValue, 0);
    const activeProjects = data.projects.filter((p) => p.status === 'in-progress' || p.status === 'planning');
    const closed = data.leads.filter((l) => l.status === 'won' || l.status === 'lost');
    const winRate = closed.length
      ? Math.round((data.leads.filter((l) => l.status === 'won').length / closed.length) * 100)
      : 0;
    const dueStates = openLeads.map((l) => followUpDueState(l.nextFollowUpDate));
    const followUpsOverdue = dueStates.filter((s) => s === 'overdue').length;
    const followUpsToday = dueStates.filter((s) => s === 'today').length;
    return {
      totalRevenue, outstanding, totalInvested, netProfit,
      openLeads: openLeads.length, pipelineValue,
      activeProjects: activeProjects.length, winRate,
      followUpsOverdue, followUpsToday,
    };
  }, [data]);

  const months = useMemo(() => {
    const keys = lastMonths(6);
    const rows = keys.map(({ key, label }) => {
      const revenue = data.payments
        .filter((p) => p.status === 'paid' && p.date.startsWith(key))
        .reduce((s, p) => s + p.amount, 0);
      const invested = data.investments
        .filter((i) => i.date.startsWith(key))
        .reduce((s, i) => s + i.amount, 0);
      return { label, revenue, invested };
    });
    const max = Math.max(1, ...rows.flatMap((r) => [r.revenue, r.invested]));
    return { rows, max };
  }, [data]);

  const projectProfit = useMemo(() => {
    return data.projects
      .map((proj) => {
        const received = data.payments
          .filter((p) => p.projectId === proj.id && p.status === 'paid')
          .reduce((s, p) => s + p.amount, 0);
        const invested = data.investments
          .filter((i) => i.projectId === proj.id)
          .reduce((s, i) => s + i.amount, 0);
        return { proj, received, invested, profit: received - invested };
      })
      .sort((a, b) => b.profit - a.profit)
      .slice(0, 5);
  }, [data]);

  const recentLeads = useMemo(
    () => [...data.leads]
      .filter((l) => l.status !== 'won' && l.status !== 'lost')
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, 5),
    [data],
  );

  if (!ready) return null;

  return (
    <>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>Dashboard</h1>
          <p className={styles.pageSub}>Business overview — sales pipeline, delivery and finance at a glance.</p>
        </div>
      </div>

      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}><TrendingUp size={13} /> Total Revenue</div>
          <div className={`${styles.kpiValue} ${styles.kpiCyan}`}>{formatINRCompact(stats.totalRevenue)}</div>
          <div className={styles.kpiHint}>{formatINRCompact(stats.outstanding)} pending / overdue</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}><Wallet size={13} /> Total Investments</div>
          <div className={styles.kpiValue}>{formatINRCompact(stats.totalInvested)}</div>
          <div className={styles.kpiHint}>Company + project expenses</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}><PiggyBank size={13} /> Net Profit</div>
          <div className={`${styles.kpiValue} ${stats.netProfit >= 0 ? styles.kpiPositive : styles.kpiNegative}`}>
            {formatINRCompact(stats.netProfit)}
          </div>
          <div className={styles.kpiHint}>Revenue minus investments</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}><Users size={13} /> Open Leads</div>
          <div className={styles.kpiValue}>{stats.openLeads}</div>
          <div className={styles.kpiHint}>{formatINRCompact(stats.pipelineValue)} pipeline · {stats.winRate}% win rate</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}><FolderKanban size={13} /> Active Projects</div>
          <div className={styles.kpiValue}>{stats.activeProjects}</div>
          <div className={styles.kpiHint}>Planning + in progress</div>
        </div>
        <Link href="/admin/leads" style={{ textDecoration: 'none' }}>
          <div className={styles.kpiCard}>
            <div className={styles.kpiLabel}><PhoneCall size={13} /> Follow-ups Due</div>
            <div className={`${styles.kpiValue} ${stats.followUpsOverdue > 0 ? styles.kpiNegative : ''}`}>
              {stats.followUpsOverdue + stats.followUpsToday}
            </div>
            <div className={styles.kpiHint}>{stats.followUpsOverdue} overdue · {stats.followUpsToday} today</div>
          </div>
        </Link>
      </div>

      <div className={styles.grid2}>
        <div className={styles.card}>
          <div className={styles.cardTitle}>
            Revenue vs Investments — last 6 months
            <span className={styles.chartLegend}>
              <span><span className={styles.legendDot} style={{ background: 'var(--color-cyan)' }} />Revenue</span>
              <span><span className={styles.legendDot} style={{ background: 'var(--color-purple)' }} />Investment</span>
            </span>
          </div>
          <div className={styles.barChart}>
            {months.rows.map((m) => (
              <div className={styles.barGroup} key={m.label}>
                <div className={styles.barPair}>
                  <div
                    className={styles.barRevenue}
                    style={{ height: `${(m.revenue / months.max) * 100}%` }}
                    title={`Revenue ${formatINRCompact(m.revenue)}`}
                  />
                  <div
                    className={styles.barExpense}
                    style={{ height: `${(m.invested / months.max) * 100}%` }}
                    title={`Investment ${formatINRCompact(m.invested)}`}
                  />
                </div>
                <span className={styles.barLabel}>{m.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardTitle}>
            Recent Leads
            <Link href="/admin/leads" className={styles.btnGhost} style={{ padding: '6px 12px' }}>
              View all <ArrowUpRight size={13} />
            </Link>
          </div>
          {recentLeads.length === 0 && <div className={styles.emptyState}>No open leads.</div>}
          {recentLeads.map((lead) => (
            <div className={styles.statRow} key={lead.id}>
              <div>
                <span className={styles.cellMain}>{lead.name}</span>
                <span className={styles.cellSub}>{lead.company} · {formatDate(lead.updatedAt)}</span>
              </div>
              <StatusBadge status={lead.status} />
            </div>
          ))}
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.cardTitle}>
          <span><Timer size={15} style={{ marginRight: 7, verticalAlign: -2 }} />Project Profitability</span>
          <Link href="/admin/projects" className={styles.btnGhost} style={{ padding: '6px 12px' }}>
            All projects <ArrowUpRight size={13} />
          </Link>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Project</th>
                <th>Status</th>
                <th>Received</th>
                <th>Invested</th>
                <th>Profit</th>
                <th style={{ width: 160 }}>Progress</th>
              </tr>
            </thead>
            <tbody>
              {projectProfit.map(({ proj, received, invested, profit }) => (
                <tr key={proj.id}>
                  <td>
                    <Link href={`/admin/projects/${proj.id}`} className={styles.rowLink}>
                      <span className={styles.cellMain}>{proj.name}</span>
                      <span className={styles.cellSub}>{proj.service}</span>
                    </Link>
                  </td>
                  <td><StatusBadge status={proj.status} /></td>
                  <td className={styles.cellMono}>{formatINRCompact(received)}</td>
                  <td className={styles.cellMono}>{formatINRCompact(invested)}</td>
                  <td className={styles.cellMono} style={{ color: profit >= 0 ? 'var(--color-neon-green)' : '#FF8FA3' }}>
                    {formatINRCompact(profit)}
                  </td>
                  <td>
                    <div className={styles.progressTrack}>
                      <div className={styles.progressFill} style={{ width: `${proj.progress}%` }} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
