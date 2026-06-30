'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, ArrowUpRight, MessageCircle } from 'lucide-react';
import { usePortal } from '@/lib/portal/store';
import { formatDate } from '@/lib/admin/types';
import { Modal, StatusBadge } from '../../admin/components';
import styles from '../../admin/admin.module.css';

export default function PortalTicketsPage() {
  const { projects, tickets, addTicket, ready } = usePortal();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ projectId: '', subject: '', description: '' });

  const projectName = (id: string) => projects.find((p) => p.id === id)?.name ?? '';

  const rows = useMemo(
    () => [...tickets].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [tickets],
  );

  const openAdd = () => {
    setForm({ projectId: projects[0]?.id ?? '', subject: '', description: '' });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addTicket(form);
    setModalOpen(false);
  };

  if (!ready) return null;

  return (
    <>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>Support</h1>
          <p className={styles.pageSub}>Raise a request and track replies from your ShelfCure team.</p>
        </div>
        <button type="button" className={styles.btnPrimary} onClick={openAdd}>
          <Plus size={15} /> New Ticket
        </button>
      </div>

      <div className={styles.card}>
        {rows.length === 0 && <div className={styles.emptyState}>No support tickets yet.</div>}
        {rows.map((t) => (
          <Link href={`/portal/tickets/${t.id}`} className={styles.statRow} key={t.id} style={{ textDecoration: 'none' }}>
            <div style={{ minWidth: 0 }}>
              <span className={styles.cellMain}>{t.subject} <ArrowUpRight size={11} style={{ verticalAlign: -1, opacity: 0.5 }} /></span>
              <span className={styles.cellSub}>
                {projectName(t.projectId) || 'General'} · {formatDate(t.updatedAt)}
                {t.replies.length > 0 && <> · <MessageCircle size={11} style={{ verticalAlign: -1 }} /> {t.replies.length}</>}
              </span>
            </div>
            <StatusBadge status={t.status} />
          </Link>
        ))}
      </div>

      {modalOpen && (
        <Modal title="New Ticket" onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Project</label>
                <select className={styles.select} value={form.projectId}
                  onChange={(e) => setForm({ ...form, projectId: e.target.value })}>
                  <option value="">General / not project-specific</option>
                  {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Subject *</label>
                <input className={styles.input} required value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })} />
              </div>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Description *</label>
                <textarea className={styles.textarea} rows={5} required value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button type="button" className={styles.btnGhost} onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className={styles.btnPrimary}>Submit Ticket</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
