'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Lock, MessageCircle } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import {
  type TaskStatus,
  TASK_STATUSES, formatDate, blockingTasks, taskStatusLabel,
} from '@/lib/admin/types';
import { Modal, StatusBadge } from '../components';
import styles from '../admin.module.css';

const TASK_COLUMNS: { status: TaskStatus; label: string }[] = TASK_STATUSES.map((s) => ({
  status: s, label: taskStatusLabel(s),
}));

export default function MyTasksPage() {
  const { data, profile, ready, updateTask, addTaskComment } = useAdmin();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [actualHours, setActualHours] = useState(0);
  const [commentText, setCommentText] = useState('');

  const myTasks = useMemo(
    () => data.tasks.filter((t) => profile && t.assignee === profile.id),
    [data.tasks, profile],
  );

  const projectName = (projectId: string) =>
    data.projects.find((p) => p.id === projectId)?.name ?? 'Unknown project';

  const active = activeId ? myTasks.find((t) => t.id === activeId) : undefined;
  const blocking = active ? blockingTasks(active, data.tasks) : [];

  const openTask = (taskId: string) => {
    const t = myTasks.find((x) => x.id === taskId);
    if (!t) return;
    setActiveId(taskId);
    setActualHours(t.actualHours);
    setCommentText('');
  };

  const handleStatusChange = (status: TaskStatus) => {
    if (!active) return;
    updateTask(active.id, { status });
  };

  const handleSaveHours = () => {
    if (!active) return;
    updateTask(active.id, { actualHours });
  };

  const handlePostComment = () => {
    if (!active || !commentText.trim()) return;
    addTaskComment(active.id, commentText);
    setCommentText('');
  };

  if (!ready) return null;

  return (
    <>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>My Tasks</h1>
          <p className={styles.pageSub}>
            {myTasks.length} task{myTasks.length === 1 ? '' : 's'} assigned to you.
          </p>
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.kanbanBoard}>
          {TASK_COLUMNS.map((col) => {
            const colTasks = myTasks.filter((t) => t.status === col.status);
            return (
              <div className={styles.kanbanColumn} key={col.status}>
                <div className={styles.kanbanColumnHeader}>
                  <span>{col.label}</span>
                  <span>{colTasks.length}</span>
                </div>
                {colTasks.map((t) => {
                  const blocked = blockingTasks(t, data.tasks);
                  return (
                    <div className={styles.taskCard} key={t.id} onClick={() => openTask(t.id)}>
                      <div className={styles.taskCardTitle}>{t.title}</div>
                      <div className={styles.taskCardMeta}>
                        <StatusBadge status={t.priority} />
                        <span>{projectName(t.projectId)}</span>
                      </div>
                      {t.deadline && (
                        <div className={styles.taskCardMeta} style={{ marginTop: 4 }}>
                          Due {formatDate(t.deadline)}
                        </div>
                      )}
                      {t.comments.length > 0 && (
                        <div className={styles.taskCardMeta} style={{ marginTop: 4 }}>
                          <MessageCircle size={12} /> {t.comments.length}
                        </div>
                      )}
                      {blocked.length > 0 && (
                        <div className={styles.taskCardBlocked}>
                          <Lock size={12} /> Blocked by {blocked.map((b) => b.title).join(', ')}
                        </div>
                      )}
                    </div>
                  );
                })}
                {colTasks.length === 0 && (
                  <div className={styles.emptyState} style={{ padding: '12px 4px', fontSize: '0.78rem' }}>No tasks</div>
                )}
              </div>
            );
          })}
        </div>
        {myTasks.length === 0 && (
          <div className={styles.emptyState} style={{ marginTop: 12 }}>No tasks are assigned to you yet.</div>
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
              <label className={styles.formLabel}>Priority</label>
              <div><StatusBadge status={active.priority} /></div>
            </div>
            <div className={styles.formField}>
              <label className={styles.formLabel}>Deadline</label>
              <div className={styles.cellMono}>{formatDate(active.deadline)}</div>
            </div>
            <div className={styles.formField}>
              <label className={styles.formLabel}>Status</label>
              <select
                className={styles.select}
                value={active.status}
                onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
              >
                {TASK_STATUSES.map((s) => (
                  <option key={s} value={s} disabled={s !== TASK_STATUSES[0] && blocking.length > 0}>{taskStatusLabel(s)}</option>
                ))}
              </select>
              {blocking.length > 0 && (
                <div className={styles.taskCardBlocked} style={{ marginTop: 6 }}>
                  <Lock size={12} /> Blocked by {blocking.map((b) => b.title).join(', ')}
                </div>
              )}
            </div>
            <div className={styles.formField}>
              <label className={styles.formLabel}>Actual Hours</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  className={styles.input}
                  type="number"
                  min={0}
                  value={actualHours}
                  onChange={(e) => setActualHours(Number(e.target.value))}
                />
                <button type="button" className={styles.btnGhost} onClick={handleSaveHours}>Save</button>
              </div>
            </div>
          </div>

          <div className={styles.formFieldFull} style={{ marginTop: 10 }}>
            <label className={styles.formLabel}>Comments</label>
            {active.comments.map((c) => (
              <div className={styles.commentItem} key={c.id}>
                <div className={styles.commentMeta}>
                  {c.authorName} · {new Date(c.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                </div>
                <div>{c.text}</div>
              </div>
            ))}
            {active.comments.length === 0 && (
              <div className={styles.emptyState} style={{ padding: '8px 0' }}>No comments yet.</div>
            )}
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <input
                className={styles.input}
                value={commentText}
                placeholder="Add a comment…"
                onChange={(e) => setCommentText(e.target.value)}
              />
              <button type="button" className={styles.btnGhost} onClick={handlePostComment}>Post</button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
