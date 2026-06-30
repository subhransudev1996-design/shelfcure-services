'use client';

import React, { use, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, Trash2 } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import { type TicketStatus, TICKET_STATUSES, labelize } from '@/lib/admin/types';
import styles from '../../admin.module.css';

export default function TicketDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data, updateTicket, addTicketReply, deleteTicket, ready } = useAdmin();
  const [replyText, setReplyText] = useState('');

  const ticket = data.tickets.find((t) => t.id === id);
  const clientName = (cid: string) => data.clients.find((c) => c.id === cid)?.company ?? 'Unknown client';
  const projectName = (pid: string) => (pid ? data.projects.find((p) => p.id === pid)?.name ?? '' : '');

  const handleReply = () => {
    if (!ticket || !replyText.trim()) return;
    addTicketReply(ticket.id, replyText);
    setReplyText('');
  };

  const handleDelete = () => {
    if (!ticket) return;
    if (window.confirm(`Delete ticket "${ticket.subject}"?`)) {
      deleteTicket(ticket.id);
      router.replace('/admin/tickets');
    }
  };

  if (!ready) return null;

  if (!ticket) {
    return (
      <>
        <Link href="/admin/tickets" className={styles.backLink}><ArrowLeft size={14} /> Back to tickets</Link>
        <div className={styles.card}><div className={styles.emptyState}>Ticket not found.</div></div>
      </>
    );
  }

  return (
    <>
      <Link href="/admin/tickets" className={styles.backLink}><ArrowLeft size={14} /> Back to tickets</Link>

      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>{ticket.subject}</h1>
          <p className={styles.pageSub}>
            <Link href={`/admin/clients/${ticket.clientId}`} className={styles.rowLink}>
              {clientName(ticket.clientId)} <ArrowUpRight size={11} style={{ verticalAlign: -1 }} />
            </Link>
            {projectName(ticket.projectId) && (
              <> · <Link href={`/admin/projects/${ticket.projectId}`} className={styles.rowLink}>{projectName(ticket.projectId)}</Link></>
            )}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <select className={styles.select} style={{ width: 'auto' }} value={ticket.status}
            onChange={(e) => updateTicket(ticket.id, { status: e.target.value as TicketStatus })}>
            {TICKET_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
          </select>
          <button type="button" className={styles.btnIconDanger} title="Delete" onClick={handleDelete}>
            <Trash2 size={15} />
          </button>
        </div>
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
              {r.authorName} {r.authorType === 'client' ? '(Client)' : ''} ·{' '}
              {new Date(r.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
            </div>
            <div>{r.text}</div>
          </div>
        ))}
        <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
          <input className={styles.input} value={replyText} placeholder="Reply to client…"
            onChange={(e) => setReplyText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleReply(); }} />
          <button type="button" className={styles.btnPrimary} onClick={handleReply}>Send</button>
        </div>
      </div>
    </>
  );
}
