'use client';

import React from 'react';
import { X } from 'lucide-react';
import { labelize } from '@/lib/admin/types';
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
};

export function StatusBadge({ status }: { status: string }) {
  const cls = styles[BADGE_CLASS[status] ?? 'badgeGray'];
  return <span className={cls}>{labelize(status)}</span>;
}
