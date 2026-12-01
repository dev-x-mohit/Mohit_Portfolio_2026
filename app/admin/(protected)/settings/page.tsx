'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Check, RefreshCw, Save, Trash2 } from 'lucide-react';
import { AdminChartSkeleton } from '@/components/admin/AdminSkeletons';

interface SiteSettingsData {
  adminNotificationEmail: string;
  ownerName: string;
  analyticsRetentionDays: number;
  consentMode: 'implied' | 'explicit';
  respectDnt: boolean;
  excludeAdminTraffic: boolean;
  automationEnabled: boolean;
  timezone: string;
}

interface EmailTemplateData {
  key: string;
  name: string;
  subject: string;
  bodyHtml: string;
  bodyText: string;
  enabled: boolean;
}

interface AuditLogRow {
  id: string;
  action: string;
  targetType: string;
  summary: string;
  createdAt: string;
  adminUser: { name: string; email: string } | null;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettingsData | null>(null);
  const [templates, setTemplates] = useState<EmailTemplateData[]>([]);
  const [selectedKey, setSelectedKey] = useState('visitor_acknowledgment');
  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>([]);
  const [emailStatus, setEmailStatus] = useState<{
    provider: string;
    configured: boolean;
    fromAddress: string | null;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/settings');
    if (res.ok) {
      const json = await res.json();
      setSettings(json.settings);
      setTemplates(json.templates || []);
      setAuditLogs(json.auditLogs || []);
      setEmailStatus(json.emailStatus || null);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        setNotice('Settings saved.');
        load();
      }
    } finally {
      setSaving(false);
    }
  };

  const activeTemplate = templates.find((t) => t.key === selectedKey);

  const saveTemplate = async () => {
    if (!activeTemplate) return;
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ template: activeTemplate }),
      });
      if (res.ok) {
        setNotice(`Saved template "${activeTemplate.name}".`);
        load();
      }
    } finally {
      setSaving(false);
    }
  };

  const runRetentionCleanup = async () => {
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ runRetentionCleanup: true }),
    });
    const json = await res.json();
    if (res.ok) {
      setNotice(`Retention cleanup complete: purged ${json.purgedSessions} expired sessions.`);
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-sm uppercase tracking-[0.2em] text-sky-700">
          [ 05 / SYSTEM CONFIGURATION ]
        </p>
        <h1
          className="mt-1 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Settings, Templates &amp; Privacy
        </h1>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-400/35 bg-emerald-50 border border-emerald-200 px-4 py-3 font-mono text-sm text-emerald-700">
          <Check className="h-4 w-4" /> {notice}
        </div>
      )}

      {/* General & Privacy Settings */}
      {!settings ? (
        <AdminChartSkeleton heightClass="h-72" />
      ) : (
        <form
          onSubmit={saveSettings}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white shadow-sm p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              className="text-xl font-bold text-slate-900"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Operations &amp; Privacy Controls
            </h2>
            <span className="font-mono text-sm text-slate-600">
              Email Provider:{' '}
              <strong className="text-sky-700">
                {emailStatus?.configured ? emailStatus.provider.toUpperCase() : 'UNCONFIGURED'}
              </strong>
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-mono text-sm uppercase text-slate-600">
                Owner Name
              </label>
              <input
                value={settings.ownerName}
                onChange={(e) =>
                  setSettings({ ...settings, ownerName: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-sm uppercase text-slate-600">
                Admin Notification Email
              </label>
              <input
                type="email"
                value={settings.adminNotificationEmail}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    adminNotificationEmail: e.target.value,
                  })
                }
                placeholder="dev@mohitlakhara.pro"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-sm uppercase text-slate-600">
                Analytics Retention (Days)
              </label>
              <input
                type="number"
                min={7}
                max={730}
                value={settings.analyticsRetentionDays}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    analyticsRetentionDays: Number(e.target.value) || 180,
                  })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-sm uppercase text-slate-600">
                Consent Mode &amp; Timezone
              </label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <select
                  value={settings.consentMode}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      consentMode: e.target.value as 'implied' | 'explicit',
                    })
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900"
                >
                  <option value="implied">Implied (First-Party)</option>
                  <option value="explicit">Explicit Opt-In</option>
                </select>
                <input
                  value={settings.timezone}
                  onChange={(e) =>
                    setSettings({ ...settings, timezone: e.target.value })
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-2 text-sm text-slate-800">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={settings.respectDnt}
                onChange={(e) =>
                  setSettings({ ...settings, respectDnt: e.target.checked })
                }
                className="accent-indigo-600"
              />
              Respect Do Not Track (DNT)
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={settings.excludeAdminTraffic}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    excludeAdminTraffic: e.target.checked,
                  })
                }
                className="accent-indigo-600"
              />
              Exclude Internal Admin Traffic
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={settings.automationEnabled}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    automationEnabled: e.target.checked,
                  })
                }
                className="accent-indigo-600"
              />
              Automations Enabled
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={runRetentionCleanup}
              className="inline-flex items-center gap-2 rounded-xl border border-[#FF7E8A]/40 px-4 py-2 font-mono text-sm text-rose-700"
            >
              <Trash2 className="h-3.5 w-3.5" /> Purge Expired Analytics
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-base font-semibold text-white hover:bg-indigo-700"
            >
              {saving ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              Save Settings
            </button>
          </div>
        </form>
      )}

      {/* Email Templates */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white shadow-sm p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              className="text-xl font-bold text-slate-900"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Email Templates
            </h2>
            <p className="text-sm text-slate-600">
              Supported variables: <code>{'{{name}}'}</code>,{' '}
              <code>{'{{email}}'}</code>, <code>{'{{projectType}}'}</code>,{' '}
              <code>{'{{message}}'}</code>, <code>{'{{submissionReference}}'}</code>
            </p>
          </div>

          <select
            value={selectedKey}
            onChange={(e) => setSelectedKey(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900"
          >
            {templates.map((t) => (
              <option key={t.key} value={t.key}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        {activeTemplate && (
          <div className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <input
                value={activeTemplate.subject}
                onChange={(e) =>
                  setTemplates((prev) =>
                    prev.map((t) =>
                      t.key === activeTemplate.key
                        ? { ...t, subject: e.target.value }
                        : t
                    )
                  )
                }
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900"
              />
              <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-sm text-slate-800">
                <input
                  type="checkbox"
                  checked={activeTemplate.enabled}
                  onChange={(e) =>
                    setTemplates((prev) =>
                      prev.map((t) =>
                        t.key === activeTemplate.key
                          ? { ...t, enabled: e.target.checked }
                          : t
                      )
                    )
                  }
                  className="accent-indigo-600"
                />
                Enabled
              </label>
            </div>

            <textarea
              rows={6}
              value={activeTemplate.bodyHtml}
              onChange={(e) =>
                setTemplates((prev) =>
                  prev.map((t) =>
                    t.key === activeTemplate.key
                      ? { ...t, bodyHtml: e.target.value }
                      : t
                  )
                )
              }
              className="w-full rounded-xl border border-slate-200 bg-white p-3 font-mono text-sm text-slate-800"
            />

            <button
              type="button"
              disabled={saving}
              onClick={saveTemplate}
              className="inline-flex items-center gap-2 rounded-xl bg-[#7279F7] px-4 py-2 text-sm font-semibold text-slate-900"
            >
              <Save className="h-3.5 w-3.5" /> Save Template
            </button>
          </div>
        )}
      </section>

      {/* Audit Log */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm p-6">
        <h2
          className="mb-4 text-xl font-bold text-slate-900"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Security &amp; Admin Audit Log
        </h2>
        <div className="space-y-2 text-sm">
          {auditLogs.map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50/50 px-4 py-2.5"
            >
              <div className="min-w-0 flex-1 break-words">
                <span className="font-mono text-sky-700">{log.action}</span>
                <span className="mx-2 text-slate-600">·</span>
                <span className="text-slate-800">{log.summary}</span>
              </div>
              <span className="shrink-0 font-mono text-xs sm:text-sm text-slate-600">
                {log.adminUser?.email || 'system'} ·{' '}
                {new Date(log.createdAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
