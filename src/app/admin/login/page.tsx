'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Lock, Mail } from 'lucide-react';
import { login, logout, fetchMyProfile } from '@/lib/admin/store';
import styles from '../admin.module.css';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const ok = await login(email, password);
    if (!ok) {
      setBusy(false);
      setError('Invalid email or password.');
      return;
    }
    // The web panel is admin-only; staff use the mobile app.
    const profile = await fetchMyProfile();
    if (!profile) {
      await logout();
      setBusy(false);
      setError('Could not verify your admin profile. If you just updated the system, run the latest supabase/schema.sql in the Supabase SQL Editor first.');
      return;
    }
    if (profile.role !== 'admin') {
      await logout();
      setBusy(false);
      setError('This panel is for admins only. Staff members can sign in on the Cognera Leads mobile app.');
      return;
    }
    router.replace('/admin');
  };

  return (
    <div className={`adminShell ${styles.loginWrap}`}>
      <div className={styles.loginCard} style={{ backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}>
        <Image
          src="/brand/cognera-lockup-horizontal.png"
          alt="Cognera"
          width={158}
          height={36}
          priority
        />
        <h1 className={styles.loginTitle}>Cognera Admin</h1>
        <p className={styles.loginSub}>Sign in to manage leads, clients, projects &amp; finance.</p>

        {error && <div className={styles.loginError}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className={styles.formField} style={{ marginBottom: 14 }}>
            <label className={styles.formLabel} htmlFor="admin-email">
              <Mail size={11} style={{ marginRight: 5, verticalAlign: -1 }} />
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              className={styles.input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@cognera.in"
              autoComplete="username"
              required
            />
          </div>

          <div className={styles.formField} style={{ marginBottom: 22 }}>
            <label className={styles.formLabel} htmlFor="admin-password">
              <Lock size={11} style={{ marginRight: 5, verticalAlign: -1 }} />
              Password
            </label>
            <input
              id="admin-password"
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
          Accounts are managed in Supabase Auth. Contact your administrator if you
          need access or a password reset.
        </div>
      </div>
    </div>
  );
}
