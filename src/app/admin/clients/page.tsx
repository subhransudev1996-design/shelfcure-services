'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Search, Pencil, Trash2, Eye } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import {
  type Client, type ClientStatus, CLIENT_STATUSES,
  labelize, formatINRCompact, formatDate,
} from '@/lib/admin/types';
import { Modal, StatusBadge } from '../components';
import styles from '../admin.module.css';

type ClientForm = Omit<Client, 'id' | 'createdAt'>;

const EMPTY_FORM: ClientForm = {
  name: '', company: '', email: '', phone: '', city: '',
  status: 'active', notes: '',
};

export default function ClientsPage() {
  const { data, ready, addClient, updateClient, deleteClient } = useAdmin();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ClientForm>(EMPTY_FORM);

  const clients = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return data.clients;
    return data.clients.filter((c) =>
      [c.name, c.company, c.email, c.city].join(' ').toLowerCase().includes(q));
  }, [data.clients, search]);

  const clientStats = useMemo(() => {
    const map = new Map<string, { projects: number; billed: number; received: number }>();
    for (const c of data.clients) map.set(c.id, { projects: 0, billed: 0, received: 0 });
    for (const p of data.projects) {
      const s = map.get(p.clientId);
      if (s) { s.projects += 1; s.billed += p.budget; }
    }
    for (const pay of data.payments) {
      const s = map.get(pay.clientId);
      if (s && pay.status === 'paid') s.received += pay.amount;
    }
    return map;
  }, [data]);

  const openAdd = () => { setEditingId(null); setForm(EMPTY_FORM); setModalOpen(true); };
  const openEdit = (client: Client) => {
    setEditingId(client.id);
    setForm({
      name: client.name, company: client.company, email: client.email,
      phone: client.phone, city: client.city, status: client.status,
      leadId: client.leadId, notes: client.notes,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) updateClient(editingId, form);
    else addClient(form);
    setModalOpen(false);
  };

  const handleDelete = (client: Client) => {
    const projCount = clientStats.get(client.id)?.projects ?? 0;
    const warning = projCount > 0
      ? `Delete client "${client.company}"? ${projCount} project(s) will keep their records but lose the client link.`
      : `Delete client "${client.company}"?`;
    if (window.confirm(warning)) deleteClient(client.id);
  };

  if (!ready) return null;

  return (
    <>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>Clients</h1>
          <p className={styles.pageSub}>{clients.length} client{clients.length === 1 ? '' : 's'} on record.</p>
        </div>
        <button type="button" className={styles.btnPrimary} onClick={openAdd}>
          <Plus size={15} /> Add Client
        </button>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.searchBox}>
          <Search size={15} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, company, city…"
          />
        </div>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Client</th>
              <th>Contact</th>
              <th>City</th>
              <th>Projects</th>
              <th>Contract Value</th>
              <th>Received</th>
              <th>Status</th>
              <th>Since</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {clients.length === 0 && (
              <tr><td colSpan={9}><div className={styles.emptyState}>No clients found.</div></td></tr>
            )}
            {clients.map((client) => {
              const s = clientStats.get(client.id) ?? { projects: 0, billed: 0, received: 0 };
              return (
                <tr key={client.id}>
                  <td>
                    <Link href={`/admin/clients/${client.id}`} className={styles.rowLink}>
                      <span className={styles.cellMain}>{client.company}</span>
                      <span className={styles.cellSub}>{client.name}</span>
                    </Link>
                  </td>
                  <td>
                    {client.email}
                    <span className={styles.cellSub}>{client.phone}</span>
                  </td>
                  <td>{client.city || '—'}</td>
                  <td>
                    <Link href="/admin/projects" className={styles.rowLink}>
                      <span className={styles.cellMono}>{s.projects}</span>
                    </Link>
                  </td>
                  <td className={styles.cellMono}>{formatINRCompact(s.billed)}</td>
                  <td className={styles.cellMono} style={{ color: 'var(--color-neon-green)' }}>
                    {formatINRCompact(s.received)}
                  </td>
                  <td><StatusBadge status={client.status} /></td>
                  <td className={styles.cellMono}>{formatDate(client.createdAt)}</td>
                  <td>
                    <div className={styles.actionsCell}>
                      <Link href={`/admin/clients/${client.id}`} className={styles.btnIcon} title="View client">
                        <Eye size={15} />
                      </Link>
                      <button type="button" className={styles.btnIcon} title="Edit" onClick={() => openEdit(client)}>
                        <Pencil size={15} />
                      </button>
                      <button type="button" className={styles.btnIconDanger} title="Delete" onClick={() => handleDelete(client)}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <Modal title={editingId ? 'Edit Client' : 'Add Client'} onClose={() => setModalOpen(false)}>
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
              <button type="button" className={styles.btnGhost} onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className={styles.btnPrimary}>{editingId ? 'Save Changes' : 'Add Client'}</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
