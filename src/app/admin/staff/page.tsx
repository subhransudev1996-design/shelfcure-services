'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Trash2, KeyRound, UserCog, Users, UserCheck, PhoneCall, Download } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import {
  type Staff, type StaffRole, STAFF_ROLES,
  formatDate, formatINRCompact, labelize, computeSalesPerformance,
} from '@/lib/admin/types';
import { toCsv, downloadCsv } from '@/lib/admin/csv';
import { Modal, StatusBadge } from '../components';
import styles from '../admin.module.css';

const ASSIGNABLE_ROLES = STAFF_ROLES.filter((r) => r !== 'admin');

export default function StaffPage() {
  const { data, staff, ready, addStaff, deleteStaff, resetStaffPassword, setStaffActive, setStaffRole } = useAdmin();

  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState<{ name: string; email: string; phone: string; password: string; role: StaffRole }>({
    name: '', email: '', phone: '', password: '', role: 'telecaller',
  });
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const [pwStaff, setPwStaff] = useState<Staff | null>(null);
  const [pwValue, setPwValue] = useState('');
  const [pwError, setPwError] = useState('');

  const [notice, setNotice] = useState('');

  const stats = useMemo(() => {
    const map = computeSalesPerformance(staff, data.leads);
    const unassigned = data.leads.filter((l) => !l.assignedTo).length;
    return { map, unassigned };
  }, [data.leads, staff]);

  const members = useMemo(
    () => [...staff].sort((a, b) => (a.role === 'admin' ? -1 : 1) - (b.role === 'admin' ? -1 : 1)),
    [staff],
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFormError('');
    const error = await addStaff(form);
    setBusy(false);
    if (error) { setFormError(error); return; }
    setAddOpen(false);
    setNotice(`Staff account created for ${form.name}. They can now sign in with ${form.email}.`);
    setForm({ name: '', email: '', phone: '', password: '', role: 'telecaller' });
  };

  const handleDelete = async (member: Staff) => {
    const assigned = stats.map.get(member.id)?.assigned ?? 0;
    const msg = assigned > 0
      ? `Delete "${member.name}"? Their login will be removed and ${assigned} assigned lead(s) will become unassigned.`
      : `Delete "${member.name}"? Their login will be removed.`;
    if (!window.confirm(msg)) return;
    const error = await deleteStaff(member.id);
    setNotice(error ? `Could not delete: ${error}` : `${member.name} removed.`);
  };

  const handleExport = () => {
    const rows = members.map((m) => {
      const s = stats.map.get(m.id) ?? { assigned: 0, open: 0, won: 0, overdue: 0, pipeline: 0 };
      return [m.name, m.email, labelize(m.role), m.active ? 'Active' : 'Disabled', s.assigned, s.open, s.won, s.overdue, s.pipeline];
    });
    downloadCsv('shelfcure-staff.csv', toCsv(
      ['Name', 'Email', 'Role', 'Status', 'Assigned', 'Open', 'Won', 'Overdue', 'Pipeline'], rows,
    ));
  };

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pwStaff) return;
    setBusy(true);
    setPwError('');
    const error = await resetStaffPassword(pwStaff.id, pwValue);
    setBusy(false);
    if (error) { setPwError(error); return; }
    setNotice(`Password updated for ${pwStaff.name}.`);
    setPwStaff(null);
    setPwValue('');
  };

  if (!ready) return null;

  return (
    <>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>Staff</h1>
          <p className={styles.pageSub}>
            Create logins for your team and assign a role. Each role sees only the sections
            of this panel it needs — Telecallers also sign into the mobile app for their own leads.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className={styles.btnGhost} onClick={handleExport}>
            <Download size={15} /> Export CSV
          </button>
          <button type="button" className={styles.btnPrimary} onClick={() => { setFormError(''); setAddOpen(true); }}>
            <Plus size={15} /> Add Staff
          </button>
        </div>
      </div>

      {notice && (
        <div className={styles.loginHint} style={{ marginTop: 0, marginBottom: 16 }}>{notice}</div>
      )}

      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}><Users size={13} /> Team Members</div>
          <div className={styles.kpiValue}>{staff.length}</div>
          <div className={styles.kpiHint}>{staff.filter((s) => s.active).length} active</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}><UserCheck size={13} /> Assigned Leads</div>
          <div className={`${styles.kpiValue} ${styles.kpiCyan}`}>
            {data.leads.length - stats.unassigned}
          </div>
          <div className={styles.kpiHint}>of {data.leads.length} total</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}><UserCog size={13} /> Unassigned Leads</div>
          <div className={styles.kpiValue} style={{ color: stats.unassigned > 0 ? 'var(--warning)' : undefined }}>
            {stats.unassigned}
          </div>
          <div className={styles.kpiHint}>
            <Link href="/admin/leads" className={styles.rowLink} style={{ color: 'var(--accent-soft)' }}>
              Assign from the leads page →
            </Link>
          </div>
        </div>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Member</th>
              <th>Role</th>
              <th>Assigned</th>
              <th>Open</th>
              <th>Won</th>
              <th>Overdue</th>
              <th>Pipeline</th>
              <th>Status</th>
              <th>Since</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {members.length === 0 && (
              <tr><td colSpan={10}><div className={styles.emptyState}>No staff yet — add your first team member.</div></td></tr>
            )}
            {members.map((member) => {
              const s = stats.map.get(member.id) ?? { assigned: 0, open: 0, won: 0, overdue: 0, pipeline: 0 };
              const isAdmin = member.role === 'admin';
              return (
                <tr key={member.id}>
                  <td>
                    <span className={styles.cellMain}>{member.name}</span>
                    <span className={styles.cellSub}>{member.email}{member.phone ? ` · ${member.phone}` : ''}</span>
                  </td>
                  <td>
                    {isAdmin ? (
                      <StatusBadge status={member.role} />
                    ) : (
                      <select
                        className={styles.select}
                        style={{ width: 'auto', padding: '4px 8px', fontSize: '0.8rem' }}
                        value={member.role}
                        onChange={(e) => setStaffRole(member.id, e.target.value as StaffRole)}
                      >
                        {ASSIGNABLE_ROLES.map((r) => <option key={r} value={r}>{labelize(r)}</option>)}
                      </select>
                    )}
                  </td>
                  <td className={styles.cellMono}>{s.assigned}</td>
                  <td className={styles.cellMono}>{s.open}</td>
                  <td className={styles.cellMono} style={{ color: s.won > 0 ? "var(--success)" : undefined }}>{s.won}</td>
                  <td className={styles.cellMono} style={{ color: s.overdue > 0 ? 'var(--danger)' : undefined }}>{s.overdue}</td>
                  <td className={styles.cellMono}>{formatINRCompact(s.pipeline)}</td>
                  <td>
                    {isAdmin ? (
                      <span className={styles.badgeGreen}>Active</span>
                    ) : (
                      <button
                        type="button"
                        className={member.active ? styles.badgeGreen : styles.badgeGray}
                        style={{ cursor: 'pointer', background: 'transparent' }}
                        title={member.active ? 'Click to disable login' : 'Click to enable login'}
                        onClick={() => setStaffActive(member.id, !member.active)}
                      >
                        {member.active ? 'Active' : 'Disabled'}
                      </button>
                    )}
                  </td>
                  <td className={styles.cellMono}>{formatDate(member.createdAt)}</td>
                  <td>
                    <div className={styles.actionsCell}>
                      <button type="button" className={styles.btnIcon} title="Reset password"
                        onClick={() => { setPwStaff(member); setPwValue(''); setPwError(''); }}>
                        <KeyRound size={15} />
                      </button>
                      {!isAdmin && (
                        <button type="button" className={styles.btnIconDanger} title="Delete staff" onClick={() => handleDelete(member)}>
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className={styles.loginHint} style={{ marginTop: 18 }}>
        <PhoneCall size={12} style={{ marginRight: 6, verticalAlign: -2 }} />
        Telecallers can also sign in on the <strong>Cognera Leads</strong> Android app with the
        same email and password — they only see leads assigned to them there, enforced by the
        database, not just the app.
      </div>

      {addOpen && (
        <Modal title="Add Staff Member" onClose={() => setAddOpen(false)}>
          <form onSubmit={handleAdd}>
            {formError && <div className={styles.loginError}>{formError}</div>}
            <div className={styles.formGrid}>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Full Name *</label>
                <input className={styles.input} required value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Phone</label>
                <input className={styles.input} value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Login Email *</label>
                <input className={styles.input} type="email" required value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Password * (min 6 chars)</label>
                <input className={styles.input} type="text" required minLength={6} value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Role</label>
                <select className={styles.select} value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value as StaffRole })}>
                  {ASSIGNABLE_ROLES.map((r) => <option key={r} value={r}>{labelize(r)}</option>)}
                </select>
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button type="button" className={styles.btnGhost} onClick={() => setAddOpen(false)}>Cancel</button>
              <button type="submit" className={styles.btnPrimary} disabled={busy}>
                {busy ? 'Creating…' : 'Create Login'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {pwStaff && (
        <Modal title={`Reset Password — ${pwStaff.name}`} onClose={() => setPwStaff(null)}>
          <form onSubmit={handlePassword}>
            {pwError && <div className={styles.loginError}>{pwError}</div>}
            <div className={styles.formField}>
              <label className={styles.formLabel}>New Password (min 6 chars)</label>
              <input className={styles.input} type="text" required minLength={6} value={pwValue}
                onChange={(e) => setPwValue(e.target.value)} autoFocus />
            </div>
            <div className={styles.modalFooter}>
              <button type="button" className={styles.btnGhost} onClick={() => setPwStaff(null)}>Cancel</button>
              <button type="submit" className={styles.btnPrimary} disabled={busy}>
                {busy ? 'Saving…' : 'Set Password'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
