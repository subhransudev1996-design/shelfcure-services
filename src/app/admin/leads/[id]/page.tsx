'use client';

import React, { use, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, Pencil, Trash2, UserCheck, PhoneCall, Mail, Phone,
  MessageCircle, CalendarClock, ExternalLink,
} from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import {
  labelize, formatINRCompact, formatDate, followUpDueState,
} from '@/lib/admin/types';
import { StatusBadge } from '../../components';
import { LeadFormModal, FollowUpModal, LEAD_EXTRA_SECTIONS } from '../modals';
import styles from '../../admin.module.css';

function DetailRow({ label, value, link }: { label: string; value?: string; link?: boolean }) {
  if (!value) return null;
  return (
    <div className={styles.statRow}>
      <span style={{ color: 'rgba(203,213,225,0.55)', flexShrink: 0, marginRight: 16 }}>{label}</span>
      {link ? (
        <a href={value} target="_blank" rel="noopener noreferrer" className={styles.rowLink}
          style={{ color: 'var(--color-cyan)', wordBreak: 'break-all', textAlign: 'right' }}>
          {value} <ExternalLink size={11} style={{ verticalAlign: -1 }} />
        </a>
      ) : (
        <span style={{ color: '#fff', textAlign: 'right', wordBreak: 'break-word' }}>{value}</span>
      )}
    </div>
  );
}

export default function LeadViewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data, staff, ready, deleteLead, convertLead, updateLead } = useAdmin();
  const [editOpen, setEditOpen] = useState(false);
  const [fuOpen, setFuOpen] = useState(false);

  const lead = data.leads.find((l) => l.id === id);

  if (!ready) return null;

  if (!lead) {
    return (
      <>
        <Link href="/admin/leads" className={styles.backLink}><ArrowLeft size={14} /> Back to leads</Link>
        <div className={styles.card}><div className={styles.emptyState}>Lead not found.</div></div>
      </>
    );
  }

  const open = lead.status !== 'won' && lead.status !== 'lost';
  const due = followUpDueState(lead.nextFollowUpDate);
  const followUps = lead.followUps ?? [];
  const client = data.clients.find((c) => c.leadId === lead.id);
  const assignee = staff.find((s) => s.id === lead.assignedTo);

  const handleConvert = () => {
    if (window.confirm(`Convert "${lead.name || lead.company}" into a client? The lead will be marked as won.`)) {
      convertLead(lead.id);
    }
  };

  const handleDelete = () => {
    if (window.confirm(`Delete lead "${lead.name || lead.company}"? This cannot be undone.`)) {
      deleteLead(lead.id);
      router.replace('/admin/leads');
    }
  };

  const locationLine = [lead.address, lead.city, lead.district, lead.state, lead.pincode]
    .filter(Boolean).join(', ');

  return (
    <>
      <Link href="/admin/leads" className={styles.backLink}><ArrowLeft size={14} /> Back to leads</Link>

      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>{lead.name || lead.company}</h1>
          <p className={styles.pageSub}>
            {lead.name ? `${lead.company} · ` : ''}{lead.serviceInterest} · Source: {labelize(lead.source)}
            {' · '}Added {formatDate(lead.createdAt)}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {open && (
            <>
              <button type="button" className={styles.btnPrimary} onClick={() => setFuOpen(true)}>
                <PhoneCall size={14} /> Log Follow-up
              </button>
              <button type="button" className={styles.btnGhost} onClick={handleConvert}>
                <UserCheck size={14} /> Convert to Client
              </button>
            </>
          )}
          <button type="button" className={styles.btnGhost} onClick={() => setEditOpen(true)}>
            <Pencil size={14} /> Edit
          </button>
          <button type="button" className={styles.btnDanger} onClick={handleDelete}>
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Status</div>
          <div style={{ marginTop: 4 }}><StatusBadge status={lead.status} /></div>
          {client && (
            <div className={styles.kpiHint} style={{ marginTop: 10 }}>
              Converted → <Link href={`/admin/clients/${client.id}`} className={styles.rowLink} style={{ color: 'var(--color-neon-green)' }}>{client.company}</Link>
            </div>
          )}
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Estimated Value</div>
          <div className={`${styles.kpiValue} ${styles.kpiCyan}`}>{formatINRCompact(lead.estimatedValue)}</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Next Follow-up</div>
          <div style={{ marginTop: 4 }}>
            {!open ? <span className={styles.badgeGray}>Closed</span> : {
              overdue: <span className={styles.badgeRed}>Overdue · {formatDate(lead.nextFollowUpDate)}</span>,
              today: <span className={styles.badgeAmber}>Today</span>,
              upcoming: <span className={styles.badgeCyan}>{formatDate(lead.nextFollowUpDate)}</span>,
              none: <span className={styles.badgeGray}>Not scheduled</span>,
            }[due]}
          </div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Follow-up Attempts</div>
          <div className={styles.kpiValue}>{followUps.length}</div>
          {followUps[0] && <div className={styles.kpiHint}>Last: {formatDate(followUps[0].date)} · {labelize(followUps[0].outcome)}</div>}
        </div>
      </div>

      <div className={styles.grid2}>
        <div>
          <div className={`${styles.card} ${styles.sectionGap}`}>
            <div className={styles.cardTitle}>Contact Information</div>
            <div className={styles.statRow}>
              <span style={{ color: 'rgba(203,213,225,0.55)' }}>Assigned To</span>
              <select
                className={styles.select}
                style={{ width: 'auto', minWidth: 150, padding: '6px 10px', fontSize: '0.8rem' }}
                value={lead.assignedTo ?? ''}
                onChange={(e) => updateLead(lead.id, { assignedTo: e.target.value })}
              >
                <option value="">Unassigned</option>
                {staff.filter((s) => s.active || s.id === lead.assignedTo).map((s) => (
                  <option key={s.id} value={s.id}>{s.name}{s.role === 'admin' ? ' (Admin)' : ''}</option>
                ))}
              </select>
            </div>
            {assignee && !assignee.active && (
              <div className={styles.cellSub} style={{ padding: '0 0 8px' }}>
                Note: {assignee.name}&apos;s login is currently disabled.
              </div>
            )}
            <DetailRow label="Contact Name" value={lead.name} />
            <DetailRow label="Company / Clinic" value={lead.company} />
            <div className={styles.statRow}>
              <span style={{ color: 'rgba(203,213,225,0.55)' }}><Mail size={12} style={{ marginRight: 6, verticalAlign: -1 }} />Email</span>
              <span style={{ color: '#fff' }}>{lead.email || '—'}</span>
            </div>
            <div className={styles.statRow}>
              <span style={{ color: 'rgba(203,213,225,0.55)' }}><Phone size={12} style={{ marginRight: 6, verticalAlign: -1 }} />Phone</span>
              <span style={{ color: '#fff' }} className={styles.cellMono}>{lead.phone || '—'}</span>
            </div>
            <DetailRow label="Alternate Mobile" value={lead.altPhone} />
            {lead.whatsapp && (
              <div className={styles.statRow}>
                <span style={{ color: 'rgba(203,213,225,0.55)' }}><MessageCircle size={12} style={{ marginRight: 6, verticalAlign: -1 }} />WhatsApp</span>
                <a href={`https://wa.me/${lead.whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer"
                  className={styles.cellMono} style={{ color: 'var(--color-neon-green)', textDecoration: 'none' }}>
                  {lead.whatsapp} <ExternalLink size={11} style={{ verticalAlign: -1 }} />
                </a>
              </div>
            )}
            {locationLine && <DetailRow label="Address" value={locationLine} />}
          </div>

          {LEAD_EXTRA_SECTIONS.filter((s) => s.title !== 'Location' && s.title !== 'More Contact Channels').map((section) => {
            const visible = section.fields.filter((f) => (lead[f.key as keyof typeof lead] as string));
            if (visible.length === 0) return null;
            return (
              <div className={`${styles.card} ${styles.sectionGap}`} key={section.title}>
                <div className={styles.cardTitle}>{section.title}</div>
                {visible.map((f) => (
                  <DetailRow key={f.key} label={f.label} link={f.link}
                    value={lead[f.key as keyof typeof lead] as string} />
                ))}
              </div>
            );
          })}

          {lead.notes && (
            <div className={`${styles.card} ${styles.sectionGap}`}>
              <div className={styles.cardTitle}>Notes</div>
              <p style={{ fontSize: '0.88rem', lineHeight: 1.7, color: 'var(--color-silver)', whiteSpace: 'pre-wrap' }}>{lead.notes}</p>
            </div>
          )}
        </div>

        <div className={styles.card} style={{ alignSelf: 'start' }}>
          <div className={styles.cardTitle}>
            <span><CalendarClock size={15} style={{ marginRight: 7, verticalAlign: -2 }} />Follow-up History</span>
            {open && (
              <button type="button" className={styles.btnGhost} style={{ padding: '6px 12px' }} onClick={() => setFuOpen(true)}>
                <PhoneCall size={13} /> Log
              </button>
            )}
          </div>
          {followUps.length === 0 && <div className={styles.emptyState}>No follow-up attempts logged yet.</div>}
          {followUps.map((f) => (
            <div className={styles.statRow} key={f.id} style={{ alignItems: 'flex-start', gap: 12 }}>
              <div style={{ minWidth: 0 }}>
                <span className={styles.cellMono} style={{ fontSize: '0.78rem', color: '#fff' }}>{formatDate(f.date)}</span>
                {f.note && <span className={styles.cellSub}>{f.note}</span>}
              </div>
              <StatusBadge status={f.outcome} />
            </div>
          ))}
        </div>
      </div>

      {editOpen && <LeadFormModal lead={lead} onClose={() => setEditOpen(false)} />}
      {fuOpen && <FollowUpModal lead={lead} onClose={() => setFuOpen(false)} />}
    </>
  );
}
