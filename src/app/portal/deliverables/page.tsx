'use client';

import React, { useMemo, useState } from 'react';
import { Check, MessageSquareWarning } from 'lucide-react';
import { usePortal } from '@/lib/portal/store';
import { type Deliverable, formatDate } from '@/lib/admin/types';
import { Modal, StatusBadge } from '../../admin/components';
import styles from '../../admin/admin.module.css';

export default function PortalDeliverablesPage() {
  const { projects, deliverables, respondToDeliverable, ready } = usePortal();
  const [changesFor, setChangesFor] = useState<Deliverable | null>(null);
  const [note, setNote] = useState('');

  const projectName = (id: string) => projects.find((p) => p.id === id)?.name ?? 'Unknown project';

  const rows = useMemo(
    () => [...deliverables]
      .filter((d) => d.status !== 'pending')
      .sort((a, b) => (b.submittedAt || b.createdAt).localeCompare(a.submittedAt || a.createdAt)),
    [deliverables],
  );

  const handleApprove = (d: Deliverable) => {
    if (window.confirm(`Approve "${d.title}"?`)) respondToDeliverable(d.id, 'approved', '');
  };

  const openChanges = (d: Deliverable) => {
    setChangesFor(d);
    setNote('');
  };

  const submitChanges = (e: React.FormEvent) => {
    e.preventDefault();
    if (!changesFor) return;
    respondToDeliverable(changesFor.id, 'changes-requested', note);
    setChangesFor(null);
  };

  if (!ready) return null;

  return (
    <>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>Deliverables</h1>
          <p className={styles.pageSub}>Project milestones ready for your review.</p>
        </div>
      </div>

      <div className={styles.card}>
        {rows.length === 0 && <div className={styles.emptyState}>Nothing submitted for your review yet.</div>}
        {rows.map((d) => (
          <div className={styles.statRow} key={d.id} style={{ alignItems: 'flex-start', gap: 12 }}>
            <div style={{ minWidth: 0, flex: 1 }}>
              <span className={styles.cellMain}>{d.title}</span>
              <span className={styles.cellSub}>
                {projectName(d.projectId)}
                {d.dueDate ? ` · Due ${formatDate(d.dueDate)}` : ''}
              </span>
              {d.description && <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 6 }}>{d.description}</p>}
              {d.clientNote && (
                <p style={{ fontSize: '0.8rem', color: '#FCD34D', marginTop: 6 }}>Your note: {d.clientNote}</p>
              )}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
              <StatusBadge status={d.status} />
              {d.status === 'submitted' && (
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className={styles.btnGhost} style={{ padding: '6px 10px' }} onClick={() => openChanges(d)}>
                    <MessageSquareWarning size={13} /> Request Changes
                  </button>
                  <button type="button" className={styles.btnPrimary} style={{ padding: '6px 10px' }} onClick={() => handleApprove(d)}>
                    <Check size={13} /> Approve
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {changesFor && (
        <Modal title={`Request Changes — ${changesFor.title}`} onClose={() => setChangesFor(null)}>
          <form onSubmit={submitChanges}>
            <div className={styles.formFieldFull}>
              <label className={styles.formLabel}>What needs to change?</label>
              <textarea className={styles.textarea} rows={5} required value={note}
                onChange={(e) => setNote(e.target.value)} autoFocus />
            </div>
            <div className={styles.modalFooter}>
              <button type="button" className={styles.btnGhost} onClick={() => setChangesFor(null)}>Cancel</button>
              <button type="submit" className={styles.btnPrimary}>Send</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
