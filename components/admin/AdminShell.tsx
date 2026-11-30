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
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
          <Link href="/admin" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#7279F7]/40 bg-[#7279F7]/15 text-[#91C9FF]">
              <Activity className="h-4 w-4" />
            </div>
            <div>
              <p
                className="text-sm font-bold tracking-tight text-white"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                OPS CONSOLE
              </p>
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#A0A8C8]">
                Portfolio Intel
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-[#A0A8C8] hover:bg-white/5 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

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
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'border border-[#7279F7]/40 bg-[#7279F7]/15 text-white'
                    : 'border border-transparent text-[#A0A8C8] hover:bg-white/[0.04] hover:text-[#EAE9FF]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${active ? 'text-[#FFAA91]' : 'text-[#A0A8C8]'}`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer / Admin Identity */}
      <div className="space-y-3 border-t border-[var(--line)] pt-4">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-[#090D22]/60 px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider text-[#91C9FF] transition-colors hover:border-[#91C9FF]/50"
        >
          <span>View Public Site</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>

        <div className="rounded-xl border border-[var(--line)] bg-[#090D22]/70 p-3">
          <div className="flex items-center gap-2">
            <Shield className="h-3.5 w-3.5 text-[#FFAA91]" />
            <span className="truncate text-xs font-semibold text-white">
              {admin.name}
            </span>
          </div>
          <p className="mt-0.5 truncate font-mono text-[11px] text-[#A0A8C8]">
            {admin.email}
          </p>
          <button
            type="button"
            disabled={loggingOut}
            onClick={handleLogout}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--line)] bg-white/[0.03] px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#A0A8C8] transition-colors hover:border-[#FF7E8A]/40 hover:text-[#FF7E8A]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{loggingOut ? 'Signing out...' : 'Sign out'}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#090D22] text-[#EAE9FF]">
      {/* Subtle Cosmic Ambient Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_75%_50%_at_20%_0%,rgba(114,121,247,0.12),transparent_65%),radial-gradient(ellipse_60%_50%_at_90%_90%,rgba(255,170,145,0.07),transparent_65%)]"
      />

      {/* Mobile Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-[var(--line)] bg-[#090D22]/90 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2.5">
          <Activity className="h-4 w-4 text-[#91C9FF]" />
          <span
            className="text-sm font-bold text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            OPS CONSOLE
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="rounded-lg border border-[var(--line)] p-2 text-[#EAE9FF]"
          aria-label="Open navigation"
        >
          <Menu className="h-4 w-4" />
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 border-r border-[var(--line)] bg-[#151B3B]">
            {SidebarContent}
          </aside>
        </div>
      )}

      <div className="relative z-10 mx-auto flex max-w-[1600px]">
        {/* Desktop Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-[var(--line)] bg-[#151B3B]/45 backdrop-blur-md lg:block">
          {SidebarContent}
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
