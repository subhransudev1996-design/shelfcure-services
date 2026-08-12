'use client';

import React, { use, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, Pencil, Trash2, Mail, Phone, MapPin, ArrowUpRight, FolderKanban, KeyRound, UserPlus, ShieldOff,
} from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import {
  type Client, type ClientStatus, CLIENT_STATUSES,
  labelize, formatINR, formatINRCompact, formatDate,
} from '@/lib/admin/types';
import { Modal, StatusBadge } from '../../components';
import styles from '../../admin.module.css';

type ClientForm = Omit<Client, 'id' | 'createdAt'>;

export default function ClientViewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const {
    data, ready, updateClient, deleteClient,
    clientUsers, inviteClientUser, resetClientUserPassword, revokeClientUser,
  } = useAdmin();
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState<ClientForm | null>(null);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteForm, setInviteForm] = useState({ email: '', password: '' });
  const [inviteError, setInviteError] = useState('');
  const [pwOpen, setPwOpen] = useState(false);
  const [pwValue, setPwValue] = useState('');
  const [pwError, setPwError] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  const client = data.clients.find((c) => c.id === id);
  const portalLogin = clientUsers.find((cu) => cu.clientId === id);

  const projects = useMemo(
    () => data.projects.filter((p) => p.clientId === id),
    [data.projects, id],
  );
  const payments = useMemo(
    () => data.payments.filter((p) => p.clientId === id).sort((a, b) => b.date.localeCompare(a.date)),
    [data.payments, id],
  );

  const finance = useMemo(() => {
    const contracted = projects.reduce((s, p) => s + p.budget, 0);
    const received = payments.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
    const outstanding = payments.filter((p) => p.status !== 'paid').reduce((s, p) => s + p.amount, 0);
    return { contracted, received, outstanding };
  }, [projects, payments]);

  const projectFinance = useMemo(() => {
    const map = new Map<string, { received: number; invested: number }>();
    for (const p of projects) {
      map.set(p.id, {
        received: data.payments.filter((x) => x.projectId === p.id && x.status === 'paid').reduce((s, x) => s + x.amount, 0),
        invested: data.investments.filter((x) => x.projectId === p.id).reduce((s, x) => s + x.amount, 0),
      });
    }
    return map;
  }, [projects, data.payments, data.investments]);

  if (!ready) return null;

  if (!client) {
    return (
      <>
        <Link href="/admin/clients" className={styles.backLink}><ArrowLeft size={14} /> Back to clients</Link>
        <div className={styles.card}><div className={styles.emptyState}>Client not found.</div></div>
      </>
    );
  }

  const originLead = client.leadId ? data.leads.find((l) => l.id === client.leadId) : undefined;

  const openEdit = () => {
    setForm({
      name: client.name, company: client.company, email: client.email,
      phone: client.phone, city: client.city, status: client.status,
      leadId: client.leadId, notes: client.notes,
    });
    setEditOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form) updateClient(client.id, form);
    setEditOpen(false);
  };

  const handleDelete = () => {
    const warning = projects.length > 0
      ? `Delete client "${client.company}"? ${projects.length} project(s) will keep their records but lose the client link.`
      : `Delete client "${client.company}"?`;
    if (window.confirm(warning)) {
      deleteClient(client.id);
      router.replace('/admin/clients');
    }
  };

  const openInvite = () => {
    setInviteForm({ email: client.email, password: '' });
    setInviteError('');
    setInviteOpen(true);
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setInviteError('');
    const error = await inviteClientUser({ clientId: client.id, ...inviteForm });
    setBusy(false);
    if (error) { setInviteError(error); return; }
    setInviteOpen(false);
    setNotice(`Portal login created. Share these credentials with ${client.name}: ${inviteForm.email}`);
  };

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!portalLogin) return;
    setBusy(true);
    setPwError('');
    const error = await resetClientUserPassword(portalLogin.id, pwValue);
    setBusy(false);
    if (error) { setPwError(error); return; }
    setPwOpen(false);
    setPwValue('');
    setNotice('Portal password updated.');
  };

  const handleRevoke = async () => {
    if (!portalLogin) return;
    if (!window.confirm(`Revoke ${client.name}'s portal access? They will no longer be able to sign in.`)) return;
    const error = await revokeClientUser(portalLogin.id);
    setNotice(error ? `Could not revoke: ${error}` : 'Portal access revoked.');
  };

  return (
    <>
      <Link href="/admin/clients" className={styles.backLink}><ArrowLeft size={14} /> Back to clients</Link>

      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>{client.company}</h1>
          <p className={styles.pageSub}>
            {client.name}{client.city ? ` · ${client.city}` : ''} · Client since {formatDate(client.createdAt)}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <StatusBadge status={client.status} />
          <button type="button" className={styles.btnGhost} onClick={openEdit}>
            <Pencil size={14} /> Edit
          </button>
          <button type="button" className={styles.btnDanger} onClick={handleDelete}>
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {notice && (
        <div className={styles.loginHint} style={{ marginTop: 0, marginBottom: 16 }}>{notice}</div>
      )}

      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}><FolderKanban size={13} /> Projects</div>
          <div className={styles.kpiValue}>{projects.length}</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Contract Value</div>
          <div className={styles.kpiValue}>{formatINRCompact(finance.contracted)}</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Received</div>
          <div className={`${styles.kpiValue} ${styles.kpiPositive}`}>{formatINRCompact(finance.received)}</div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiLabel}>Outstanding</div>
          <div className={styles.kpiValue} style={{ color: finance.outstanding ? 'var(--warning)' : undefined }}>
            {formatINRCompact(finance.outstanding)}
          </div>
        </div>
      </div>

      <div className={styles.grid2}>
        <div className={styles.card} style={{ alignSelf: 'start' }}>
          <div className={styles.cardTitle}>Contact Information</div>
          <div className={styles.statRow}>
            <span style={{ color: 'rgba(203,213,225,0.55)' }}><Mail size={12} style={{ marginRight: 6, verticalAlign: -1 }} />Email</span>
            <span style={{ color: "var(--text-primary)" }}>{client.email || '—'}</span>
          </div>
          <div className={styles.statRow}>
            <span style={{ color: 'rgba(203,213,225,0.55)' }}><Phone size={12} style={{ marginRight: 6, verticalAlign: -1 }} />Phone</span>
            <span style={{ color: "var(--text-primary)" }} className={styles.cellMono}>{client.phone || '—'}</span>
          </div>
          <div className={styles.statRow}>
            <span style={{ color: 'rgba(203,213,225,0.55)' }}><MapPin size={12} style={{ marginRight: 6, verticalAlign: -1 }} />City</span>
            <span style={{ color: "var(--text-primary)" }}>{client.city || '—'}</span>
          </div>
          {originLead && (
            <div className={styles.statRow}>
              <span style={{ color: 'rgba(203,213,225,0.55)' }}>Origin</span>
              <Link href={`/admin/leads/${originLead.id}`} className={styles.rowLink} style={{ color: 'var(--accent-soft)' }}>
                Converted from lead <ArrowUpRight size={11} style={{ verticalAlign: -1 }} />
              </Link>
            </div>
          )}
        </div>

        <div className={styles.card} style={{ alignSelf: 'start' }}>
          <div className={styles.cardTitle}>Notes</div>
          {client.notes
            ? <p style={{ fontSize: '0.88rem', lineHeight: 1.7, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>{client.notes}</p>
            : <div className={styles.emptyState}>No notes yet.</div>}
        </div>
      </div>

      <div className={`${styles.card} ${styles.sectionGap}`}>
        <div className={styles.cardTitle}>Portal Access</div>
        {!portalLogin ? (
          <>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
              This client doesn&apos;t have a /portal login yet.
            </p>
            <button type="button" className={styles.btnPrimary} onClick={openInvite}>
              <UserPlus size={14} /> Invite to Portal
            </button>
          </>
        ) : (
          <div className={styles.statRow}>
            <div style={{ minWidth: 0 }}>
              <span className={styles.cellMain}>{portalLogin.email}</span>
              <span className={styles.cellSub}>
                <span className={portalLogin.active ? styles.badgeGreen : styles.badgeGray}>
                  {portalLogin.active ? 'Active' : 'Disabled'}
                </span>
                {' '}· Since {formatDate(portalLogin.createdAt)}
              </span>
            </div>
            <div className={styles.actionsCell}>
              <button type="button" className={styles.btnIcon} title="Reset password"
                onClick={() => { setPwOpen(true); setPwValue(''); setPwError(''); }}>
                <KeyRound size={15} />
              </button>
              <button type="button" className={styles.btnIconDanger} title="Revoke portal access" onClick={handleRevoke}>
                <ShieldOff size={15} />
              </button>
            </div>
          </div>
        )}
      </div>

      <div className={`${styles.card} ${styles.sectionGap}`} style={{ padding: 0 }}>
        <div className={styles.cardTitle} style={{ padding: '20px 22px 0' }}>
          Projects
          <Link href="/admin/projects" className={styles.btnGhost} style={{ padding: '6px 12px' }}>
            All projects <ArrowUpRight size={13} />
          </Link>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Project</th><th>Status</th><th>Budget</th><th>Received</th><th>Profit</th>
                <th style={{ width: 140 }}>Progress</th><th>Timeline</th>
              </tr>
            </thead>
            <tbody>
              {projects.length === 0 && (
                <tr><td colSpan={7}><div className={styles.emptyState}>No projects for this client yet.</div></td></tr>
              )}
              {projects.map((p) => {
                const f = projectFinance.get(p.id) ?? { received: 0, invested: 0 };
                const profit = f.received - f.invested;
                return (
                  <tr key={p.id}>
                    <td>
                      <Link href={`/admin/projects/${p.id}`} className={styles.rowLink}>
                        <span className={styles.cellMain}>{p.name}</span>
                        <span className={styles.cellSub}>{p.service}</span>
                      </Link>
                    </td>
                    <td><StatusBadge status={p.status} /></td>
                    <td className={styles.cellMono}>{formatINRCompact(p.budget)}</td>
                    <td className={styles.cellMono}>{formatINRCompact(f.received)}</td>
                    <td className={styles.cellMono} style={{ color: profit >= 0 ? "var(--success)" : 'var(--danger)' }}>
                      {formatINRCompact(profit)}
                    </td>
                    <td>
                      <div className={styles.progressTrack}>
                        <div className={styles.progressFill} style={{ width: `${p.progress}%` }} />
                      </div>
                    </td>
                    <td className={styles.cellMono} style={{ fontSize: '0.75rem' }}>
                      {formatDate(p.startDate)}
                      <span className={styles.cellSub}>→ {formatDate(p.endDate)}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className={styles.card} style={{ padding: 0 }}>
        <div className={styles.cardTitle} style={{ padding: '20px 22px 0' }}>Payments</div>
        <div style={{ overflowX: 'auto' }}>
          <table className={styles.table}>
            <thead>
              <tr><th>Invoice</th><th>Project</th><th>Amount</th><th>Status</th><th>Date</th><th>Note</th></tr>
            </thead>
            <tbody>
              {payments.length === 0 && (
                <tr><td colSpan={6}><div className={styles.emptyState}>No payments recorded for this client yet.</div></td></tr>
              )}
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className={styles.cellMono}>{p.invoiceNo}</td>
                  <td>
                    <Link href={`/admin/projects/${p.projectId}`} className={styles.rowLink}>
                      {data.projects.find((x) => x.id === p.projectId)?.name ?? '—'}
                    </Link>
                  </td>
                  <td className={styles.cellMono}>{formatINR(p.amount)}</td>
                  <td><StatusBadge status={p.status} /></td>
                  <td className={styles.cellMono}>{formatDate(p.date)}</td>
                  <td>{p.note || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editOpen && form && (
        <Modal title="Edit Client" onClose={() => setEditOpen(false)}>
          <form onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Company *</label>
                <input className={styles.input} required value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Contact Name *</label>
                <input className={styles.input} required value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })} />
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
                <label className={styles.formLabel}>City</label>
                <input className={styles.input} value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })} />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Status</label>
                <select className={styles.select} value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as ClientStatus })}>
                  {CLIENT_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
                </select>
              </div>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Notes</label>
                <textarea className={styles.textarea} value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button type="button" className={styles.btnGhost} onClick={() => setEditOpen(false)}>Cancel</button>
              <button type="submit" className={styles.btnPrimary}>Save Changes</button>
            </div>
          </form>
        </Modal>
      )}

      {inviteOpen && (
        <Modal title="Invite to Portal" onClose={() => setInviteOpen(false)}>
          <form onSubmit={handleInvite}>
            {inviteError && <div className={styles.loginError}>{inviteError}</div>}
            <div className={styles.formGrid}>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Login Email *</label>
                <input className={styles.input} type="email" required value={inviteForm.email}
                  onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })} />
              </div>
              <div className={styles.formFieldFull}>
                <label className={styles.formLabel}>Password * (min 6 chars)</label>
                <input className={styles.input} type="text" required minLength={6} value={inviteForm.password}
                  onChange={(e) => setInviteForm({ ...inviteForm, password: e.target.value })} />
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button type="button" className={styles.btnGhost} onClick={() => setInviteOpen(false)}>Cancel</button>
              <button type="submit" className={styles.btnPrimary} disabled={busy}>
                {busy ? 'Creating…' : 'Create Login'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {pwOpen && (
        <Modal title="Reset Portal Password" onClose={() => setPwOpen(false)}>
          <form onSubmit={handlePassword}>
            {pwError && <div className={styles.loginError}>{pwError}</div>}
            <div className={styles.formField}>
              <label className={styles.formLabel}>New Password (min 6 chars)</label>
              <input className={styles.input} type="text" required minLength={6} value={pwValue}
                onChange={(e) => setPwValue(e.target.value)} autoFocus />
            </div>
            <div className={styles.modalFooter}>
              <button type="button" className={styles.btnGhost} onClick={() => setPwOpen(false)}>Cancel</button>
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
