'use client';

import React, { useRef, useState } from 'react';
import { Download, Upload, RotateCcw, Database } from 'lucide-react';
import { useAdmin } from '@/lib/admin/store';
import type { AdminData } from '@/lib/admin/types';
import styles from '../admin.module.css';

export default function SettingsPage() {
  const { data, ready, replaceAll, resetToSeed } = useAdmin();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shelfcure-admin-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage('Backup downloaded.');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as AdminData;
      const keys: (keyof AdminData)[] = ['leads', 'clients', 'projects', 'payments', 'investments'];
      if (!keys.every((k) => Array.isArray(parsed[k]))) {
        throw new Error('Missing expected collections');
      }
      if (!window.confirm('Importing will replace all current admin data. Continue?')) return;
      replaceAll(parsed);
      setMessage('Data imported successfully.');
    } catch {
      setMessage('Import failed — the file is not a valid ShelfCure admin backup.');
    }
  };

  const handleReset = () => {
    if (window.confirm('Reset all admin data to the demo seed? Your current data will be lost.')) {
      resetToSeed();
      setMessage('Data reset to demo seed.');
    }
  };

  if (!ready) return null;

  const counts = [
    ['Leads', data.leads.length],
    ['Clients', data.clients.length],
    ['Projects', data.projects.length],
    ['Payments', data.payments.length],
    ['Investments', data.investments.length],
  ] as const;

  return (
    <>
      <div className={styles.topbar}>
        <div>
          <h1 className={styles.pageTitle}>Settings</h1>
          <p className={styles.pageSub}>Backup, restore and reset your admin data.</p>
        </div>
      </div>

      {message && (
        <div className={styles.loginHint} style={{ marginTop: 0, marginBottom: 18 }}>{message}</div>
      )}

      <div className={styles.grid2}>
        <div className={styles.card}>
          <div className={styles.cardTitle}><span><Database size={15} style={{ marginRight: 7, verticalAlign: -2 }} />Data Storage</span></div>
          <p style={{ fontSize: '0.85rem', lineHeight: 1.7, color: 'var(--color-silver)', marginBottom: 16 }}>
            Admin data is stored in <code style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-cyan)' }}>Supabase</code> (Postgres),
            protected by Row Level Security — only signed-in admin users can read or write it.
            You can still export a JSON backup any time, or import one to replace the current data.
          </p>
          {counts.map(([label, count]) => (
            <div className={styles.statRow} key={label}>
              <span>{label}</span>
              <span className={styles.cellMono} style={{ color: '#fff' }}>{count}</span>
            </div>
          ))}
        </div>

        <div className={styles.card}>
          <div className={styles.cardTitle}>Actions</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <button type="button" className={styles.btnPrimary} style={{ justifyContent: 'center' }} onClick={handleExport}>
              <Download size={15} /> Export Backup (JSON)
            </button>
            <button type="button" className={styles.btnGhost} style={{ justifyContent: 'center' }}
              onClick={() => fileInputRef.current?.click()}>
              <Upload size={15} /> Import Backup
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              style={{ display: 'none' }}
              onChange={handleImport}
            />
            <button type="button" className={styles.btnDanger} style={{ justifyContent: 'center' }} onClick={handleReset}>
              <RotateCcw size={15} /> Reset to Demo Data
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
