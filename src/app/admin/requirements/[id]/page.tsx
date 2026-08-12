'use client';

import React, { use, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Send, Printer, Copy, Check, RefreshCw, Trash2 } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import { labelize, formatDate } from '@/lib/admin/types';
import { Modal, StatusBadge } from '../../components';
import styles from '../../admin.module.css';

export default function RequirementDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const {
    data, ready, updateRequirementContent, sendRequirementForApproval, reviseRequirement, deleteRequirement,
  } = useAdmin();
  const [copied, setCopied] = useState(false);
  const [revising, setRevising] = useState(false);
  const [draftContent, setDraftContent] = useState('');

  const req = data.requirements.find((r) => r.id === id);
  const lead = req?.leadId ? data.leads.find((l) => l.id === req.leadId) : undefined;
  const project = req?.projectId ? data.projects.find((p) => p.id === req.projectId) : undefined;

  if (!ready) return null;

  if (!req) {
    return (
      <>
        <Link href="/admin/requirements" className={styles.backLink}><ArrowLeft size={14} /> Back to requirements</Link>
        <div className={styles.card}><div className={styles.emptyState}>Requirement document not found.</div></div>
      </>
    );
  }

  const approvalUrl = req.approvalToken
    ? `${typeof window !== 'undefined' ? window.location.origin : ''}/requirement/${req.approvalToken}`
    : '';

  const handleCopy = () => {
    if (!approvalUrl) return;
    navigator.clipboard.writeText(approvalUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const startRevision = () => {
    setDraftContent(req.content);
    setRevising(true);
  };

  const submitRevision = (e: React.FormEvent) => {
    e.preventDefault();
    reviseRequirement(req.id, draftContent);
    setRevising(false);
  };

  const handleDelete = () => {
    if (window.confirm(`Delete requirement "${req.title}"? This cannot be undone.`)) {
      deleteRequirement(req.id);
    }
  };

  const timeline = [
    { versionNumber: req.versionNumber, status: req.status, clientNote: req.clientNote, sentAt: req.sentAt, respondedAt: req.respondedAt, createdAt: req.createdAt, current: true },
    ...req.history.map((h) => ({ ...h, current: false })),
  ];

  return (
    <>
      <Link href="/admin/requirements" className={`${styles.backLink} ${styles.noPrint}`}><ArrowLeft size={14} /> Back to requirements</Link>

      <div className={`${styles.topbar} ${styles.noPrint}`}>
        <div>
          <h1 className={styles.pageTitle}>{req.title}</h1>
          <p className={styles.pageSub}>
            {project ? <>Project: {project.name}</> : lead ? <>Lead: {lead.company}</> : 'Not linked'} · Version {req.versionNumber}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <StatusBadge status={req.status} />
          {req.status === 'draft' && (
            <button type="button" className={styles.btnPrimary} disabled={!req.content.trim()} onClick={() => sendRequirementForApproval(req.id)}>
              <Send size={14} /> Send for Approval
            </button>
          )}
          {(req.status === 'approved' || req.status === 'changes-requested') && (
            <button type="button" className={styles.btnPrimary} onClick={startRevision}>
              <RefreshCw size={14} /> Revise
            </button>
          )}
          <button type="button" className={styles.btnGhost} onClick={() => window.print()}>
            <Printer size={14} /> Print
          </button>
          <button type="button" className={styles.btnIconDanger} title="Delete" onClick={handleDelete}>
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {approvalUrl && (
        <div className={`${styles.loginHint} ${styles.noPrint}`} style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'space-between' }}>
          <span>Client approval link: <code style={{ fontFamily: 'var(--font-mono)' }}>{approvalUrl}</code></span>
          <button type="button" className={styles.btnGhost} style={{ padding: '6px 12px' }} onClick={handleCopy}>
            {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      )}

      {req.status === 'changes-requested' && req.clientNote && (
        <div className={`${styles.loginHint} ${styles.noPrint}`} style={{ borderColor: "var(--warning-border)" }}>
          <strong>Client requested changes:</strong> {req.clientNote}
        </div>
      )}

      <div className={`${styles.docSheet} ${styles.sectionGap}`}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
          <div>
            <h2 style={{ margin: 0 }}>ShelfCure Services</h2>
            <p style={{ color: '#666', fontSize: '0.85rem' }}>{req.title} — Version {req.versionNumber}</p>
          </div>
          <div style={{ textAlign: 'right', fontSize: '0.85rem', color: '#666' }}>
            <div>{project ? project.name : lead ? lead.company : ''}</div>
          </div>
        </div>

        {req.status === 'draft' ? (
          <div className={styles.noPrint}>
            <div className={styles.formField} style={{ marginBottom: 12 }}>
              <label className={styles.formLabel}>Title</label>
              <input className={styles.input} value={req.title}
                onChange={(e) => updateRequirementContent(req.id, { title: e.target.value })} />
            </div>
            <div className={styles.formField}>
              <label className={styles.formLabel}>Content</label>
              <textarea className={styles.textarea} rows={16} value={req.content}
                onChange={(e) => updateRequirementContent(req.id, { content: e.target.value })} />
            </div>
          </div>
        ) : (
          <div style={{ whiteSpace: 'pre-wrap', fontSize: '0.9rem', lineHeight: 1.7 }}>{req.content}</div>
        )}
      </div>

      <div className={`${styles.card} ${styles.sectionGap} ${styles.noPrint}`}>
        <div className={styles.cardTitle}>Version &amp; Approval History</div>
        {timeline.map((v) => (
          <div className={styles.statRow} key={v.versionNumber} style={{ alignItems: 'flex-start', gap: 12 }}>
            <div style={{ minWidth: 0 }}>
              <span className={styles.cellMain}>Version {v.versionNumber}{v.current ? ' (current)' : ''}</span>
              <span className={styles.cellSub}>
                {v.sentAt ? `Sent ${formatDate(v.sentAt)}` : 'Not sent yet'}
                {v.respondedAt ? ` · Responded ${formatDate(v.respondedAt)}` : ''}
              </span>
              {v.clientNote && <span className={styles.cellSub}>Note: {v.clientNote}</span>}
            </div>
            <StatusBadge status={v.status} />
          </div>
        ))}
      </div>

      {revising && (
        <Modal title={`Revise — Version ${req.versionNumber + 1}`} onClose={() => setRevising(false)}>
          <form onSubmit={submitRevision}>
            <div className={styles.formGrid}>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Content</label>
                <textarea className={styles.textarea} rows={14} required value={draftContent}
                  onChange={(e) => setDraftContent(e.target.value)} />
              </div>
            </div>
            <p className={styles.cellSub}>
              This starts version {req.versionNumber + 1} as a new draft — version {req.versionNumber} ({labelize(req.status)}) moves into history.
            </p>
            <div className={styles.modalFooter}>
              <button type="button" className={styles.btnGhost} onClick={() => setRevising(false)}>Cancel</button>
              <button type="submit" className={styles.btnPrimary}>Start New Version</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
