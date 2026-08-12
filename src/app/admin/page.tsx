'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  TrendingUp, Wallet, PiggyBank, Users, FolderKanban, Timer, ArrowUpRight, PhoneCall, Megaphone, RefreshCw,
} from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import {
  formatINRCompact, formatDate, followUpDueState, amcRenewalDueState, computeProgress, computeCampaignMetrics,
  monthlyPnL,
} from '@/lib/admin/types';
import { StatusBadge } from './components';
import styles from './admin.module.css';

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
    const today = new Date().toISOString().slice(0, 10);
    const amcDue = data.projects.filter((p) => {
      const state = amcRenewalDueState(p.amcRenewalDate);
      if (state === 'overdue' || state === 'today') return true;
      if (state !== 'upcoming') return false;
      const days = Math.round((new Date(p.amcRenewalDate).getTime() - new Date(today).getTime()) / 86_400_000);
      return days <= 30;
    });
    const amcOverdue = amcDue.filter((p) => amcRenewalDueState(p.amcRenewalDate) === 'overdue').length;
    return {
      totalRevenue, outstanding, totalInvested, netProfit,
      openLeads: openLeads.length, pipelineValue,
      activeProjects: activeProjects.length, winRate,
      followUpsOverdue, followUpsToday,
      amcDue: amcDue.length, amcOverdue,
    };
  }, [data]);

  const months = useMemo(() => {
    const rows = monthlyPnL(data, 6);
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
        const progress = computeProgress(data.tasks.filter((t) => t.projectId === proj.id)) ?? proj.progress;
        return { proj, received, invested, profit: received - invested, progress };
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

  const topCampaigns = useMemo(() => {
    const rows = data.campaigns
      .map((c) => ({ campaign: c, metrics: computeCampaignMetrics(c.id, data) }))
      .filter((r) => r.metrics.roas !== null)
      .sort((a, b) => (b.metrics.roas ?? 0) - (a.metrics.roas ?? 0))
      .slice(0, 5);
    const max = Math.max(1, ...rows.map((r) => r.metrics.roas ?? 0));
    return { rows, max };
  }, [data]);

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
        {/* The dashboard's single accent element: revenue is the headline
            metric, so it is the one card allowed to carry brand green. */}
        <div className={styles.kpiCardFeature}>
          <div className={styles.kpiLabel}><TrendingUp size={13} /> Total Revenue</div>
          <div className={styles.kpiValue}>{formatINRCompact(stats.totalRevenue)}</div>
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
        <Link href="/admin/projects" style={{ textDecoration: 'none' }}>
          <div className={styles.kpiCard}>
            <div className={styles.kpiLabel}><RefreshCw size={13} /> AMC Renewals Due</div>
            <div className={`${styles.kpiValue} ${stats.amcOverdue > 0 ? styles.kpiNegative : ''}`}>
              {stats.amcDue}
            </div>
            <div className={styles.kpiHint}>{stats.amcOverdue} overdue · within 30 days</div>
          </div>
        </Link>
      </div>

      <div className={styles.grid2}>
        <div className={styles.card}>
          <div className={styles.cardTitle}>
            Revenue vs Investments — last 6 months
            <span className={styles.chartLegend}>
              {/* Matches .barRevenue / .barExpense — accent for the series that
                  matters, neutral for its counterweight. */}
              <span><span className={styles.legendDot} style={{ background: 'var(--accent)' }} />Revenue</span>
              <span><span className={styles.legendDot} style={{ background: 'rgba(255,255,255,0.34)' }} />Investment</span>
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

      {topCampaigns.rows.length > 0 && (
        <div className={`${styles.card} ${styles.sectionGap}`}>
          <div className={styles.cardTitle}>
            <span><Megaphone size={15} style={{ marginRight: 7, verticalAlign: -2 }} />Top Campaigns by ROAS</span>
            <Link href="/admin/campaigns" className={styles.btnGhost} style={{ padding: '6px 12px' }}>
              All campaigns <ArrowUpRight size={13} />
            </Link>
          </div>
          {topCampaigns.rows.map(({ campaign, metrics }) => (
            <div className={styles.breakdownRow} key={campaign.id}>
              <span className={styles.breakdownLabel}>
                <Link href={`/admin/leads?campaign=${campaign.id}`} className={styles.rowLink}>
                  {campaign.name}
                </Link>
              </span>
              <div className={styles.progressTrack}>
                <div
                  className={styles.progressFill}
                  style={{ width: `${((metrics.roas ?? 0) / topCampaigns.max) * 100}%` }}
                />
              </div>
              <span className={styles.breakdownValue}>{metrics.roas}x</span>
            </div>
          ))}
        </div>
      )}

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
              {projectProfit.map(({ proj, received, invested, profit, progress }) => (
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
                  <td className={styles.cellMono} style={{ color: profit >= 0 ? "var(--success)" : 'var(--danger)' }}>
                    {formatINRCompact(profit)}
                  </td>
                  <td>
                    <div className={styles.progressTrack}>
                      <div className={styles.progressFill} style={{ width: `${progress}%` }} />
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
