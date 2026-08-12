'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import { type BugStatus, BUG_STATUSES, labelize, formatDate, resolutionDays } from '@/lib/admin/types';
import { Modal, StatusBadge } from '../components';
import styles from '../admin.module.css';

const BUG_COLUMNS: { status: BugStatus; label: string }[] = BUG_STATUSES.map((s) => ({
  status: s, label: labelize(s),
}));

export default function MyBugsPage() {
  const { data, profile, ready, updateBugStatus } = useAdmin();
  const [activeId, setActiveId] = useState<string | null>(null);

  const myBugs = useMemo(
    () => data.bugs.filter((b) => profile && b.assignee === profile.id),
    [data.bugs, profile],
  );

  const projectName = (projectId: string) =>
    data.projects.find((p) => p.id === projectId)?.name ?? 'Unknown project';

  const active = activeId ? myBugs.find((b) => b.id === activeId) : undefined;

  const handleStatusChange = (status: BugStatus) => {
    if (!active) return;
    updateBugStatus(active.id, status);
  };

  if (!ready) return null;

  return (
    <>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>My Bugs</h1>
          <p className={styles.pageSub}>
            {myBugs.length} bug{myBugs.length === 1 ? '' : 's'} assigned to you.
          </p>
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.kanbanBoard}>
          {BUG_COLUMNS.map((col) => {
            const colBugs = myBugs.filter((b) => b.status === col.status);
            return (
              <div className={styles.kanbanColumn} key={col.status}>
                <div className={styles.kanbanColumnHeader}>
                  <span>{col.label}</span>
                  <span>{colBugs.length}</span>
                </div>
                {colBugs.map((b) => (
                  <div className={styles.taskCard} key={b.id} onClick={() => setActiveId(b.id)}>
                    <div className={styles.taskCardTitle}>{b.title}</div>
                    <div className={styles.taskCardMeta}>
                      <StatusBadge status={b.severity} />
                      <span>{projectName(b.projectId)}</span>
                    </div>
                  </div>
                ))}
                {colBugs.length === 0 && (
                  <div className={styles.emptyState} style={{ padding: '12px 4px', fontSize: '0.78rem' }}>No bugs</div>
                )}
              </div>
            );
          })}
        </div>
        {myBugs.length === 0 && (
          <div className={styles.emptyState} style={{ marginTop: 12 }}>No bugs are assigned to you yet.</div>
        )}
      </div>

      {active && (
        <Modal title={active.title} onClose={() => setActiveId(null)}>
          <div className={styles.formGrid}>
            <div className={styles.formFieldFull}>
              <Link
                href={`/admin/projects/${active.projectId}`}
                className={styles.rowLink}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
              >
                {projectName(active.projectId)} <ArrowUpRight size={12} style={{ opacity: 0.5 }} />
              </Link>
            </div>
            {active.description && (
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Description</label>
                <p style={{ fontSize: '0.88rem', lineHeight: 1.6, color: 'var(--text-secondary)' }}>{active.description}</p>
              </div>
            )}
            <div className={styles.formField}>
              <label className={styles.formLabel}>Severity</label>
              <div><StatusBadge status={active.severity} /></div>
            </div>
            <div className={styles.formField}>
              <label className={styles.formLabel}>Reported</label>
              <div className={styles.cellMono}>{formatDate(active.createdAt)}</div>
            </div>
            <div className={styles.formField}>
              <label className={styles.formLabel}>Status</label>
              <select
                className={styles.select}
                value={active.status}
                onChange={(e) => handleStatusChange(e.target.value as BugStatus)}
              >
                {BUG_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
              </select>
            </div>
            {resolutionDays(active) !== null && (
              <div className={styles.formField}>
                <label className={styles.formLabel}>Resolved In</label>
                <div className={styles.cellMono}>{resolutionDays(active)} days</div>
              </div>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
