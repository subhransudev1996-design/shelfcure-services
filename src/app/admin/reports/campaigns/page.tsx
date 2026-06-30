'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, Printer, Download } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import { computeCampaignMetrics, formatINRCompact } from '@/lib/admin/types';
import { toCsv, downloadCsv } from '@/lib/admin/csv';
import styles from '../../admin.module.css';

export default function CampaignReportPage() {
  const { data, ready } = useAdmin();

  const campaignRows = useMemo(
    () => data.campaigns.map((c) => ({ campaign: c, metrics: computeCampaignMetrics(c.id, data) })),
    [data],
  );

  const exportCampaigns = () => {
    const rows = campaignRows.map(({ campaign, metrics }) => [
      campaign.name, metrics.leadCount, metrics.wonCount, metrics.spend, metrics.revenue,
      metrics.cpl ?? '', metrics.cpa ?? '', metrics.roas ?? '',
    ]);
    downloadCsv('shelfcure-campaign-performance.csv', toCsv(
      ['Campaign', 'Leads', 'Won', 'Spend', 'Revenue', 'CPL', 'CPA', 'ROAS'], rows,
    ));
  };

  if (!ready) return null;

  return (
    <div className={styles.reportPrint}>
      <Link href="/admin/reports" className={`${styles.backLink} ${styles.noPrint}`}><ArrowLeft size={14} /> Back to reports</Link>

      <div className={`${styles.topbar} ${styles.noPrint}`}>
        <div>
          <h1 className={styles.pageTitle}>Campaign Performance</h1>
          <p className={styles.pageSub}>Leads, spend, revenue, CPL, CPA, and ROAS per marketing campaign.</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className={styles.btnGhost} onClick={exportCampaigns}>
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
            <thead><tr><th>Campaign</th><th>Leads</th><th>Won</th><th>Spend</th><th>Revenue</th><th>CPL</th><th>CPA</th><th>ROAS</th></tr></thead>
            <tbody>
              {campaignRows.length === 0 && (
                <tr><td colSpan={8}><div className={styles.emptyState}>No campaigns yet.</div></td></tr>
              )}
              {campaignRows.map(({ campaign, metrics }) => (
                <tr key={campaign.id}>
                  <td>{campaign.name}</td>
                  <td className={styles.cellMono}>{metrics.leadCount}</td>
                  <td className={styles.cellMono}>{metrics.wonCount}</td>
                  <td className={styles.cellMono}>{formatINRCompact(metrics.spend)}</td>
                  <td className={styles.cellMono}>{formatINRCompact(metrics.revenue)}</td>
                  <td className={styles.cellMono}>{metrics.cpl !== null ? formatINRCompact(metrics.cpl) : '—'}</td>
                  <td className={styles.cellMono}>{metrics.cpa !== null ? formatINRCompact(metrics.cpa) : '—'}</td>
                  <td className={styles.cellMono}>{metrics.roas !== null ? `${metrics.roas}x` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
