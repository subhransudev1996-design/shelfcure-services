'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, FileCheck2, Receipt, LifeBuoy, LogOut, Activity,
  AlertTriangle, Menu, X, type LucideIcon,
} from 'lucide-react';
import { PortalProvider, portalLogout, usePortal } from '@/lib/portal/store';
import { supabase } from '@/lib/supabase/client';
import styles from '../admin/admin.module.css';

const NAV: { href: string; label: string; icon: LucideIcon }[] = [
  { href: '/portal', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/portal/deliverables', label: 'Deliverables', icon: FileCheck2 },
  { href: '/portal/invoices', label: 'Invoices', icon: Receipt },
  { href: '/portal/tickets', label: 'Support', icon: LifeBuoy },
];

function LoadErrorBanner() {
  const { loadError } = usePortal();
  if (!loadError) return null;
  return (
    <div className={styles.loginError} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <AlertTriangle size={16} style={{ flexShrink: 0 }} />
      <span>Could not load your data: {loadError}. Please refresh, or contact ShelfCure if this persists.</span>
    </div>
  );
}

type AuthState = 'loading' | 'authed' | 'anon';

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <PortalProvider>
      <PortalLayoutInner>{children}</PortalLayoutInner>
    </PortalProvider>
  );
}

function PortalLayoutInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === '/portal/login';
  const [authState, setAuthState] = useState<AuthState>('loading');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { profile, ready } = usePortal();

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthState(session ? 'authed' : 'anon');
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!isLoginPage && authState === 'anon') {
      router.replace('/portal/login');
    }
    // A staff session (or a disabled client) has no usable client_users
    // profile here — bounce back to the portal login, same shape as the
    // admin layout's gate.
    if (!isLoginPage && authState === 'authed' && ready && (!profile || !profile.active)) {
      portalLogout().then(() => router.replace('/portal/login'));
    }
  }, [isLoginPage, authState, ready, profile, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (authState !== 'authed' || !ready || !profile) {
    return null;
  }

  const handleLogout = async () => {
    await portalLogout();
    router.replace('/portal/login');
  };

  return (
    <div className={styles.shell}>
      <aside className={sidebarOpen ? styles.sidebar : `${styles.sidebar} ${styles.sidebarCollapsed}`}>
        <Link href="/portal" className={styles.sidebarLogo} style={{ textDecoration: 'none' }}>
          <span className={styles.logoMark}><Activity size={18} /></span>
          <span className={styles.logoText}>
            ShelfCure
            <span className={styles.logoSub}>Client Portal</span>
          </span>
        </Link>

        <div className={styles.navSection}>Menu</div>
        {NAV.map((item) => {
          const active = item.href === '/portal' ? pathname === '/portal' : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className={active ? styles.navLinkActive : styles.navLink}>
              <Icon size={17} />
              <span className={styles.navLabel}>{item.label}</span>
            </Link>
          );
        })}

        <div className={styles.sidebarFooter}>
          <button type="button" onClick={handleLogout} className={styles.navLink} style={{ width: '100%', background: 'transparent', border: '1px solid transparent', fontFamily: 'inherit' }}>
            <LogOut size={17} />
            <span className={styles.navLabel}>Log out</span>
          </button>
        </div>
      </aside>

      <main className={sidebarOpen ? styles.main : `${styles.main} ${styles.mainCollapsed}`}>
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
  );
}
