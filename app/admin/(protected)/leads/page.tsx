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
import { LEAD_PRIORITIES, LEAD_STATUSES } from '@/lib/leads/schema';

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
      archived: String(showArchived),
    });
    if (search.trim()) params.set('search', search.trim());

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
  }, [page, statusFilter, priorityFilter, showArchived, search]);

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
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FFAA91]">
            [ 03 / LEAD PIPELINE ]
          </p>
          <h1
            className="mt-1 text-2xl font-bold tracking-tight text-white md:text-3xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Leads CRM
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`/api/admin/leads?format=csv&status=${statusFilter}&priority=${priorityFilter}&archived=${showArchived}`}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[#151B3B]/70 px-3.5 py-2 font-mono text-xs text-[#91C9FF] hover:border-[#91C9FF]/50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </a>
          <button
            type="button"
            onClick={loadLeads}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[#151B3B]/70 px-3 py-2 font-mono text-xs text-[#EAE9FF]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--line)] bg-[#151B3B]/55 p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A0A8C8]" />
          <input
            type="text"
            placeholder="Search name, email, org, reference..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            className="w-full rounded-xl border border-[var(--line)] bg-[#090D22]/80 py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-[#7279F7]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="rounded-xl border border-[var(--line)] bg-[#090D22]/80 px-3 py-2 font-mono text-xs text-white"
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
          className="rounded-xl border border-[var(--line)] bg-[#090D22]/80 px-3 py-2 font-mono text-xs text-white"
        >
          <option value="ALL">All Priorities</option>
          {LEAD_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs text-[#A0A8C8]">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => {
              setPage(1);
              setShowArchived(e.target.checked);
            }}
            className="accent-[#7279F7]"
          />
          Include Archived
        </label>
      </div>

      {/* Leads Table */}
      <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[#151B3B]/55">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--line)] bg-[#090D22]/60 font-mono text-[11px] uppercase tracking-wider text-[#A0A8C8]">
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
              {items.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center font-mono text-xs text-[#A0A8C8]"
                  >
                    {loading ? 'Loading leads...' : 'No leads match the current filters.'}
                  </td>
                </tr>
              ) : (
                items.map((lead) => (
                  <tr
                    key={lead.id}
                    onClick={() => openLeadDetail(lead.id)}
                    className="cursor-pointer transition-colors hover:bg-white/[0.03]"
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-white">{lead.name}</p>
                      <p className="font-mono text-xs text-[#A0A8C8]">
                        {lead.email}
                        {lead.organization ? ` · ${lead.organization}` : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-[#EAE9FF]">{lead.projectType}</p>
                      {lead.budgetRange && (
                        <p className="font-mono text-[11px] text-[#91C9FF]">
                          {lead.budgetRange}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-full border border-[#7279F7]/40 bg-[#7279F7]/15 px-2.5 py-0.5 font-mono text-[11px] text-[#C9B9FF]">
                        {lead.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#FFAA91]">
                      {lead.priority}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#A0A8C8]">
                      {lead.lastTouchSource || lead.referrerCategory || 'direct'}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#A0A8C8]">
                      {new Date(lead.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-[var(--line)] px-4 py-3 font-mono text-xs text-[#A0A8C8]">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-[var(--line)] px-3 py-1 disabled:opacity-40"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-[var(--line)] px-3 py-1 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Lead Detail Drawer */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
          <div className="h-full w-full max-w-2xl overflow-y-auto border-l border-[var(--line)] bg-[#090D22] p-6 md:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] pb-4">
              <div>
                <p className="font-mono text-xs text-[#91C9FF]">
                  {selectedLead.submissionReference}
                </p>
                <h2
                  className="mt-1 text-2xl font-bold text-white"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {selectedLead.name}
                </h2>
                <p className="text-sm text-[#A0A8C8]">
                  {selectedLead.email}
                  {selectedLead.organization ? ` · ${selectedLead.organization}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="rounded-lg border border-[var(--line)] p-2 text-[#A0A8C8] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Controls */}
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-[#A0A8C8]">
                  Status
                </label>
                <select
                  disabled={saving}
                  value={selectedLead.status}
                  onChange={(e) =>
                    updateLead(selectedLead.id, { status: e.target.value })
                  }
                  className="w-full rounded-xl border border-[var(--line)] bg-[#151B3B] px-3 py-2 text-xs text-white"
                >
                  {LEAD_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-[#A0A8C8]">
                  Priority
                </label>
                <select
                  disabled={saving}
                  value={selectedLead.priority}
                  onChange={(e) =>
                    updateLead(selectedLead.id, { priority: e.target.value })
                  }
                  className="w-full rounded-xl border border-[var(--line)] bg-[#151B3B] px-3 py-2 text-xs text-white"
                >
                  {LEAD_PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase text-[#A0A8C8]">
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
                  className="w-full rounded-xl border border-[var(--line)] bg-[#151B3B] px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            {/* Inquiry Brief */}
            <div className="mt-5 rounded-2xl border border-[var(--line)] bg-[#151B3B]/55 p-4">
              <div className="mb-3 flex flex-wrap gap-3 font-mono text-[11px] text-[#A0A8C8]">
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
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#EAE9FF]">
                {selectedLead.message}
              </p>
              <div className="mt-3 border-t border-[var(--line)] pt-2 font-mono text-[10px] text-[#A0A8C8]">
                First-touch: {selectedLead.firstTouchSource || 'direct'} · Last-touch:{' '}
                {selectedLead.lastTouchSource || 'direct'} · Privacy ACK:{' '}
                {selectedLead.privacyAcknowledged ? 'Yes' : 'No'}
              </div>
            </div>

            {/* Tags */}
            <div className="mt-5">
              <label className="mb-2 block font-mono text-[10px] uppercase text-[#A0A8C8]">
                Tags
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {parseTags(selectedLead.tagsJson).map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#91C9FF]/40 bg-[#91C9FF]/10 px-2.5 py-1 font-mono text-[11px] text-[#91C9FF]"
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
                    className="rounded-lg border border-[var(--line)] bg-[#151B3B] px-2.5 py-1 font-mono text-xs text-white"
                  />
                  <button
                    type="submit"
                    className="rounded-lg border border-[var(--line)] px-2.5 py-1 font-mono text-xs text-[#EAE9FF]"
                  >
                    Add
                  </button>
                </form>
              </div>
            </div>

            {/* Internal Notes */}
            <div className="mt-6 space-y-3">
              <h3 className="font-mono text-xs uppercase tracking-wider text-[#FFAA91]">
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
                  className="flex-1 rounded-xl border border-[var(--line)] bg-[#151B3B] px-3 py-2 text-sm text-white"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#7279F7] px-4 py-2 text-xs font-semibold text-white"
                >
                  Save Note
                </button>
              </form>

              <div className="space-y-2">
                {selectedLead.notes.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl border border-[var(--line)] bg-[#151B3B]/40 p-3 text-xs"
                  >
                    <p className="text-[#EAE9FF]">{n.content}</p>
                    <p className="mt-1 font-mono text-[10px] text-[#A0A8C8]">
                      {n.author?.name || 'Admin'} ·{' '}
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Activity Timeline */}
            <div className="mt-6 space-y-2">
              <h3 className="font-mono text-xs uppercase tracking-wider text-[#91C9FF]">
                Activity &amp; Delivery Log
              </h3>
              <div className="space-y-1.5 text-xs">
                {selectedLead.activities.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between rounded-lg bg-[#151B3B]/35 px-3 py-2"
                  >
                    <span className="text-[#EAE9FF]">{a.summary}</span>
                    <span className="font-mono text-[10px] text-[#A0A8C8]">
                      {new Date(a.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Danger / Archive Actions */}
            <div className="mt-8 flex items-center justify-between border-t border-[var(--line)] pt-5">
              {selectedLead.archivedAt ? (
                <button
                  type="button"
                  onClick={() => updateLead(selectedLead.id, { archive: false })}
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-4 py-2 font-mono text-xs text-[#91C9FF]"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Restore Lead
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => updateLead(selectedLead.id, { archive: true })}
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-4 py-2 font-mono text-xs text-[#A0A8C8] hover:text-white"
                >
                  <Archive className="h-3.5 w-3.5" /> Archive Lead
                </button>
              )}

              <button
                type="button"
                onClick={() => deleteLead(selectedLead.id)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#FF7E8A]/40 bg-[#FF7E8A]/10 px-4 py-2 font-mono text-xs text-[#FF7E8A]"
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
