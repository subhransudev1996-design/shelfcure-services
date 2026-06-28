'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, Users, Briefcase, FolderKanban, TrendingUp,
  Wallet, Settings, LogOut, Activity, AlertTriangle, UserCog,
  Menu, X,
} from 'lucide-react';
import { AdminProvider, logout, useAdmin, fetchMyProfile } from '@/lib/admin/store';
import { supabase } from '@/lib/supabase/client';
import styles from './admin.module.css';

const NAV = [
  { section: 'Overview', items: [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  ]},
  { section: 'Sales', items: [
    { href: '/admin/leads', label: 'Leads', icon: Users },
    { href: '/admin/clients', label: 'Clients', icon: Briefcase },
  ]},
  { section: 'Delivery', items: [
    { href: '/admin/projects', label: 'Projects', icon: FolderKanban },
  ]},
  { section: 'Finance', items: [
    { href: '/admin/revenue', label: 'Revenue', icon: TrendingUp },
    { href: '/admin/investments', label: 'Investments', icon: Wallet },
  ]},
  { section: 'Team', items: [
    { href: '/admin/staff', label: 'Staff', icon: UserCog },
  ]},
  { section: 'System', items: [
    { href: '/admin/settings', label: 'Settings', icon: Settings },
  ]},
];

function LoadErrorBanner() {
  const { loadError } = useAdmin();
  if (!loadError) return null;
  return (
    <div className={styles.loginError} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <AlertTriangle size={16} style={{ flexShrink: 0 }} />
      <span>
        Could not load data from Supabase: {loadError}.
        If this is a fresh project, run <code style={{ fontFamily: 'var(--font-mono)' }}>supabase/schema.sql</code> in
        the Supabase Dashboard → SQL Editor, then refresh.
      </span>
    </div>
  );
}

type AuthState = 'loading' | 'authed' | 'anon';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === '/admin/login';
  const [authState, setAuthState] = useState<AuthState>('loading');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    // onAuthStateChange fires INITIAL_SESSION immediately, then tracks
    // sign-in/sign-out — a single subscription covers the whole gate.
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthState(session ? 'authed' : 'anon');
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!isLoginPage && authState === 'anon') {
      router.replace('/admin/login');
    }
    // The web panel is admin-only: bounce signed-in staff back to login.
    if (!isLoginPage && authState === 'authed') {
      fetchMyProfile().then((profile) => {
        if (profile && profile.role !== 'admin') {
          logout().then(() => router.replace('/admin/login'));
        }
      });
    }
  }, [isLoginPage, authState, router]);

  if (isLoginPage) {
    return <AdminProvider>{children}</AdminProvider>;
  }

  if (authState !== 'authed') {
    return null;
  }

  const handleLogout = async () => {
    await logout();
    router.replace('/admin/login');
  };

  return (
    <AdminProvider>
      <div className={styles.shell}>
        <aside
          className={sidebarOpen ? styles.sidebar : `${styles.sidebar} ${styles.sidebarCollapsed}`}
        >
          <Link href="/admin" className={styles.sidebarLogo} style={{ textDecoration: 'none' }}>
            <span className={styles.logoMark}><Activity size={18} /></span>
            <span className={styles.logoText}>
              ShelfCure
              <span className={styles.logoSub}>Admin Panel</span>
            </span>
          </Link>

          {NAV.map((group) => (
            <React.Fragment key={group.section}>
              <div className={styles.navSection}>{group.section}</div>
              {group.items.map((item) => {
                const active = item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={active ? styles.navLinkActive : styles.navLink}
                  >
                    <Icon size={17} />
                    <span className={styles.navLabel}>{item.label}</span>
                  </Link>
                );
              })}
            </React.Fragment>
          ))}

          <div className={styles.sidebarFooter}>
            <button type="button" onClick={handleLogout} className={styles.navLink} style={{ width: '100%', background: 'transparent', border: '1px solid transparent', fontFamily: 'inherit' }}>
              <LogOut size={17} />
              <span className={styles.navLabel}>Log out</span>
            </button>
          </div>
        </aside>

        <main
          className={sidebarOpen ? styles.main : `${styles.main} ${styles.mainCollapsed}`}
        >
          <button
            type="button"
            onClick={() => setSidebarOpen((open) => !open)}
            className={styles.sidebarToggle}
            aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
          >
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>

          <LoadErrorBanner />
          {children}
        </main>
      </div>
    </AdminProvider>
  );
}
