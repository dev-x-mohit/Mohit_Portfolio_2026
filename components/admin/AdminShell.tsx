'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  BarChart3,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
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
  { href: '/admin/automations', label: 'Automations', icon: Workflow },
  { href: '/admin/settings', label: 'Settings & Privacy', icon: Settings },
];

export default function AdminShell({ admin, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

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

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div className="space-y-6">
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <Link href="/admin" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-600">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <p
                className="text-base font-bold tracking-tight text-slate-900"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                OPS CONSOLE
              </p>
              <p className="font-mono text-xs uppercase tracking-widest text-slate-500">
                Portfolio Intel
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav aria-label="Admin navigation" className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-base font-medium transition-colors ${
                  active
                    ? 'border border-indigo-200 bg-indigo-50 text-indigo-700'
                    : 'border border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${active ? 'text-indigo-600' : 'text-slate-500'}`}
                />
                <span>{item.label}</span>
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
          className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 font-mono text-xs font-medium uppercase tracking-wider text-indigo-600 transition-colors hover:border-indigo-300 hover:bg-indigo-50/50"
        >
          <span>View Public Site</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-indigo-600" />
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
      </div>
    </div>
  );

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50 text-base text-slate-900">
      {/* Subtle Light Ambient Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_75%_50%_at_20%_0%,rgba(79,70,229,0.06),transparent_65%),radial-gradient(ellipse_60%_50%_at_90%_90%,rgba(14,165,233,0.05),transparent_65%)]"
      />

      {/* Mobile Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <Activity className="h-5 w-5 shrink-0 text-indigo-600" />
          <span
            className="truncate text-base font-bold text-slate-900"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            OPS CONSOLE
          </span>
        </div>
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
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] overflow-y-auto border-r border-slate-200 bg-white shadow-xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      <div className="relative z-10 mx-auto flex max-w-[1600px]">
        {/* Desktop Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-72 shrink-0 overflow-y-auto border-r border-slate-200 bg-white lg:block">
          {SidebarContent}
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1 p-3.5 sm:p-5 md:p-8">{children}</main>
      </div>
    </div>
  );
}
