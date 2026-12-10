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
    <main className="admin-obsidian relative flex min-h-screen items-center justify-center bg-[#060913] px-4 py-12 text-base text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,rgba(16,185,129,0.12),transparent_65%),radial-gradient(ellipse_50%_40%_at_80%_90%,rgba(255,170,145,0.08),transparent_65%)]"
      />

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
        <div className="mb-6 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 font-mono text-xs font-medium uppercase tracking-widest text-indigo-700">
            {needsBootstrap ? (
              <>
                <ShieldCheck className="h-4 w-4" /> Initial Bootstrap
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" /> Private Console
              </>
            )}
          </span>
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center gap-1.5 px-1 font-mono text-xs font-medium text-slate-600 hover:text-indigo-600 lg:min-h-0 lg:px-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Portfolio
          </Link>
        </div>

        <h1
          className="text-3xl font-bold tracking-tight text-slate-900"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {needsBootstrap ? 'Initialize Administrator' : 'Admin Sign In'}
        </h1>
        <p className="mt-2 text-base text-slate-600">
          {needsBootstrap
            ? 'Create the first owner account to unlock Portfolio Intelligence.'
            : 'Authenticate to access visitor intelligence, leads CRM, and automations.'}
        </p>

        {checking ? (
          <div className="flex items-center justify-center py-12 text-base text-slate-600">
            <RefreshCw className="mr-2 h-5 w-5 animate-spin" /> Checking session...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {needsBootstrap && (
              <div>
                <label className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-wider text-slate-600">
                  Admin Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            )}

            <div>
              <label className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-wider text-slate-600">
                Email Address
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="dev@mohitlakhara.pro"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-wider text-slate-600">
                Password {needsBootstrap ? '(min 12 chars)' : ''}
              </label>
              <input
                type="password"
                required
                autoComplete={needsBootstrap ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            {needsBootstrap && bootstrapTokenRequired && (
              <div>
                <label className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-wider text-slate-600">
                  Bootstrap Token
                </label>
                <input
                  type="password"
                  required
                  value={bootstrapToken}
                  onChange={(e) => setBootstrapToken(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3.5 text-base font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-60"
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
