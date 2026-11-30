'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, RefreshCw, ShieldCheck, ArrowLeft } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [needsBootstrap, setNeedsBootstrap] = useState(false);
  const [bootstrapTokenRequired, setBootstrapTokenRequired] = useState(false);

  const [name, setName] = useState('Mohit Lakhara');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [bootstrapToken, setBootstrapToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/auth/me')
      .then((r) => r.json())
      .then((data) => {
        if (data.authenticated) {
          router.replace('/admin');
          return;
        }
        setNeedsBootstrap(Boolean(data.needsBootstrap));
        setBootstrapTokenRequired(Boolean(data.bootstrapTokenRequired));
      })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const endpoint = needsBootstrap
        ? '/api/admin/auth/bootstrap'
        : '/api/admin/auth/login';
      const payload = needsBootstrap
        ? { name, email, password, bootstrapToken: bootstrapToken || undefined }
        : { email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Authentication failed');
        setLoading(false);
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[#090D22] px-4 py-12 text-[#EAE9FF]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,rgba(114,121,247,0.16),transparent_65%),radial-gradient(ellipse_50%_40%_at_80%_90%,rgba(255,170,145,0.1),transparent_65%)]"
      />

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-[var(--line)] bg-[#151B3B]/75 p-8 shadow-2xl backdrop-blur-xl">
        <div className="mb-6 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#7279F7]/40 bg-[#7279F7]/15 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-[#91C9FF]">
            {needsBootstrap ? (
              <>
                <ShieldCheck className="h-3.5 w-3.5" /> Initial Bootstrap
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5" /> Private Console
              </>
            )}
          </span>
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center gap-1 px-1 font-mono text-[11px] text-[#A0A8C8] hover:text-[#FFAA91] lg:min-h-0 lg:px-0"
          >
            <ArrowLeft className="h-3 w-3" /> Portfolio
          </Link>
        </div>

        <h1
          className="text-2xl font-bold tracking-tight text-white"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {needsBootstrap ? 'Initialize Administrator' : 'Admin Sign In'}
        </h1>
        <p className="mt-1.5 text-sm text-[#A0A8C8]">
          {needsBootstrap
            ? 'Create the first owner account to unlock Portfolio Intelligence.'
            : 'Authenticate to access visitor intelligence, leads CRM, and automations.'}
        </p>

        {checking ? (
          <div className="flex items-center justify-center py-12 text-sm text-[#A0A8C8]">
            <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> Checking session...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {needsBootstrap && (
              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A0A8C8]">
                  Admin Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-[var(--line)] bg-[#090D22]/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#7279F7]"
                />
              </div>
            )}

            <div>
              <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A0A8C8]">
                Email Address
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="mohit@example.com"
                className="w-full rounded-xl border border-[var(--line)] bg-[#090D22]/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#7279F7]"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A0A8C8]">
                Password {needsBootstrap ? '(min 12 chars)' : ''}
              </label>
              <input
                type="password"
                required
                autoComplete={needsBootstrap ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-[var(--line)] bg-[#090D22]/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#7279F7]"
              />
            </div>

            {needsBootstrap && bootstrapTokenRequired && (
              <div>
                <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#A0A8C8]">
                  Bootstrap Token
                </label>
                <input
                  type="password"
                  required
                  value={bootstrapToken}
                  onChange={(e) => setBootstrapToken(e.target.value)}
                  className="w-full rounded-xl border border-[var(--line)] bg-[#090D22]/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#7279F7]"
                />
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-[#FF7E8A]/40 bg-[#FF7E8A]/10 px-3.5 py-2.5 text-xs text-[#FF7E8A]"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFAA91] px-4 py-3 text-sm font-bold text-[#090D22] transition-opacity hover:opacity-95 disabled:opacity-60"
            >
              {loading && <RefreshCw className="h-4 w-4 animate-spin" />}
              <span>{needsBootstrap ? 'Create Owner Account' : 'Sign In to Console'}</span>
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
