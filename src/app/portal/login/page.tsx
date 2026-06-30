'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Activity, Lock, Mail } from 'lucide-react';
import { portalLogin, portalLogout, fetchMyClientProfile } from '@/lib/portal/store';
import styles from '../../admin/admin.module.css';

export default function PortalLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const ok = await portalLogin(email, password);
    if (!ok) {
      setBusy(false);
      setError('Invalid email or password.');
      return;
    }
    // This login is for clients only — staff use /admin.
    const profile = await fetchMyClientProfile();
    if (!profile || !profile.active) {
      await portalLogout();
      setBusy(false);
      setError('This portal is for clients only, or your access has been disabled. Contact ShelfCure if you believe this is a mistake.');
      return;
    }
    router.replace('/portal');
  };

  return (
    <div className={styles.loginWrap}>
      <div className={styles.loginCard} style={{ backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}>
        <span className={styles.logoMark}><Activity size={18} /></span>
        <h1 className={styles.loginTitle}>ShelfCure Client Portal</h1>
        <p className={styles.loginSub}>Track your projects, approve deliverables &amp; raise support tickets.</p>

        {error && <div className={styles.loginError}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className={styles.formField} style={{ marginBottom: 14 }}>
            <label className={styles.formLabel} htmlFor="portal-email">
              <Mail size={11} style={{ marginRight: 5, verticalAlign: -1 }} />
              Email
            </label>
            <input
              id="portal-email"
              type="email"
              className={styles.input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className={styles.formField} style={{ marginBottom: 22 }}>
            <label className={styles.formLabel} htmlFor="portal-password">
              <Lock size={11} style={{ marginRight: 5, verticalAlign: -1 }} />
              Password
            </label>
            <input
              id="portal-password"
              type="password"
              className={styles.input}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••"
              autoComplete="current-password"
              required
            />
          </div>

          <button type="submit" className={styles.btnPrimary} disabled={busy} style={{ width: '100%', justifyContent: 'center', opacity: busy ? 0.6 : 1 }}>
            {busy ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div className={styles.loginHint}>
          Don&apos;t have a login yet? Ask your ShelfCure project contact to invite you to the portal.
        </div>
      </div>
    </div>
  );
}
