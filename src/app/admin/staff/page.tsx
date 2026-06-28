'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Trash2, KeyRound, UserCog, Users, UserCheck, PhoneCall } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import { type Staff, followUpDueState, formatDate, formatINRCompact } from '@/lib/admin/types';
import { Modal } from '../components';
import styles from '../admin.module.css';

export default function StaffPage() {
  const { data, staff, ready, addStaff, deleteStaff, resetStaffPassword, setStaffActive } = useAdmin();

  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const [pwStaff, setPwStaff] = useState<Staff | null>(null);
  const [pwValue, setPwValue] = useState('');
  const [pwError, setPwError] = useState('');

  const [notice, setNotice] = useState('');

  const stats = useMemo(() => {
    const map = new Map<string, { assigned: number; open: number; won: number; overdue: number; pipeline: number }>();
    for (const m of staff) map.set(m.id, { assigned: 0, open: 0, won: 0, overdue: 0, pipeline: 0 });
    let unassigned = 0;
    for (const lead of data.leads) {
      const key = lead.assignedTo ?? '';
      if (!key) { unassigned++; continue; }
      const s = map.get(key);
      if (!s) continue;
      s.assigned++;
      if (lead.status === 'won') s.won++;
      const isOpen = lead.status !== 'won' && lead.status !== 'lost';
      if (isOpen) {
        s.open++;
        s.pipeline += lead.estimatedValue;
        if (followUpDueState(lead.nextFollowUpDate) === 'overdue') s.overdue++;
      }
    }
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
    setNotice(`Staff account created for ${form.name}. They can now sign in on the mobile app with ${form.email}.`);
    setForm({ name: '', email: '', phone: '', password: '' });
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
            Create logins for your team, assign leads, and track everyone&apos;s progress.
            Staff sign in on the mobile app and see only their own leads.
          </p>
        </div>
        <button type="button" className={styles.btnPrimary} onClick={() => { setFormError(''); setAddOpen(true); }}>
          <Plus size={15} /> Add Staff
        </button>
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
          <div className={styles.kpiValue} style={{ color: stats.unassigned > 0 ? '#FCD34D' : undefined }}>
            {stats.unassigned}
          </div>
          <div className={styles.kpiHint}>
            <Link href="/admin/leads" className={styles.rowLink} style={{ color: 'var(--color-cyan)' }}>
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
                    <span className={isAdmin ? styles.badgePurple : styles.badgeCyan}>
                      {isAdmin ? 'Admin' : 'Staff'}
                    </span>
                  </td>
                  <td className={styles.cellMono}>{s.assigned}</td>
                  <td className={styles.cellMono}>{s.open}</td>
                  <td className={styles.cellMono} style={{ color: s.won > 0 ? 'var(--color-neon-green)' : undefined }}>{s.won}</td>
                  <td className={styles.cellMono} style={{ color: s.overdue > 0 ? '#FF8FA3' : undefined }}>{s.overdue}</td>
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
        Staff members sign in on the <strong>ShelfCure Leads</strong> Android app with the email and
        password you set here. They can only see and work leads assigned to them — assignment is
        enforced by the database, not just the app.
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
