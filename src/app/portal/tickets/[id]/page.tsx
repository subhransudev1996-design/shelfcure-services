'use client';

import React, { use, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { usePortal } from '@/lib/portal/store';
import styles from '../../../admin/admin.module.css';
import { StatusBadge } from '../../../admin/components';

export default function PortalTicketDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { projects, tickets, addTicketReply, ready } = usePortal();
  const [replyText, setReplyText] = useState('');

  const ticket = tickets.find((t) => t.id === id);
  const projectName = (pid: string) => projects.find((p) => p.id === pid)?.name ?? '';

  const handleReply = () => {
    if (!ticket || !replyText.trim()) return;
    addTicketReply(ticket.id, replyText);
    setReplyText('');
  };

  if (!ready) return null;

  if (!ticket) {
    return (
      <>
        <Link href="/portal/tickets" className={styles.backLink}><ArrowLeft size={14} /> Back to tickets</Link>
        <div className={styles.card}><div className={styles.emptyState}>Ticket not found.</div></div>
      </>
    );
  }

  return (
    <>
      <Link href="/portal/tickets" className={styles.backLink}><ArrowLeft size={14} /> Back to tickets</Link>

      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>{ticket.subject}</h1>
          <p className={styles.pageSub}>{projectName(ticket.projectId) || 'General'}</p>
        </div>
        <StatusBadge status={ticket.status} />
      </div>

      <div className={`${styles.card} ${styles.sectionGap}`}>
        <p style={{ fontSize: '0.9rem', lineHeight: 1.7 }}>{ticket.description}</p>
      </div>

      <div className={styles.card}>
        <div className={styles.cardTitle}>Conversation</div>
        {ticket.replies.length === 0 && <div className={styles.emptyState}>No replies yet.</div>}
        {ticket.replies.map((r) => (
          <div className={styles.commentItem} key={r.id}>
            <div className={styles.commentMeta}>
              {r.authorName} {r.authorType === 'staff' ? '(ShelfCure)' : ''} ·{' '}
              {new Date(r.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
            </div>
            <div>{r.text}</div>
          </div>
        ))}
        {ticket.status !== 'resolved' && (
          <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
            <input className={styles.input} value={replyText} placeholder="Add a reply…"
              onChange={(e) => setReplyText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleReply(); }} />
            <button type="button" className={styles.btnPrimary} onClick={handleReply}>Send</button>
          </div>
        )}
      </div>
    </>
  );
}
