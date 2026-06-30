'use client';

import React from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { labelize, lineItemAmount, type LineItem } from '@/lib/admin/types';
import styles from './admin.module.css';

// ─── Modal ───────────────────────────────────────────────────────────────────

export function Modal({
  title, onClose, children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className={styles.modalOverlay}
      style={{ backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h3 className={styles.modalTitle}>{title}</h3>
          <button type="button" className={styles.btnIcon} onClick={onClose} aria-label="Close">
            <X size={17} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── Status badges ───────────────────────────────────────────────────────────

const BADGE_CLASS: Record<string, keyof typeof styles> = {
  // leads
  'new': 'badgeCyan',
  'contacted': 'badgeBlue',
  'qualified': 'badgePurple',
  'proposal': 'badgeAmber',
  'won': 'badgeGreen',
  'lost': 'badgeRed',
  // clients
  'active': 'badgeGreen',
  'inactive': 'badgeGray',
  'prospect': 'badgeCyan',
  // projects
  'planning': 'badgeCyan',
  'in-progress': 'badgeBlue',
  'on-hold': 'badgeAmber',
  'completed': 'badgeGreen',
  'cancelled': 'badgeRed',
  // payments
  'paid': 'badgeGreen',
  'pending': 'badgeAmber',
  'overdue': 'badgeRed',
  // follow-up outcomes
  'connected': 'badgeGreen',
  'meeting-scheduled': 'badgePurple',
  'callback-requested': 'badgeCyan',
  'not-reachable': 'badgeAmber',
  'not-available': 'badgeAmber',
  'no-response': 'badgeRed',
  // quotations
  'draft': 'badgeGray',
  'sent': 'badgeBlue',
  'accepted': 'badgeGreen',
  'rejected': 'badgeRed',
  'expired': 'badgeAmber',
  // invoices ('cancelled' is shared with project status above)
  'partially-paid': 'badgeAmber',
  'proforma': 'badgeCyan',
  'tax-invoice': 'badgePurple',
  'credit-note': 'badgeAmber',
  // staff roles
  'admin': 'badgePurple',
  'sales-manager': 'badgeCyan',
  'telecaller': 'badgeBlue',
  'project-manager': 'badgeAmber',
  'finance': 'badgeGreen',
  'developer': 'badgeCyan',
  'designer': 'badgePurple',
  'qa': 'badgeAmber',
  'devops': 'badgeBlue',
  // task status — dev pipeline ('in-progress' shared with project/bug status)
  'design': 'badgeCyan',
  'frontend': 'badgeBlue',
  'backend': 'badgePurple',
  'api': 'badgeAmber',
  'internal-testing': 'badgeGray',
  'uat': 'badgeRed',
  'deployment': 'badgeGreen',
  // task priority
  'low': 'badgeGray',
  'medium': 'badgeBlue',
  'high': 'badgeAmber',
  'urgent': 'badgeRed',
  // campaigns ('active' shared with client status above)
  'paused': 'badgeAmber',
  'ended': 'badgeGray',
  // bug severity ('low'/'medium'/'high' shared with task priority above)
  'critical': 'badgeRed',
  // bug status ('in-progress' shared with project status above)
  'open': 'badgeRed',
  'fixed': 'badgeCyan',
  'qa-verified': 'badgePurple',
  'client-approved': 'badgeGreen',
  'reopened': 'badgeAmber',
  // meeting modes
  'video-call': 'badgeCyan',
  'phone-call': 'badgeBlue',
  'in-person': 'badgePurple',
  'other': 'badgeGray',
  // requirement status ('draft'/'sent' shared with quotations above)
  'approved': 'badgeGreen',
  'changes-requested': 'badgeAmber',
  // deliverable status ('pending'/'approved'/'changes-requested' shared above)
  'submitted': 'badgeBlue',
  // ticket status ('open'/'in-progress' shared with bug/project status above)
  'resolved': 'badgeGreen',
};

export function StatusBadge({ status }: { status: string }) {
  const cls = styles[BADGE_CLASS[status] ?? 'badgeGray'];
  return <span className={cls}>{labelize(status)}</span>;
}

// ─── Line item editor (quotations / invoices) ─────────────────────────────────

const EMPTY_LINE_ITEM: LineItem = { description: '', qty: 1, unitPrice: 0, amount: 0 };

export function LineItemEditor({
  items, onChange,
}: {
  items: LineItem[];
  onChange: (items: LineItem[]) => void;
}) {
  const update = (idx: number, patch: Partial<LineItem>) => {
    const next = items.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    next[idx].amount = lineItemAmount(next[idx].qty, next[idx].unitPrice);
    onChange(next);
  };

  return (
    <table className={styles.lineItemsTable}>
      <thead>
        <tr>
          <th>Description</th>
          <th style={{ width: 70 }}>Qty</th>
          <th style={{ width: 130 }}>Unit Price (₹)</th>
          <th style={{ width: 130 }}>Amount (₹)</th>
          <th style={{ width: 36 }} />
        </tr>
      </thead>
      <tbody>
        {items.map((item, idx) => (
          <tr key={idx}>
            <td>
              <input className={styles.input} value={item.description}
                onChange={(e) => update(idx, { description: e.target.value })} />
            </td>
            <td>
              <input className={styles.input} type="number" min={0} value={item.qty}
                onChange={(e) => update(idx, { qty: Number(e.target.value) })} />
            </td>
            <td>
              <input className={styles.input} type="number" min={0} value={item.unitPrice}
                onChange={(e) => update(idx, { unitPrice: Number(e.target.value) })} />
            </td>
            <td className={styles.cellMono}>{item.amount.toLocaleString('en-IN')}</td>
            <td>
              <button type="button" className={styles.btnIconDanger} title="Remove line"
                onClick={() => onChange(items.filter((_, i) => i !== idx))}>
                <Trash2 size={14} />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <td colSpan={5}>
            <button type="button" className={styles.btnGhost} style={{ padding: '6px 12px' }}
              onClick={() => onChange([...items, { ...EMPTY_LINE_ITEM }])}>
              <Plus size={13} /> Add Line
            </button>
          </td>
        </tr>
      </tfoot>
    </table>
  );
}
