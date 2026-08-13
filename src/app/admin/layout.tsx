'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, Users, Briefcase, FolderKanban, TrendingUp,
  Wallet, Settings, LogOut, AlertTriangle, UserCog,
  Menu, X, FileText, Receipt, ShieldAlert, ListChecks, Megaphone, Video, ClipboardList, Bug, BarChart3, LifeBuoy,
  MessageSquare, BellRing, BookOpen, CalendarClock,
  type LucideIcon,
} from 'lucide-react';
import { AdminProvider, logout, useAdmin } from '@/lib/admin/store';
import { supabase } from '@/lib/supabase/client';
import { accessLevel, landingPathFor, moduleForPath, type Module } from '@/lib/admin/permissions';
import styles from './admin.module.css';

const NAV: { section: string; items: { href: string; label: string; icon: LucideIcon; module: Module }[] }[] = [
  { section: 'Overview', items: [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, module: 'dashboard' },
  ]},
  { section: 'Sales', items: [
    // First in Sales on purpose: an unanswered WhatsApp message is the most
    // time-critical thing in the panel — the 24-hour free-reply window is
    // still running while it sits there.
    { href: '/admin/inbox', label: 'Inbox', icon: MessageSquare, module: 'inbox' },
    { href: '/admin/leads', label: 'Leads', icon: Users, module: 'leads' },
    { href: '/admin/campaigns', label: 'Campaigns', icon: Megaphone, module: 'campaigns' },
    { href: '/admin/clients', label: 'Clients', icon: Briefcase, module: 'clients' },
  ]},
  { section: 'Delivery', items: [
    { href: '/admin/projects', label: 'Projects', icon: FolderKanban, module: 'projects' },
    { href: '/admin/my-tasks', label: 'My Tasks', icon: ListChecks, module: 'my-tasks' },
    { href: '/admin/my-bugs', label: 'My Bugs', icon: Bug, module: 'my-bugs' },
  ]},
  { section: 'Engagement', items: [
    { href: '/admin/meetings', label: 'Meetings', icon: Video, module: 'meetings' },
    { href: '/admin/availability', label: 'Availability', icon: CalendarClock, module: 'availability' },
    { href: '/admin/requirements', label: 'Requirements', icon: ClipboardList, module: 'requirements' },
    { href: '/admin/bugs', label: 'Bugs', icon: Bug, module: 'bugs' },
    { href: '/admin/tickets', label: 'Tickets', icon: LifeBuoy, module: 'tickets' },
  ]},
  { section: 'Finance', items: [
    { href: '/admin/quotations', label: 'Quotations', icon: FileText, module: 'quotations' },
    { href: '/admin/invoices', label: 'Invoices', icon: Receipt, module: 'invoices' },
    { href: '/admin/revenue', label: 'Revenue', icon: TrendingUp, module: 'revenue' },
    { href: '/admin/reports', label: 'Reports', icon: BarChart3, module: 'reports' },
    { href: '/admin/investments', label: 'Investments', icon: Wallet, module: 'investments' },
  ]},
  { section: 'Team', items: [
    { href: '/admin/staff', label: 'Staff', icon: UserCog, module: 'staff' },
  ]},
  { section: 'System', items: [
    { href: '/admin/knowledge', label: 'AI Knowledge', icon: BookOpen, module: 'knowledge' },
    { href: '/admin/alerts', label: 'AI Alerts', icon: BellRing, module: 'alerts' },
    { href: '/admin/settings', label: 'Settings', icon: Settings, module: 'settings' },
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
  return (
    <AdminProvider>
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </AdminProvider>
  );
}

function AdminLayoutInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === '/admin/login';
  const [authState, setAuthState] = useState<AuthState>('loading');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { profile, ready } = useAdmin();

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
    // Any active role can use the web panel now; only a missing/disabled
    // profile (loaded by AdminProvider) gets bounced back to login. Nav +
    // page access are scoped per role by accessLevel() below.
    if (!isLoginPage && authState === 'authed' && ready && (!profile || !profile.active)) {
      logout().then(() => router.replace('/admin/login'));
    }
  }, [isLoginPage, authState, ready, profile, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (authState !== 'authed' || !ready || !profile) {
    return null;
  }

  const handleLogout = async () => {
    await logout();
    router.replace('/admin/login');
  };

  const visibleNav = NAV
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => accessLevel(profile.role, item.module) !== 'none'),
    }))
    .filter((group) => group.items.length > 0);

  const currentModule = moduleForPath(pathname);
  const hasPageAccess = accessLevel(profile.role, currentModule) !== 'none';

  return (
      <div className={`adminShell ${styles.shell}`}>
        <aside
          className={sidebarOpen ? styles.sidebar : `${styles.sidebar} ${styles.sidebarCollapsed}`}
        >
          {/* The toggle lives in the sidebar header, not the main column. In
              the main column it sat above every page and cost ~52px of
              vertical space on every screen for a control that belongs to
              the sidebar. */}
          <div className={styles.sidebarHeader}>
            <Link href="/admin" className={styles.sidebarLogo} style={{ textDecoration: 'none' }}>
              {/* Two images rather than one: the collapsed rail is 68px wide, and
                  a scaled-down lockup would be unreadable there. CSS picks one. */}
              <Image
                src="/brand/cognera-mark-two-tone-dark.png"
                alt=""
                width={30}
                height={30}
                className={styles.logoMark}
                priority
              />
              <Image
                src="/brand/cognera-lockup-horizontal.png"
                alt="Cognera"
                width={132}
                height={30}
                className={styles.logoLockup}
                priority
              />
            </Link>

            <button
              type="button"
              onClick={() => setSidebarOpen((open) => !open)}
              className={styles.sidebarToggle}
              aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
              aria-expanded={sidebarOpen}
            >
              {sidebarOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>

          {visibleNav.map((group) => (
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
          <LoadErrorBanner />
          {hasPageAccess ? children : (
            <div className={styles.card} style={{ textAlign: 'center', padding: 48 }}>
              <ShieldAlert size={28} style={{ color: 'var(--danger)' }} />
              <h2 style={{ marginTop: 14 }}>You don&apos;t have access to this page</h2>
              <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>
                Your role (<strong>{profile.role}</strong>) doesn&apos;t include this section.
              </p>
              <Link href={landingPathFor(profile.role)} className={styles.btnPrimary} style={{ display: 'inline-flex', marginTop: 16 }}>
                Go to your dashboard
              </Link>
            </div>
          )}
        </main>
      </div>
  );
}
