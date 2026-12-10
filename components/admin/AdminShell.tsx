'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  BarChart3,
  Briefcase,
  CalendarDays,
  Flame,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Shield,
  Target,
  Workflow,
  X,
  ArrowUpRight,
} from 'lucide-react';

interface AdminShellProps {
  admin: {
    name: string;
    email: string;
    role: string;
  };
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/analytics', label: 'Analytics & Funnels', icon: BarChart3 },
  { href: '/admin/leads', label: 'Leads CRM', icon: Inbox },
  { href: '/admin/prospects', label: 'Client Pipeline', icon: Target },
  { href: '/admin/calendar', label: 'Day Tracker & Calendar', icon: CalendarDays },
  { href: '/admin/radar', label: 'Hot Leads & Health', icon: Flame },
  { href: '/admin/deals', label: 'Deals & Retainers', icon: Briefcase },
  { href: '/admin/automations', label: 'Automations', icon: Workflow },
  { href: '/admin/settings', label: 'Settings & Privacy', icon: Settings },
];

export default function AdminShell({ admin, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/admin/auth/logout', { method: 'POST' });
    } finally {
      router.push('/admin/login');
      router.refresh();
    }
  };

  const isActive = (href: string) => {
    if (href === '/admin') return pathname === '/admin';
    return pathname.startsWith(href);
  };

  const renderSidebarContent = (isDesktopCompact: boolean) => (
    <div className={`flex min-h-full flex-col justify-between gap-6 ${isDesktopCompact ? 'p-3' : 'p-4 sm:p-5'}`}>
      <div className="space-y-5">
        {/* Brand Header */}
        <div
          className={`flex items-center border-b border-slate-200 pb-4 ${
            isDesktopCompact ? 'justify-center' : 'justify-between gap-2'
          }`}
        >
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className={`flex items-center ${isDesktopCompact ? 'justify-center' : 'gap-3 min-w-0'}`}
            title="OPS Console"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#FFAA91]/30 bg-gradient-to-br from-[#FFAA91]/20 to-emerald-500/20 text-[#FFAA91]">
              <Activity className="h-5 w-5" />
            </div>
            {!isDesktopCompact && (
              <div className="min-w-0">
                <p
                  className="truncate text-base font-bold tracking-tight text-slate-100"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  OPS STUDIO
                </p>
                <p className="truncate font-mono text-[11px] uppercase tracking-widest text-emerald-400">
                  ● Acquisition &amp; Intel
                </p>
              </div>
            )}
          </Link>

          {/* Mobile Close */}
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="shrink-0 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Desktop Collapse */}
          {!isDesktopCompact && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="hidden shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:inline-flex"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {isDesktopCompact && (
          <div className="hidden justify-center lg:flex">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Navigation */}
        <nav aria-label="Admin navigation" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                title={isDesktopCompact ? item.label : undefined}
                className={`flex items-center rounded-xl transition-colors ${
                  isDesktopCompact ? 'justify-center px-2 py-2.5' : 'gap-3 px-3.5 py-2.5'
                } text-sm font-medium ${
                  active
                    ? 'border border-indigo-200 bg-indigo-50 text-indigo-700'
                    : 'border border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-5 w-5 shrink-0 ${active ? 'text-indigo-600' : 'text-slate-500'}`}
                />
                {!isDesktopCompact && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer / Admin Identity */}
      <div className="space-y-3 border-t border-slate-200 pt-4">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          title={isDesktopCompact ? 'View Public Site' : undefined}
          className={`flex items-center rounded-xl border border-slate-200 bg-slate-50 font-mono text-xs font-medium uppercase tracking-wider text-indigo-600 transition-colors hover:border-indigo-300 hover:bg-indigo-50/50 ${
            isDesktopCompact ? 'justify-center p-2.5' : 'justify-between px-3.5 py-2.5'
          }`}
        >
          {!isDesktopCompact && <span>View Public Site</span>}
          <ArrowUpRight className="h-4 w-4 shrink-0" />
        </Link>

        {isDesktopCompact ? (
          <button
            type="button"
            disabled={loggingOut}
            onClick={handleLogout}
            title="Sign out"
            className="flex w-full items-center justify-center rounded-xl border border-slate-200 bg-white p-2.5 text-slate-700 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
          >
            <LogOut className="h-4 w-4" />
          </button>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 shrink-0 text-indigo-600" />
              <span className="truncate text-sm font-semibold text-slate-900">
                {admin.name}
              </span>
            </div>
            <p className="mt-1 truncate font-mono text-xs text-slate-600">
              {admin.email}
            </p>
            <button
              type="button"
              disabled={loggingOut}
              onClick={handleLogout}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs font-medium uppercase tracking-wider text-slate-700 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
            >
              <LogOut className="h-4 w-4" />
              <span>{loggingOut ? 'Signing out...' : 'Sign out'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="admin-obsidian min-h-screen overflow-x-clip bg-[#060913] text-base text-slate-100">
      {/* Obsidian Studio Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_75%_50%_at_15%_0%,rgba(16,185,129,0.08),transparent_60%),radial-gradient(ellipse_60%_50%_at_90%_90%,rgba(255,170,145,0.06),transparent_60%)]"
      />

      {/* Mobile Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <Link href="/admin" className="flex min-w-0 items-center gap-2.5">
          <Activity className="h-5 w-5 shrink-0 text-indigo-600" />
          <span
            className="truncate text-base font-bold text-slate-900"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            OPS CONSOLE
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="shrink-0 rounded-lg border border-slate-200 p-2 text-slate-800 hover:bg-slate-100"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-[100dvh] w-72 max-w-[85vw] overflow-y-auto border-r border-slate-200 bg-white shadow-xl">
            {renderSidebarContent(false)}
          </aside>
        </div>
      )}

      <div className="relative z-10 mx-auto flex max-w-[1600px] items-start">
        {/* Desktop Sidebar */}
        <aside
          className={`sticky top-0 z-30 hidden h-[100dvh] shrink-0 overflow-y-auto border-r border-slate-200 bg-white transition-[width] duration-200 lg:block ${
            collapsed ? 'w-20' : 'w-64 xl:w-72'
          }`}
        >
          {renderSidebarContent(collapsed)}
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1 p-3.5 sm:p-5 lg:p-7">{children}</main>
      </div>
    </div>
  );
}
