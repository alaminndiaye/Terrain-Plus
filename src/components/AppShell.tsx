'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  BarChart3,
  Bell,
  Calendar,
  Compass,
  FolderHeart,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  QrCode,
  Search,
  Shield,
  ShieldCheck,
  Stethoscope,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { apiFetch, formatDateTimeFr } from '@/lib/apiClient';
import { getCachedSession, invalidateSessionCache, peekCachedSession } from '@/lib/sessionCache';
import type { UserRole, VerificationStatus } from '@/lib/types';
import { BrandLockup } from '@/components/ui/BrandLockup';
import { FloatingPillNav, type PillNavItem } from '@/components/ui/FloatingPillNav';
import { LegalFooter } from '@/components/ui/LegalFooter';
import { ErrorBanner, SkeletonBlock, SkeletonCard } from '@/components/ui/StateFeedback';

export interface SessionUser {
  id: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  fullName: string;
  phone: string;
  email: string | null;
  address: string;
  city: string;
  birthDate: string | null;
  phoneVerified: boolean;
  onboardingCompleted: boolean;
  isStudent?: boolean;
  studentInstitution?: string;
}

interface SessionData {
  authenticated: boolean;
  user: SessionUser | null;
  doctorVerificationStatus: VerificationStatus | null;
  demoMode: boolean;
}

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  created_at: string;
}

export function AppShell({
  children,
  requireAuth = false,
  requireAuthRole,
  fullBleedMain = false,
}: {
  children: React.ReactNode;
  requireAuth?: boolean;
  requireAuthRole?: UserRole;
  fullBleedMain?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [session, setSession] = useState<SessionData | null>(() => peekCachedSession());
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifLoading, setNotifLoading] = useState(false);
  const [notifError, setNotifError] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      'serviceWorker' in navigator &&
      !(window as unknown as { __tpSwRegistered?: boolean }).__tpSwRegistered
    ) {
      (window as unknown as { __tpSwRegistered?: boolean }).__tpSwRegistered = true;
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    let active = true;
    const handleSessionResult = (res: SessionData) => {
      if (!active) return;
      setSession(res);
      if (res.authenticated && res.user) {
        if (!res.user.phoneVerified && pathname !== '/auth') {
          router.replace('/auth?step=otp');
          return;
        }
        if (
          res.user.role === 'athlete' &&
          res.user.phoneVerified &&
          !res.user.onboardingCompleted &&
          pathname !== '/sportif/onboarding'
        ) {
          router.replace('/sportif/onboarding');
          return;
        }
        if (requireAuthRole && res.user.role !== requireAuthRole) {
          router.replace('/presentation');
        }
      } else if (requireAuth || requireAuthRole) {
        router.replace('/auth?tab=login');
      }
    };

    getCachedSession()
      .then(handleSessionResult)
      .catch(() => {
        if (!active) return;
        window.setTimeout(() => {
          if (!active) return;
          getCachedSession(true)
            .then(handleSessionResult)
            .catch(() => {
              if (active && (requireAuth || requireAuthRole)) {
                router.replace('/auth?tab=login');
              }
            });
        }, 500);
      });

    return () => {
      active = false;
    };
  }, [pathname, requireAuth, requireAuthRole, router]);

  const user = session?.user;

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !user?.phoneVerified) return;
    const routesToPrefetch =
      user.role === 'athlete'
        ? ['/sportif', '/medecins', '/sportif/suivi', '/sportif/dossiers', '/sportif/profil']
        : user.role === 'doctor'
        ? ['/medecin', '/medecin/profil', '/medecin/agenda', '/medecin/forum', '/medecin/revenus']
        : user.role === 'admin'
        ? ['/admin', '/medecins']
        : [];
    routesToPrefetch.forEach((href) => {
      if (href !== pathname) router.prefetch(href);
    });
  }, [user?.phoneVerified, user?.role, pathname, router]);

  const isPortalRoute =
    Boolean(requireAuth) ||
    Boolean(requireAuthRole) ||
    pathname.startsWith('/sportif') ||
    pathname.startsWith('/medecin/') ||
    pathname === '/medecin' ||
    pathname.startsWith('/admin');

  const navItems =
    user?.role === 'athlete'
      ? [
          { href: '/sportif', label: 'Accueil', icon: Home },
          { href: '/medecins', label: 'Médecins', icon: Compass },
          { href: '/sportif/suivi', label: 'Suivi', icon: BarChart3 },
          { href: '/sportif/dossiers', label: 'Dossiers', icon: FolderHeart },
          { href: '/sportif/profil', label: 'Profil', icon: User },
        ]
      : user?.role === 'doctor'
      ? [
          { href: '/medecin', label: 'Dossiers', icon: Stethoscope },
          { href: '/medecin/scanner', label: 'Scanner QR', icon: QrCode },
          { href: '/medecin/profil', label: 'Profil', icon: User },
          { href: '/medecin/agenda', label: 'Agenda', icon: Calendar },
          { href: '/medecin/forum', label: 'Forum', icon: Users },
          { href: '/medecin/confreres', label: 'Confrères', icon: MessageSquare },
          { href: '/medecin/revenus', label: 'Revenus', icon: Wallet },
          { href: '/medecin/verification', label: 'Vérification', icon: ShieldCheck },
        ]
      : user?.role === 'admin'
      ? [
          { href: '/admin', label: 'Administration', icon: Shield },
          { href: '/medecins', label: 'Médecins', icon: Search },
        ]
      : [
          { href: '/dossier', label: 'Dossier projet', icon: Compass },
          { href: '/presentation', label: 'Introduction', icon: Home },
          { href: '/prevention', label: 'Prévention', icon: Activity },
          { href: '/urgence', label: 'Urgences', icon: Shield },
        ];

  const isRouteActive = (href: string) =>
    pathname === href ||
    (href !== '/' &&
      href !== '/presentation' &&
      href !== '/sportif' &&
      href !== '/medecin' &&
      pathname.startsWith(href + '/'));

  const mobilePillItems: PillNavItem[] =
    user?.role === 'athlete'
      ? [
          { href: '/sportif', label: 'Accueil', icon: Home, isActive: pathname === '/sportif' },
          { href: '/medecins', label: 'Médecins', icon: Compass, isActive: pathname.startsWith('/medecins') },
          { href: '/sportif/suivi', label: 'Suivi', icon: BarChart3, isActive: pathname.startsWith('/sportif/suivi') },
          { href: '/sportif/dossiers', label: 'Dossiers', icon: FolderHeart, isActive: pathname.startsWith('/sportif/dossiers') },
          { href: '/sportif/profil', label: 'Profil', icon: User, isActive: pathname.startsWith('/sportif/profil') },
        ]
      : user?.role === 'doctor'
      ? [
          { href: '/medecin', label: 'Dossiers', icon: Stethoscope, isActive: pathname === '/medecin' || pathname.startsWith('/medecin/dossiers') },
          { href: '/medecin/agenda', label: 'Agenda', icon: Calendar, isActive: pathname.startsWith('/medecin/agenda') },
          { href: '/medecin/forum', label: 'Échanges', icon: Users, isActive: pathname.startsWith('/medecin/forum') || pathname.startsWith('/medecin/confreres') },
          { href: '/medecin/revenus', label: 'Revenus', icon: Wallet, isActive: pathname.startsWith('/medecin/revenus') },
          { href: '/medecin/profil', label: 'Profil', icon: User, isActive: pathname.startsWith('/medecin/profil') || pathname.startsWith('/medecin/verification') },
        ]
      : user?.role === 'admin'
      ? [
          { href: '/admin', label: 'Admin', icon: Shield, isActive: pathname.startsWith('/admin') },
          { href: '/medecins', label: 'Médecins', icon: Compass, isActive: pathname.startsWith('/medecins') },
          { href: '/prevention', label: 'Prévention', icon: Activity, isActive: pathname.startsWith('/prevention') },
          { href: '/urgence', label: 'Urgences', icon: ShieldCheck, isActive: pathname.startsWith('/urgence') },
        ]
      : [
          { href: '/', label: 'Accueil', icon: Home, isActive: pathname === '/' },
          { href: '/dossier', label: 'Dossier', icon: Compass, isActive: pathname === '/dossier' },
          { href: '/prevention', label: 'Prévention', icon: BarChart3, isActive: pathname.startsWith('/prevention') },
          { href: '/urgence', label: 'Urgences', icon: ShieldCheck, isActive: pathname.startsWith('/urgence') },
        ];

  const showMobileOverflowMenu = navItems.length > mobilePillItems.length;

  const portalSubtitle =
    user?.role === 'athlete'
      ? user.isStudent
        ? 'Sportif campus · 18+'
        : 'Sportif majeur · 18+'
      : user?.role === 'doctor'
      ? session?.doctorVerificationStatus === 'verified'
        ? 'Médecin vérifié ONMSN'
        : 'Dossier en vérification'
      : user?.role === 'admin'
      ? 'Gouvernance & modération'
      : 'Médecine du sport';

  const portalHomeHref =
    user?.role === 'athlete'
      ? '/sportif'
      : user?.role === 'doctor'
      ? '/medecin'
      : user?.role === 'admin'
      ? '/admin'
      : '/presentation';

  const loadNotifications = useCallback(async () => {
    if (!user?.phoneVerified) return;
    setNotifLoading(true);
    setNotifError(null);
    try {
      const res = await apiFetch<{ notifications: NotificationItem[] }>('/api/account/privacy');
      setNotifications(res.notifications || []);
    } catch (err) {
      setNotifError(err instanceof Error ? err.message : 'Impossible de charger les notifications.');
    } finally {
      setNotifLoading(false);
    }
  }, [user?.phoneVerified]);

  useEffect(() => {
    if (!notifOpen && !mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [notifOpen, mobileMenuOpen]);

  async function openNotifications() {
    const next = !notifOpen;
    setNotifOpen(next);
    if (next) {
      await loadNotifications();
    }
  }

  async function handleLogout() {
    await Promise.all([
      apiFetch('/api/auth/session', { method: 'POST', body: {} }).catch(() => {}),
      Promise.all([import('firebase/auth'), import('@/lib/firebase')])
        .then(([{ signOut }, { auth }]) => signOut(auth))
        .catch(() => {}),
    ]);
    invalidateSessionCache();
    setSession({
      authenticated: false,
      user: null,
      doctorVerificationStatus: null,
      demoMode: Boolean(session?.demoMode),
    });
    router.push('/presentation');
    router.refresh();
  }

  const notifPopover = notifOpen ? (
    <div className="w-[min(20rem,calc(100vw-2rem))] tp-glass rounded-[var(--tp-radius-card)] p-4 z-50 text-[var(--tp-text-primary)]">
      <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-[var(--tp-divider)]">
        <span className="font-bold text-xs uppercase tracking-wider text-[var(--tp-accent-cyan)]">
          Notifications
        </span>
        <button
          type="button"
          onClick={() => setNotifOpen(false)}
          className="text-xs font-semibold text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)] min-h-[44px] px-2.5 inline-flex items-center cursor-pointer"
        >
          Fermer
        </button>
      </div>
      {notifLoading ? (
        <div className="space-y-2 py-2">
          <SkeletonBlock className="h-4 w-3/4" />
          <SkeletonBlock className="h-3 w-full" />
        </div>
      ) : notifError ? (
        <ErrorBanner message={notifError} onRetry={loadNotifications} />
      ) : notifications.length === 0 ? (
        <p className="text-xs text-[var(--tp-text-secondary)] py-2">Aucune notification récente.</p>
      ) : (
        <ul className="space-y-2.5 max-h-64 overflow-y-auto">
          {notifications.map((n) => (
            <li key={n.id} className="text-xs border-b border-[var(--tp-divider)] pb-2 last:border-b-0">
              <p className="font-semibold text-[var(--tp-text-primary)]">{n.title}</p>
              <p className="text-[var(--tp-text-secondary)] mt-0.5">{n.body}</p>
              <span className="text-[11px] text-[var(--tp-text-muted)]">{formatDateTimeFr(n.created_at)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  ) : null;

  if (isPortalRoute) {
    return (
      <div className="min-h-screen tp-ambient flex flex-col md:flex-row pb-24 md:pb-0 overflow-x-hidden">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[10px] focus:bg-[#053320] focus:px-4 focus:py-2.5 focus:text-xs focus:font-bold focus:text-[#FAF7F0] focus:shadow-lg"
        >
          Passer au contenu
        </a>
        <aside className="hidden md:flex md:w-64 lg:w-68 md:shrink-0 md:flex-col md:sticky md:top-0 md:h-screen md:overflow-y-auto border-r border-[var(--tp-divider)] bg-[var(--tp-surface-base)]">
          <div className="p-5 border-b border-[var(--tp-divider)]">
            <Link href={portalHomeHref} className="inline-flex items-center">
              <BrandLockup size="md" subtitle={portalSubtitle} />
            </Link>
            {user && (
              <div className="mt-3 px-3 py-2 rounded-[var(--tp-radius-inner)] bg-[var(--tp-surface-subtle)] border border-[var(--tp-glass-border-subtle)] text-xs font-medium text-[var(--tp-text-secondary)] truncate">
                {user.fullName} · {user.city || 'Sénégal'}
              </div>
            )}
          </div>

          <nav className="flex-1 p-3.5 space-y-1" aria-label="Menu espace personnel">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`w-full flex items-center gap-3 rounded-[var(--tp-radius-inner)] px-3.5 py-2.5 text-sm min-h-[44px] transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[var(--tp-accent-primary-soft)] text-[var(--tp-accent-cyan)] font-bold border border-[var(--tp-glass-border-active)]'
                      : 'font-medium text-[var(--tp-text-secondary)] hover:bg-[var(--tp-surface-hover)] hover:text-[var(--tp-text-primary)]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-[var(--tp-divider)] space-y-2">
            {user && (
              <div className="relative">
                <button
                  type="button"
                  onClick={openNotifications}
                  aria-expanded={notifOpen}
                  className="w-full inline-flex items-center justify-between gap-2 tp-btn-ghost px-4 py-2.5 text-xs min-h-[44px] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-[var(--tp-accent-cyan)]" strokeWidth={1.75} />
                    <span>Notifications</span>
                  </span>
                </button>
                {notifPopover && <div className="fixed left-64 lg:left-72 bottom-20 ml-2 z-50">{notifPopover}</div>}
              </div>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="w-full inline-flex items-center justify-center gap-2 tp-btn-ghost px-4 py-2.5 text-xs min-h-[44px] cursor-pointer"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.75} />
              <span>Se déconnecter</span>
            </button>
          </div>
        </aside>

        <div className="flex-1 min-w-0 flex flex-col">
          <header className="md:hidden sticky top-0 z-30 border-b border-[var(--tp-divider)] bg-[var(--tp-surface-base)]/95 backdrop-blur-md">
            <div className="flex items-center justify-between gap-2 px-3 sm:px-4 h-14">
              <div className="flex items-center gap-2 min-w-0">
                {showMobileOverflowMenu && (
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen((prev) => !prev)}
                    aria-label="Menu"
                    className="h-10 w-10 rounded-full tp-glass-subtle inline-flex items-center justify-center text-[var(--tp-text-primary)] shrink-0 cursor-pointer"
                  >
                    {mobileMenuOpen ? (
                      <X className="h-4 w-4" strokeWidth={1.75} />
                    ) : (
                      <Menu className="h-4 w-4" strokeWidth={1.75} />
                    )}
                  </button>
                )}
                <Link href={portalHomeHref} className="shrink-0">
                  <BrandLockup size="sm" />
                </Link>
              </div>
              <div className="flex items-center gap-1.5 relative shrink-0">
                {user?.role === 'doctor' &&
                  session?.doctorVerificationStatus &&
                  session.doctorVerificationStatus !== 'verified' && (
                    <Link
                      href="/medecin/verification"
                      className="inline-flex items-center gap-1 rounded-full bg-[var(--tp-status-warning-bg)] border border-[var(--tp-status-warning-border)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--tp-status-warning-text)] whitespace-nowrap min-h-[36px]"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                      <span>Vérification</span>
                    </Link>
                  )}
                {user && (
                  <button
                    type="button"
                    onClick={openNotifications}
                    aria-label="Notifications"
                    aria-expanded={notifOpen}
                    className="h-11 w-11 rounded-full tp-glass-subtle inline-flex items-center justify-center text-[var(--tp-text-primary)] cursor-pointer"
                  >
                    <Bell className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                )}
                {notifPopover && <div className="absolute right-0 top-12 z-50">{notifPopover}</div>}
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Déconnexion"
                  className="h-10 w-10 rounded-full tp-glass-subtle inline-flex items-center justify-center text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)] cursor-pointer"
                >
                  <LogOut className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>
            </div>

            {showMobileOverflowMenu && mobileMenuOpen && (
              <nav className="border-t border-[var(--tp-divider)] bg-[var(--tp-surface-base)] px-4 py-3 space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = isRouteActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 rounded-[var(--tp-radius-inner)] px-4 py-2.5 text-sm min-h-[44px] ${
                        active
                          ? 'bg-[var(--tp-accent-primary-soft)] text-[var(--tp-accent-cyan)] font-bold'
                          : 'text-[var(--tp-text-secondary)] hover:bg-[var(--tp-surface-hover)]'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            )}
          </header>

          <main id="main-content" tabIndex={-1} className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-5 sm:py-8">
            {(requireAuth || requireAuthRole) && (!session || !session.authenticated) ? (
              <div className="space-y-4">
                <SkeletonCard rows={3} />
                <SkeletonCard rows={3} />
              </div>
            ) : (
              children
            )}
          </main>

          <LegalFooter showNavLinks isAuthenticated={Boolean(user?.phoneVerified)} />
        </div>

        <FloatingPillNav items={mobilePillItems} />
      </div>
    );
  }

  return (
    <div className="min-h-screen tp-ambient flex flex-col pb-24 md:pb-0 overflow-x-hidden">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[10px] focus:bg-[#053320] focus:px-4 focus:py-2.5 focus:text-xs focus:font-bold focus:text-[#FAF7F0] focus:shadow-lg"
      >
        Passer au contenu
      </a>

      <header className="sticky top-0 z-30 border-b border-[var(--tp-divider)] bg-[var(--tp-surface-base)]/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <Link href="/" className="flex items-center shrink-0 min-w-0 min-h-[44px]" aria-label="Terrain+ Accueil">
            <BrandLockup size="sm" />
          </Link>

          <nav aria-label="Navigation principale" className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--tp-text-secondary)]">
            <Link
              href="/dossier"
              className="hover:text-[var(--tp-text-primary)] transition-colors whitespace-nowrap shrink-0 min-h-[44px] inline-flex items-center"
            >
              Dossier projet
            </Link>
            <Link
              href="/presentation"
              className={`hover:text-[var(--tp-text-primary)] transition-colors whitespace-nowrap shrink-0 min-h-[44px] inline-flex items-center ${
                pathname === '/presentation' ? 'text-[var(--tp-accent-cyan)] font-bold underline underline-offset-4' : ''
              }`}
            >
              Introduction
            </Link>
            {user && (
              <Link
                href="/medecins"
                className={`hover:text-[var(--tp-text-primary)] transition-colors whitespace-nowrap shrink-0 min-h-[44px] inline-flex items-center ${
                  pathname.startsWith('/medecins') ? 'text-[var(--tp-accent-cyan)] font-bold underline underline-offset-4' : ''
                }`}
              >
                Médecins
              </Link>
            )}
            <Link
              href="/prevention"
              className={`hover:text-[var(--tp-text-primary)] transition-colors whitespace-nowrap shrink-0 min-h-[44px] inline-flex items-center ${
                pathname.startsWith('/prevention') ? 'text-[var(--tp-accent-cyan)] font-bold underline underline-offset-4' : ''
              }`}
            >
              Prévention
            </Link>
            <Link
              href="/urgence"
              className={`hover:text-[var(--tp-status-danger-text)] transition-colors whitespace-nowrap shrink-0 min-h-[44px] inline-flex items-center ${
                pathname.startsWith('/urgence') ? 'text-[var(--tp-status-danger-text)] font-bold underline underline-offset-4' : ''
              }`}
            >
              Urgences
            </Link>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {user ? (
              <>
                <div className="relative">
                  <button
                    type="button"
                    onClick={openNotifications}
                    aria-label="Notifications"
                    className="h-10 w-10 sm:h-11 sm:w-11 rounded-full tp-glass-subtle inline-flex items-center justify-center text-[var(--tp-text-primary)] cursor-pointer"
                  >
                    <Bell className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                  {notifPopover && <div className="absolute right-0 mt-2 z-50">{notifPopover}</div>}
                </div>
                <Link
                  href={portalHomeHref}
                  className="tp-btn-primary px-3 sm:px-4 py-2 text-xs font-bold min-h-[40px] sm:min-h-[44px] inline-flex items-center whitespace-nowrap shrink-0 max-w-[130px] sm:max-w-none truncate"
                >
                  {user.firstName || 'Mon espace'}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Déconnexion"
                  className="h-10 w-10 sm:h-11 sm:w-11 rounded-full tp-glass-subtle inline-flex items-center justify-center text-[var(--tp-text-secondary)] hover:text-[var(--tp-text-primary)] cursor-pointer"
                >
                  <LogOut className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth?tab=login"
                  className="tp-btn-ghost px-3 sm:px-4 py-2 text-xs font-semibold min-h-[40px] sm:min-h-[44px] inline-flex items-center whitespace-nowrap shrink-0"
                >
                  Connexion
                </Link>
                <Link
                  href="/auth?tab=register"
                  className="tp-btn-primary px-3 sm:px-5 py-2 text-xs font-bold min-h-[40px] sm:min-h-[44px] inline-flex items-center whitespace-nowrap shrink-0"
                >
                  <span className="sm:hidden">S’inscrire</span>
                  <span className="hidden sm:inline">Créer un compte</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className={fullBleedMain ? 'flex-1 w-full' : 'flex-1 max-w-6xl w-full mx-auto px-4 py-6 sm:py-8'}>
        {children}
      </main>

      <LegalFooter showNavLinks isAuthenticated={Boolean(user?.phoneVerified)} />

      <FloatingPillNav items={mobilePillItems} />
    </div>
  );
}
