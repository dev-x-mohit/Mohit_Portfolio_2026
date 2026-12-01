'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Archive,
  Download,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { LEAD_PRIORITIES, LEAD_STATUSES, PROJECT_TYPES } from '@/lib/leads/schema';
import { AdminTableSkeleton } from '@/components/admin/AdminSkeletons';

interface LeadSummary {
  id: string;
  submissionReference: string;
  name: string;
  email: string;
  organization: string | null;
  projectType: string;
  budgetRange: string | null;
  timeline: string | null;
  status: string;
  priority: string;
  tagsJson: string;
  followUpAt: string | null;
  firstTouchSource: string | null;
  lastTouchSource: string | null;
  lastTouchCampaign: string | null;
  referrerCategory: string | null;
  needsManualReview: boolean;
  archivedAt: string | null;
  createdAt: string;
}

interface LeadDetail extends LeadSummary {
  message: string;
  preferredContactMethod: string | null;
  privacyAcknowledged: boolean;
  privacyAcknowledgedAt: string | null;
  landingPage: string | null;
  notes: {
    id: string;
    content: string;
    createdAt: string;
    author: { name: string } | null;
  }[];
  activities: {
    id: string;
    type: string;
    summary: string;
    createdAt: string;
  }[];
  emailDeliveries: {
    id: string;
    templateKey: string;
    status: string;
    errorMessage: string | null;
    createdAt: string;
  }[];
}

export default function AdminLeadsPage() {
  const [items, setItems] = useState<LeadSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [projectTypeFilter, setProjectTypeFilter] = useState('ALL');
  const [tagFilter, setTagFilter] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [selectedLead, setSelectedLead] = useState<LeadDetail | null>(null);
  const [noteText, setNoteText] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);

  const loadLeads = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      page: String(page),
      pageSize: '15',
      status: statusFilter,
      priority: priorityFilter,
      projectType: projectTypeFilter,
      archived: String(showArchived),
    });
    if (search.trim()) params.set('search', search.trim());
    if (tagFilter.trim()) params.set('tag', tagFilter.trim());

    try {
      const res = await fetch(`/api/admin/leads?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setItems(json.items || []);
        setTotalPages(json.pagination?.totalPages || 1);
      }
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, priorityFilter, projectTypeFilter, tagFilter, showArchived, search]);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  const openLeadDetail = async (id: string) => {
    const res = await fetch(`/api/admin/leads/${id}`);
    if (res.ok) {
      const json = await res.json();
      setSelectedLead(json.lead);
    }
  };

  const updateLead = async (
    id: string,
    payload: Record<string, unknown>
  ) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/leads/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        await openLeadDetail(id);
        await loadLeads();
      }
    } finally {
      setSaving(false);
    }
  };

  const deleteLead = async (id: string) => {
    if (!window.confirm('Permanently delete this lead and all its notes? This cannot be undone.')) {
      return;
    }
    const res = await fetch(`/api/admin/leads/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setSelectedLead(null);
      loadLeads();
    }
  };

  const parseTags = (raw: string): string[] => {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-mono text-sm uppercase tracking-[0.2em] text-indigo-600">
            [ 03 / LEAD PIPELINE ]
          </p>
          <h1
            className="mt-1 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Leads CRM
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`/api/admin/leads?format=csv&status=${statusFilter}&priority=${priorityFilter}&archived=${showArchived}`}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white shadow-sm px-3.5 py-2 font-mono text-sm text-sky-700 hover:border-indigo-300"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </a>
          <button
            type="button"
            onClick={loadLeads}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white shadow-sm px-3 py-2 font-mono text-sm text-slate-800"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex sm:flex-wrap sm:items-center">
        <div className="relative w-full sm:min-w-[220px] sm:flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600" />
          <input
            type="text"
            placeholder="Search name, email, org, reference..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 sm:w-auto"
        >
          <option value="ALL">All Statuses</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => {
            setPage(1);
            setPriorityFilter(e.target.value);
          }}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 sm:w-auto"
        >
          <option value="ALL">All Priorities</option>
          {LEAD_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select
          value={projectTypeFilter}
          onChange={(e) => {
            setPage(1);
            setProjectTypeFilter(e.target.value);
          }}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 sm:w-auto"
        >
          <option value="ALL">All Types</option>
          <option value="General Inquiry">General Inquiry</option>
          {PROJECT_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Filter by tag..."
          value={tagFilter}
          onChange={(e) => {
            setPage(1);
            setTagFilter(e.target.value);
          }}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 outline-none focus:border-indigo-500 sm:w-36"
        />

        <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-sm text-slate-600">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => {
              setPage(1);
              setShowArchived(e.target.checked);
            }}
            className="accent-indigo-600"
          />
          Include Archived
        </label>
      </div>

      {/* Leads List (Mobile Cards + Desktop Table) */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Mobile Card View */}
        <div className="divide-y divide-slate-200 md:hidden">
          {loading && items.length === 0 ? (
            <div className="space-y-3 p-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="h-24 animate-pulse rounded-xl bg-slate-100" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="px-4 py-10 text-center font-mono text-sm text-slate-600">
              No leads match the current filters.
            </div>
          ) : (
            items.map((lead) => (
              <button
                key={lead.id}
                type="button"
                onClick={() => openLeadDetail(lead.id)}
                className="block w-full p-4 text-left transition-colors hover:bg-slate-50"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">{lead.name}</p>
                    <p className="truncate font-mono text-xs text-slate-600">{lead.email}</p>
                  </div>
                  <span className="shrink-0 rounded-full border border-[#7279F7]/40 bg-indigo-50 px-2.5 py-0.5 font-mono text-xs text-violet-700">
                    {lead.status}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-slate-600">
                  <span className="text-slate-800">{lead.projectType}</span>
                  {lead.budgetRange && <span className="text-sky-700">{lead.budgetRange}</span>}
                  <span className="text-indigo-600">{lead.priority}</span>
                  <span>{lead.lastTouchSource || lead.referrerCategory || 'direct'}</span>
                  <span>{new Date(lead.createdAt).toLocaleDateString()}</span>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 font-mono text-sm uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-4 py-3">Lead</th>
                <th className="px-4 py-3">Project</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Attribution</th>
                <th className="px-4 py-3">Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {loading && items.length === 0 ? (
                <AdminTableSkeleton rows={6} cols={6} />
              ) : items.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center font-mono text-sm text-slate-600"
                  >
                    No leads match the current filters.
                  </td>
                </tr>
              ) : (
                items.map((lead) => (
                  <tr
                    key={lead.id}
                    onClick={() => openLeadDetail(lead.id)}
                    className="cursor-pointer transition-colors hover:bg-slate-50"
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">{lead.name}</p>
                      <p className="font-mono text-sm text-slate-600">
                        {lead.email}
                        {lead.organization ? ` · ${lead.organization}` : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-slate-800">{lead.projectType}</p>
                      {lead.budgetRange && (
                        <p className="font-mono text-sm text-sky-700">
                          {lead.budgetRange}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-full border border-[#7279F7]/40 bg-indigo-50 px-2.5 py-0.5 font-mono text-sm text-violet-700">
                        {lead.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-sm text-indigo-600">
                      {lead.priority}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-sm text-slate-600">
                      {lead.lastTouchSource || lead.referrerCategory || 'direct'}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-sm text-slate-600">
                      {new Date(lead.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 font-mono text-sm text-slate-600">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-200 px-3 py-1 disabled:opacity-40"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-slate-200 px-3 py-1 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Lead Detail Drawer */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-sm">
          <div className="h-full w-full max-w-2xl overflow-y-auto border-l border-slate-200 bg-slate-50 p-4 sm:p-6 md:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="min-w-0">
                <p className="font-mono text-sm text-sky-700">
                  {selectedLead.submissionReference}
                </p>
                <h2
                  className="mt-1 break-words text-2xl font-bold text-slate-900 sm:text-3xl"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {selectedLead.name}
                </h2>
                <p className="break-all text-sm text-slate-600">
                  {selectedLead.email}
                  {selectedLead.organization ? ` · ${selectedLead.organization}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="shrink-0 rounded-lg border border-slate-200 p-2 text-slate-600 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Controls */}
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-mono text-sm uppercase text-slate-600">
                  Status
                </label>
                <select
                  disabled={saving}
                  value={selectedLead.status}
                  onChange={(e) =>
                    updateLead(selectedLead.id, { status: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  {LEAD_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-mono text-sm uppercase text-slate-600">
                  Priority
                </label>
                <select
                  disabled={saving}
                  value={selectedLead.priority}
                  onChange={(e) =>
                    updateLead(selectedLead.id, { priority: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  {LEAD_PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-mono text-sm uppercase text-slate-600">
                  Follow-Up Date
                </label>
                <input
                  type="date"
                  value={
                    selectedLead.followUpAt
                      ? selectedLead.followUpAt.slice(0, 10)
                      : ''
                  }
                  onChange={(e) =>
                    updateLead(selectedLead.id, {
                      followUpAt: e.target.value
                        ? new Date(e.target.value).toISOString()
                        : null,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                />
              </div>
            </div>

            {/* Inquiry Brief */}
            <div className="mt-5 rounded-2xl border border-slate-200 bg-white shadow-sm p-4">
              <div className="mb-3 flex flex-wrap gap-3 font-mono text-sm text-slate-600">
                <span>Type: {selectedLead.projectType}</span>
                {selectedLead.budgetRange && (
                  <span>· Budget: {selectedLead.budgetRange}</span>
                )}
                {selectedLead.timeline && (
                  <span>· Timeline: {selectedLead.timeline}</span>
                )}
                {selectedLead.preferredContactMethod && (
                  <span>· Via: {selectedLead.preferredContactMethod}</span>
                )}
              </div>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
                {selectedLead.message}
              </p>
              <div className="mt-3 border-t border-slate-200 pt-2 font-mono text-sm text-slate-600">
                First-touch: {selectedLead.firstTouchSource || 'direct'} · Last-touch:{' '}
                {selectedLead.lastTouchSource || 'direct'} · Privacy ACK:{' '}
                {selectedLead.privacyAcknowledged ? 'Yes' : 'No'}
              </div>
            </div>

            {/* Tags */}
            <div className="mt-5">
              <label className="mb-2 block font-mono text-sm uppercase text-slate-600">
                Tags
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {parseTags(selectedLead.tagsJson).map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#91C9FF]/40 bg-[#91C9FF]/10 px-2.5 py-1 font-mono text-sm text-sky-700"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() =>
                        updateLead(selectedLead.id, {
                          tags: parseTags(selectedLead.tagsJson).filter(
                            (t) => t !== tag
                          ),
                        })
                      }
                    >
                      ×
                    </button>
                  </span>
                ))}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!tagInput.trim()) return;
                    const next = Array.from(
                      new Set([...parseTags(selectedLead.tagsJson), tagInput.trim()])
                    );
                    setTagInput('');
                    updateLead(selectedLead.id, { tags: next });
                  }}
                  className="inline-flex gap-1.5"
                >
                  <input
                    type="text"
                    placeholder="Add tag..."
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-sm text-slate-900"
                  />
                  <button
                    type="submit"
                    className="rounded-lg border border-slate-200 px-2.5 py-1 font-mono text-sm text-slate-800"
                  >
                    Add
                  </button>
                </form>
              </div>
            </div>

            {/* Internal Notes */}
            <div className="mt-6 space-y-3">
              <h3 className="font-mono text-sm uppercase tracking-wider text-indigo-600">
                Internal Notes
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!noteText.trim()) return;
                  const txt = noteText.trim();
                  setNoteText('');
                  updateLead(selectedLead.id, { note: txt });
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  placeholder="Add a private note..."
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#7279F7] px-4 py-2 text-sm font-semibold text-slate-900"
                >
                  Save Note
                </button>
              </form>

              <div className="space-y-2">
                {selectedLead.notes.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl border border-slate-200 bg-slate-200 p-3 text-sm"
                  >
                    <p className="text-slate-800">{n.content}</p>
                    <p className="mt-1 font-mono text-sm text-slate-600">
                      {n.author?.name || 'Admin'} ·{' '}
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Activity Timeline */}
            <div className="mt-6 space-y-2">
              <h3 className="font-mono text-sm uppercase tracking-wider text-sky-700">
                Activity &amp; Delivery Log
              </h3>
              <div className="space-y-1.5 text-sm">
                {selectedLead.activities.map((a) => (
                  <div
                    key={a.id}
                    className="flex flex-col gap-1 rounded-lg bg-white/60 px-3 py-2 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <span className="break-words text-slate-800">{a.summary}</span>
                    <span className="shrink-0 font-mono text-xs sm:text-sm text-slate-600">
                      {new Date(a.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Danger / Archive Actions */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
              {selectedLead.archivedAt ? (
                <button
                  type="button"
                  onClick={() => updateLead(selectedLead.id, { archive: false })}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 font-mono text-sm text-sky-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Restore Lead
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => updateLead(selectedLead.id, { archive: true })}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 font-mono text-sm text-slate-600 hover:text-slate-900"
                >
                  <Archive className="h-3.5 w-3.5" /> Archive Lead
                </button>
              )}

              <button
                type="button"
                onClick={() => deleteLead(selectedLead.id)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#FF7E8A]/40 bg-[#FF7E8A]/10 px-4 py-2 font-mono text-sm text-rose-700"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
