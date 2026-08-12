'use client';

import React, { useState } from 'react';
import { CalendarClock } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import {
  type Lead, type LeadStatus, type LeadSource,
  type FollowUp, type FollowUpOutcome,
  LEAD_STATUSES, LEAD_SOURCES, SERVICE_LINES, FOLLOWUP_OUTCOMES,
  labelize, formatDate, uid,
} from '@/lib/admin/types';
import { Modal, StatusBadge } from '../components';
import styles from '../admin.module.css';

export type LeadForm = Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'followUps'>;

export const EMPTY_LEAD_FORM: LeadForm = {
  name: '', company: '', email: '', phone: '',
  source: 'website', status: 'new', estimatedValue: 0,
  serviceInterest: SERVICE_LINES[0], notes: '', nextFollowUpDate: '',
  assignedTo: '', campaignId: '',
  address: '', city: '', district: '', state: '', pincode: '',
  altPhone: '', whatsapp: '',
  facebookUrl: '', instagramUrl: '', linkedinUrl: '', youtubeUrl: '',
  googleMapsUrl: '', googleBusinessUrl: '', reviewCount: '', rating: '',
  sourceUrl: '', dateCollected: '', websiteStatus: '',
};

/** Extra form/detail sections rendered generically. */
export const LEAD_EXTRA_SECTIONS: {
  title: string;
  fields: { key: keyof LeadForm; label: string; full?: boolean; link?: boolean }[];
}[] = [
  {
    title: 'Location',
    fields: [
      { key: 'address', label: 'Full Address', full: true },
      { key: 'city', label: 'City' },
      { key: 'district', label: 'District' },
      { key: 'state', label: 'State' },
      { key: 'pincode', label: 'Pincode' },
    ],
  },
  {
    title: 'More Contact Channels',
    fields: [
      { key: 'altPhone', label: 'Alternate Mobile' },
      { key: 'whatsapp', label: 'WhatsApp Number' },
    ],
  },
  {
    title: 'Online Presence',
    fields: [
      { key: 'facebookUrl', label: 'Facebook URL', link: true },
      { key: 'instagramUrl', label: 'Instagram URL', link: true },
      { key: 'linkedinUrl', label: 'LinkedIn URL', link: true },
      { key: 'youtubeUrl', label: 'YouTube URL', link: true },
      { key: 'googleMapsUrl', label: 'Google Maps URL', link: true },
      { key: 'googleBusinessUrl', label: 'Google Business Profile URL', link: true },
    ],
  },
  {
    title: 'Listing Meta',
    fields: [
      { key: 'reviewCount', label: 'Google Review Count' },
      { key: 'rating', label: 'Google Rating' },
      { key: 'sourceUrl', label: 'Source URL', full: true, link: true },
      { key: 'dateCollected', label: 'Date Collected' },
      { key: 'websiteStatus', label: 'Website Status' },
    ],
  },
];

export function leadToForm(lead: Lead): LeadForm {
  return {
    name: lead.name, company: lead.company, email: lead.email, phone: lead.phone,
    source: lead.source, status: lead.status, estimatedValue: lead.estimatedValue,
    serviceInterest: lead.serviceInterest, notes: lead.notes,
    nextFollowUpDate: lead.nextFollowUpDate ?? '',
    assignedTo: lead.assignedTo ?? '',
    campaignId: lead.campaignId ?? '',
    address: lead.address ?? '', city: lead.city ?? '', district: lead.district ?? '',
    state: lead.state ?? '', pincode: lead.pincode ?? '',
    altPhone: lead.altPhone ?? '', whatsapp: lead.whatsapp ?? '',
    facebookUrl: lead.facebookUrl ?? '', instagramUrl: lead.instagramUrl ?? '',
    linkedinUrl: lead.linkedinUrl ?? '', youtubeUrl: lead.youtubeUrl ?? '',
    googleMapsUrl: lead.googleMapsUrl ?? '', googleBusinessUrl: lead.googleBusinessUrl ?? '',
    reviewCount: lead.reviewCount ?? '', rating: lead.rating ?? '',
    sourceUrl: lead.sourceUrl ?? '', dateCollected: lead.dateCollected ?? '',
    websiteStatus: lead.websiteStatus ?? '',
  };
}

// ─── Add / edit lead modal ───────────────────────────────────────────────────

export function LeadFormModal({ lead, onClose }: { lead: Lead | null; onClose: () => void }) {
  const { addLead, updateLead, staff, data } = useAdmin();
  const [form, setForm] = useState<LeadForm>(lead ? leadToForm(lead) : EMPTY_LEAD_FORM);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (lead) updateLead(lead.id, form);
    else addLead({ ...form, followUps: [] });
    onClose();
  };

  return (
    <Modal title={lead ? 'Edit Lead' : 'Add Lead'} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className={styles.formGrid}>
          <div className={styles.formField}>
            <label className={styles.formLabel}>Contact Name</label>
            <input className={styles.input} value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>Company / Clinic *</label>
            <input className={styles.input} required value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })} />
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>Email</label>
            <input className={styles.input} type="email" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>Phone</label>
            <input className={styles.input} value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>Service Interest</label>
            <select className={styles.select} value={form.serviceInterest}
              onChange={(e) => setForm({ ...form, serviceInterest: e.target.value })}>
              {SERVICE_LINES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>Source</label>
            <select className={styles.select} value={form.source}
              onChange={(e) => setForm({ ...form, source: e.target.value as LeadSource })}>
              {LEAD_SOURCES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
            </select>
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>Estimated Value (₹)</label>
            <input className={styles.input} type="number" min={0} value={form.estimatedValue}
              onChange={(e) => setForm({ ...form, estimatedValue: Number(e.target.value) })} />
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>Status</label>
            <select className={styles.select} value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as LeadStatus })}>
              {LEAD_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
            </select>
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>Next Follow-up Date</label>
            <input className={styles.input} type="date" value={form.nextFollowUpDate}
              onChange={(e) => setForm({ ...form, nextFollowUpDate: e.target.value })} />
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>Assigned To</label>
            <select className={styles.select} value={form.assignedTo ?? ''}
              onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}>
              <option value="">Auto-assign</option>
              {staff.filter((s) => s.active).map((s) => (
                <option key={s.id} value={s.id}>{s.name}{s.role === 'admin' ? ' (Admin)' : ''}</option>
              ))}
            </select>
            <span className={styles.cellSub}>Leave as Auto-assign to give it to the least-loaded telecaller.</span>
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>Campaign</label>
            <select className={styles.select} value={form.campaignId ?? ''}
              onChange={(e) => setForm({ ...form, campaignId: e.target.value })}>
              <option value="">No campaign</option>
              {data.campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className={styles.formFieldFull}>
            <label className={styles.formLabel}>Notes</label>
            <textarea className={styles.textarea} value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>

          {LEAD_EXTRA_SECTIONS.map((section) => (
            <React.Fragment key={section.title}>
              <div className={styles.formFieldFull} style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 14, marginTop: 4 }}>
                <span className={styles.formLabel} style={{ color: 'var(--accent-soft)' }}>{section.title}</span>
              </div>
              {section.fields.map((f) => (
                <div key={f.key} className={f.full ? styles.formFieldFull : styles.formField}>
                  <label className={styles.formLabel}>{f.label}</label>
                  <input className={styles.input} value={(form[f.key] as string) ?? ''}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
                </div>
              ))}
            </React.Fragment>
          ))}
        </div>
        <div className={styles.modalFooter}>
          <button type="button" className={styles.btnGhost} onClick={onClose}>Cancel</button>
          <button type="submit" className={styles.btnPrimary}>{lead ? 'Save Changes' : 'Add Lead'}</button>
        </div>
      </form>
    </Modal>
  );
}

// ─── Log follow-up modal ─────────────────────────────────────────────────────

export function FollowUpModal({ lead, onClose }: { lead: Lead; onClose: () => void }) {
  const { updateLead } = useAdmin();
  const today = new Date().toISOString().slice(0, 10);
  const [outcome, setOutcome] = useState<FollowUpOutcome>('connected');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(today);
  const [nextDate, setNextDate] = useState('');
  const [status, setStatus] = useState<LeadStatus>(lead.status);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const entry: FollowUp = { id: uid('fu'), date, outcome, note };
    updateLead(lead.id, {
      followUps: [entry, ...(lead.followUps ?? [])],
      nextFollowUpDate: nextDate,
      status,
    });
    onClose();
  };

  return (
    <Modal title={`Follow-up — ${lead.name || lead.company}`} onClose={onClose}>
      {(lead.followUps ?? []).length > 0 && (
        <div style={{ marginBottom: 20, maxHeight: 200, overflowY: 'auto', paddingRight: 4 }}>
          <div className={styles.formLabel} style={{ marginBottom: 8 }}>
            <CalendarClock size={11} style={{ marginRight: 5, verticalAlign: -1 }} />
            History ({lead.followUps.length})
          </div>
          {lead.followUps.map((f) => (
            <div className={styles.statRow} key={f.id} style={{ alignItems: 'flex-start', gap: 12 }}>
              <div style={{ minWidth: 0 }}>
                <span className={styles.cellMono} style={{ fontSize: '0.78rem', color: "var(--text-primary)" }}>{formatDate(f.date)}</span>
                {f.note && <span className={styles.cellSub}>{f.note}</span>}
              </div>
              <StatusBadge status={f.outcome} />
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className={styles.formGrid}>
          <div className={styles.formField}>
            <label className={styles.formLabel}>Outcome *</label>
            <select className={styles.select} value={outcome}
              onChange={(e) => setOutcome(e.target.value as FollowUpOutcome)}>
              {FOLLOWUP_OUTCOMES.map((o) => <option key={o} value={o}>{labelize(o)}</option>)}
            </select>
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>Attempt Date</label>
            <input className={styles.input} type="date" required value={date}
              onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>Next Follow-up Date</label>
            <input className={styles.input} type="date" value={nextDate}
              onChange={(e) => setNextDate(e.target.value)} />
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>Lead Status</label>
            <select className={styles.select} value={status}
              onChange={(e) => setStatus(e.target.value as LeadStatus)}>
              {LEAD_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
            </select>
          </div>
          <div className={styles.formFieldFull}>
            <label className={styles.formLabel}>Note</label>
            <textarea className={styles.textarea} value={note} placeholder="What happened on this call / email?"
              onChange={(e) => setNote(e.target.value)} />
          </div>
        </div>
        <div className={styles.modalFooter}>
          <button type="button" className={styles.btnGhost} onClick={onClose}>Cancel</button>
          <button type="submit" className={styles.btnPrimary}>Save Follow-up</button>
        </div>
      </form>
    </Modal>
  );
}
