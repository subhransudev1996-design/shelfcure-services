'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Pencil, Trash2, Megaphone, Download } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import {
  type Campaign, type CampaignStatus,
  CAMPAIGN_PLATFORMS, CAMPAIGN_STATUSES,
  labelize, formatINR, formatDate, computeCampaignMetrics,
} from '@/lib/admin/types';
import { toCsv, downloadCsv } from '@/lib/admin/csv';
import { Modal, StatusBadge } from '../components';
import styles from '../admin.module.css';

type CampaignForm = Omit<Campaign, 'id' | 'createdAt'>;

const EMPTY_FORM: CampaignForm = {
  name: '', platform: CAMPAIGN_PLATFORMS[0], status: 'active',
  startDate: '', endDate: '', notes: '',
};

export default function CampaignsPage() {
  const { data, ready, addCampaign, updateCampaign, deleteCampaign } = useAdmin();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CampaignForm>(EMPTY_FORM);

  const rows = useMemo(
    () => data.campaigns.map((c) => ({ campaign: c, metrics: computeCampaignMetrics(c.id, data) })),
    [data],
  );

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, startDate: new Date().toISOString().slice(0, 10) });
    setModalOpen(true);
  };
  const openEdit = (c: Campaign) => {
    setEditingId(c.id);
    setForm({
      name: c.name, platform: c.platform, status: c.status,
      startDate: c.startDate, endDate: c.endDate, notes: c.notes,
    });
    setModalOpen(true);
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) updateCampaign(editingId, form);
    else addCampaign(form);
    setModalOpen(false);
  };
  const handleDelete = (c: Campaign) => {
    if (window.confirm(`Delete campaign "${c.name}"? Linked leads/investments will be unlinked, not deleted.`)) {
      deleteCampaign(c.id);
    }
  };

  const handleExport = () => {
    const csvRows = rows.map(({ campaign: c, metrics: m }) => [
      c.name, c.platform, labelize(c.status), c.startDate, c.endDate,
      m.leadCount, m.wonCount, m.spend, m.revenue, m.cpl ?? '', m.cpa ?? '', m.roas ?? '',
    ]);
    downloadCsv('shelfcure-campaigns.csv', toCsv(
      ['Campaign', 'Platform', 'Status', 'Start Date', 'End Date', 'Leads', 'Won', 'Spend', 'Revenue', 'CPL', 'CPA', 'ROAS'],
      csvRows,
    ));
  };

  if (!ready) return null;

  return (
    <>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>Campaigns</h1>
          <p className={styles.pageSub}>
            {data.campaigns.length} campaign{data.campaigns.length === 1 ? '' : 's'} · CPL/CPA/ROAS computed from linked leads, investments and payments.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className={styles.btnGhost} onClick={handleExport}>
            <Download size={15} /> Export CSV
          </button>
          <button type="button" className={styles.btnPrimary} onClick={openAdd}>
            <Plus size={15} /> Add Campaign
          </button>
        </div>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Campaign</th>
              <th>Status</th>
              <th>Dates</th>
              <th>Leads</th>
              <th>Won</th>
              <th>Spend</th>
              <th>Revenue</th>
              <th>CPL</th>
              <th>CPA</th>
              <th>ROAS</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={11}><div className={styles.emptyState}>No campaigns yet. Add one to start tracking acquisition cost.</div></td></tr>
            )}
            {rows.map(({ campaign: c, metrics: m }) => (
              <tr key={c.id}>
                <td>
                  <Link href={`/admin/leads?campaign=${c.id}`} className={styles.rowLink}>
                    <span className={styles.cellMain}>{c.name}</span>
                    <span className={styles.cellSub}>{c.platform}</span>
                  </Link>
                </td>
                <td><StatusBadge status={c.status} /></td>
                <td className={styles.cellMono} style={{ fontSize: '0.75rem' }}>
                  {formatDate(c.startDate)}
                  <span className={styles.cellSub}>→ {formatDate(c.endDate)}</span>
                </td>
                <td className={styles.cellMono}>{m.leadCount}</td>
                <td className={styles.cellMono}>{m.wonCount}</td>
                <td className={styles.cellMono}>{formatINR(m.spend)}</td>
                <td className={styles.cellMono}>{formatINR(m.revenue)}</td>
                <td className={styles.cellMono}>{m.cpl !== null ? formatINR(m.cpl) : '—'}</td>
                <td className={styles.cellMono}>{m.cpa !== null ? formatINR(m.cpa) : '—'}</td>
                <td className={styles.cellMono} style={{ color: m.roas !== null && m.roas >= 1 ? 'var(--color-neon-green)' : undefined }}>
                  {m.roas !== null ? `${m.roas}x` : '—'}
                </td>
                <td>
                  <div className={styles.actionsCell}>
                    <button type="button" className={styles.btnIcon} title="Edit" onClick={() => openEdit(c)}>
                      <Pencil size={15} />
                    </button>
                    <button type="button" className={styles.btnIconDanger} title="Delete" onClick={() => handleDelete(c)}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <Modal title={editingId ? 'Edit Campaign' : 'Add Campaign'} onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Campaign Name *</label>
                <input className={styles.input} required value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Platform</label>
                <select className={styles.select} value={form.platform}
                  onChange={(e) => setForm({ ...form, platform: e.target.value })}>
                  {CAMPAIGN_PLATFORMS.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Status</label>
                <select className={styles.select} value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as CampaignStatus })}>
                  {CAMPAIGN_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
                </select>
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Start Date</label>
                <input className={styles.input} type="date" value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>End Date</label>
                <input className={styles.input} type="date" value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
              </div>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Notes</label>
                <textarea className={styles.textarea} value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
            </div>
            <p className={styles.cellSub} style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
              <Megaphone size={12} /> Link spend from the Investments page and leads from the lead form — metrics here are derived, not entered directly.
            </p>
            <div className={styles.modalFooter}>
              <button type="button" className={styles.btnGhost} onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className={styles.btnPrimary}>{editingId ? 'Save Changes' : 'Add Campaign'}</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
