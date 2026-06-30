'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, ArrowUpRight, MessageCircle } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import { type TicketStatus, TICKET_STATUSES, labelize, formatDate } from '@/lib/admin/types';
import { StatusBadge } from '../components';
import styles from '../admin.module.css';

export default function TicketsPage() {
  const { data, ready } = useAdmin();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | TicketStatus>('all');

  const clientName = (id: string) => data.clients.find((c) => c.id === id)?.company ?? 'Unknown client';
  const projectName = (id: string) => (id ? data.projects.find((p) => p.id === id)?.name ?? '' : '');

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...data.tickets]
      .filter((t) => {
        if (statusFilter !== 'all' && t.status !== statusFilter) return false;
        if (!q) return true;
        return [t.subject, clientName(t.clientId), projectName(t.projectId)].join(' ').toLowerCase().includes(q);
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, search, statusFilter]);

  if (!ready) return null;

  return (
    <>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>Support Tickets</h1>
          <p className={styles.pageSub}>Requests raised by clients through their portal.</p>
        </div>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.searchBox}>
          <Search size={15} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search subject, client, project…" />
        </div>
        <select className={styles.select} style={{ width: 'auto' }} value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | TicketStatus)}>
          <option value="all">All statuses</option>
          {TICKET_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
        </select>
      </div>

      <div className={styles.card}>
        {rows.length === 0 && <div className={styles.emptyState}>No tickets match your filters.</div>}
        {rows.map((t) => (
          <Link href={`/admin/tickets/${t.id}`} className={styles.statRow} key={t.id} style={{ textDecoration: 'none' }}>
            <div style={{ minWidth: 0 }}>
              <span className={styles.cellMain}>{t.subject} <ArrowUpRight size={11} style={{ verticalAlign: -1, opacity: 0.5 }} /></span>
              <span className={styles.cellSub}>
                {clientName(t.clientId)}{projectName(t.projectId) ? ` · ${projectName(t.projectId)}` : ''} · {formatDate(t.updatedAt)}
                {t.replies.length > 0 && <> · <MessageCircle size={11} style={{ verticalAlign: -1 }} /> {t.replies.length}</>}
              </span>
            </div>
            <StatusBadge status={t.status} />
          </Link>
        ))}
      </div>
    </>
  );
}
