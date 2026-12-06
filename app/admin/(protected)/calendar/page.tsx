'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  ExternalLink,
  ListChecks,
  MessageCircle,
  Phone,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { extractPhoneForWhatsApp } from '@/lib/prospects/helpers';

interface ScheduledProspect {
  id: string;
  businessName: string;
  niche: string;
  location: string;
  status: string;
  publicContactRoute: string;
  verifiedProblem: string;
  serviceOffer: string;
  estimatedBudget: string;
  nextFollowUpAt: string | null;
  nextAction: string;
  notes: string;
  lastContactedAt: string | null;
  links: { slug: string; targetPath: string; clickCount: number }[];
}

interface CandidateProspect {
  id: string;
  businessName: string;
  niche: string;
  location: string;
  publicContactRoute: string;
  status: string;
}

function toIstDateKey(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);
}

function formatIstTime(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(iso));
}

function formatDisplayDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(dt);
}

function formatGoogleCalendarUrl(call: ScheduledProspect): string {
  if (!call.nextFollowUpAt) return 'https://calendar.google.com/calendar/render?action=TEMPLATE';
  const start = new Date(call.nextFollowUpAt);
  const end = new Date(start.getTime() + 30 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const details = [
    `Niche: ${call.niche} (${call.location})`,
    `Contact: ${call.publicContactRoute}`,
    call.nextAction ? `Action: ${call.nextAction}` : '',
  ]
    .filter(Boolean)
    .join('\n');
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `[${call.status}] ${call.businessName}`,
    dates: `${fmt(start)}/${fmt(end)}`,
    details,
    location: call.location || 'Remote',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export default function AdminCalendarPage() {
  const todayKey = useMemo(() => toIstDateKey(new Date()), []);
  const [selectedDay, setSelectedDay] = useState<string>(todayKey);
  const [viewYear, setViewYear] = useState<number>(() => Number(todayKey.slice(0, 4)));
  const [viewMonth, setViewMonth] = useState<number>(() => Number(todayKey.slice(5, 7)) - 1);

  const [items, setItems] = useState<ScheduledProspect[]>([]);
  const [candidates, setCandidates] = useState<CandidateProspect[]>([]);
  const [feedToken, setFeedToken] = useState<string>('');
  const [copiedSync, setCopiedSync] = useState(false);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [outcomeNotes, setOutcomeNotes] = useState<Record<string, string>>({});

  // Quick-schedule modal/panel state
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [formProspectId, setFormProspectId] = useState('');
  const [formDate, setFormDate] = useState(todayKey);
  const [formTime, setFormTime] = useState('11:30');
  const [formPoints, setFormPoints] = useState('');

  const loadCalendar = useCallback(async () => {
    setLoading(true);
    try {
      const mStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
      const res = await fetch(`/api/admin/calendar?month=${mStr}`);
      if (!res.ok) return;
      const data = await res.json();
      setItems(data.items || []);
      setCandidates(data.candidates || []);
      if (data.feedToken) setFeedToken(data.feedToken);
      if (!formProspectId && data.candidates?.length > 0) {
        setFormProspectId(data.candidates[0].id);
      }
    } finally {
      setLoading(false);
    }
  }, [viewYear, viewMonth, formProspectId]);

  useEffect(() => {
    loadCalendar();
  }, [loadCalendar]);

  const itemsByDay = useMemo(() => {
    const map: Record<string, ScheduledProspect[]> = {};
    for (const item of items) {
      if (!item.nextFollowUpAt) continue;
      const key = toIstDateKey(item.nextFollowUpAt);
      if (!map[key]) map[key] = [];
      map[key].push(item);
    }
    return map;
  }, [items]);

  const todayCalls = itemsByDay[todayKey] || [];
  const selectedDayCalls = itemsByDay[selectedDay] || [];
  const overdueCalls = useMemo(
    () =>
      items.filter((i) => i.nextFollowUpAt && toIstDateKey(i.nextFollowUpAt) < todayKey),
    [items, todayKey]
  );

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay(); // 0=Sun
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: (string | null)[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(`${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
    }
    return cells;
  }, [viewYear, viewMonth]);

  const monthTitle = useMemo(
    () =>
      new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(
        new Date(viewYear, viewMonth, 1)
      ),
    [viewYear, viewMonth]
  );

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const handleCompleteCall = async (prospectId: string) => {
    setSavingId(prospectId);
    try {
      const res = await fetch('/api/admin/calendar', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prospectId,
          action: 'complete',
          callOutcome: outcomeNotes[prospectId] || undefined,
        }),
      });
      if (res.ok) {
        await loadCalendar();
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleReschedule = async (prospectId: string, currentIso: string | null, addDays: number) => {
    setSavingId(prospectId);
    try {
      const base = currentIso ? new Date(currentIso) : new Date();
      base.setDate(base.getDate() + addDays);
      const res = await fetch('/api/admin/calendar', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prospectId,
          action: 'schedule',
          nextFollowUpAt: base.toISOString(),
        }),
      });
      if (res.ok) {
        await loadCalendar();
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleClear = async (prospectId: string) => {
    setSavingId(prospectId);
    try {
      const res = await fetch('/api/admin/calendar', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prospectId, action: 'clear' }),
      });
      if (res.ok) {
        await loadCalendar();
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleCreateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formProspectId || !formDate || !formTime) return;
    setSavingId('new');
    try {
      const isoIst = `${formDate}T${formTime}:00+05:30`;
      const res = await fetch('/api/admin/calendar', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prospectId: formProspectId,
          action: 'schedule',
          nextFollowUpAt: new Date(isoIst).toISOString(),
          nextAction: formPoints.trim() || undefined,
        }),
      });
      if (res.ok) {
        setShowScheduleForm(false);
        setFormPoints('');
        setSelectedDay(formDate);
        await loadCalendar();
      }
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Day Tracker &amp; Call Calendar
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Daily outreach schedule, call talking points, and Fri–Sun follow-up calendar (IST).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedDay(todayKey);
              setViewYear(Number(todayKey.slice(0, 4)));
              setViewMonth(Number(todayKey.slice(5, 7)) - 1);
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <CalendarDays className="h-4 w-4 text-indigo-600" />
            Jump to Today
          </button>
          <button
            type="button"
            onClick={() => setShowScheduleForm((prev) => !prev)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Schedule Call
          </button>
          <button
            type="button"
            onClick={() => {
              if (!feedToken || typeof window === 'undefined') return;
              const syncUrl = `${window.location.origin}/api/admin/calendar/ics?token=${feedToken}`;
              navigator.clipboard.writeText(syncUrl);
              setCopiedSync(true);
              setTimeout(() => setCopiedSync(false), 2500);
            }}
            disabled={!feedToken}
            title="Copy iCal subscription URL to paste in Google Calendar (Other calendars -> From URL) or Apple Calendar"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
          >
            {copiedSync ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedSync ? 'Sync URL Copied!' : 'Copy Calendar Sync URL'}
          </button>
          <a
            href={feedToken ? `/api/admin/calendar/ics?token=${feedToken}&download=1` : '/api/admin/calendar/ics?download=1'}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export .ics
          </a>
          <button
            type="button"
            onClick={loadCalendar}
            disabled={loading}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Top KPI Strip */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
            Calls Today ({todayKey})
          </div>
          <div className="mt-1 text-2xl font-bold text-slate-900">{todayCalls.length}</div>
          <p className="mt-0.5 text-xs text-slate-600">
            {todayCalls.reduce((s, c) => s + (c.links?.[0]?.clickCount || 0), 0)} total preview
            clicks on today&apos;s list
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Selected Day ({selectedDay})
          </div>
          <div className="mt-1 text-2xl font-bold text-slate-900">{selectedDayCalls.length}</div>
          <p className="mt-0.5 text-xs text-slate-600">{formatDisplayDate(selectedDay)}</p>
        </div>

        <div
          className={`rounded-xl border p-4 ${
            overdueCalls.length > 0
              ? 'border-rose-200 bg-rose-50/70'
              : 'border-emerald-200 bg-emerald-50/60'
          }`}
        >
          <div
            className={`text-xs font-semibold uppercase tracking-wider ${
              overdueCalls.length > 0 ? 'text-rose-700' : 'text-emerald-700'
            }`}
          >
            Overdue Follow-ups
          </div>
          <div className="mt-1 text-2xl font-bold text-slate-900">{overdueCalls.length}</div>
          <p className="mt-0.5 text-xs text-slate-600">
            {overdueCalls.length > 0 ? 'Reschedule or complete these calls' : 'All caught up'}
          </p>
        </div>
      </div>

      {/* Quick Schedule Form */}
      {showScheduleForm && (
        <form
          onSubmit={handleCreateSchedule}
          className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm"
        >
          <h2 className="text-sm font-semibold text-slate-900">Schedule a Prospect Call (IST)</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Prospect</label>
              <select
                value={formProspectId}
                onChange={(e) => setFormProspectId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900"
              >
                {candidates.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.businessName} ({c.location})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Date</label>
              <input
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Time (IST)</label>
              <input
                type="time"
                value={formTime}
                onChange={(e) => setFormTime(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
            </div>
          </div>
          <div className="mt-3">
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Talking Points (one point per line)
            </label>
            <textarea
              rows={3}
              value={formPoints}
              onChange={(e) => setFormPoints(e.target.value)}
              placeholder="1. Hook: Mention tracked preview click&#10;2. Gap: Mobile speed / WhatsApp booking&#10;3. Ask: 10-min walkthrough"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900"
            />
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowScheduleForm(false)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingId === 'new'}
              className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {savingId === 'new' ? 'Saving...' : 'Save to Calendar'}
            </button>
          </div>
        </form>
      )}

      {/* Main Split: Month Calendar + Day Tracker */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Month Calendar */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900">{monthTitle}</h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => shiftMonth(-1)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => shiftMonth(1)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-500">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1.5">
            {calendarCells.map((key, idx) => {
              if (!key) {
                return <div key={`empty-${idx}`} className="h-14 rounded-lg bg-slate-50/50" />;
              }
              const dayNum = Number(key.slice(8, 10));
              const dayItems = itemsByDay[key] || [];
              const isToday = key === todayKey;
              const isSelected = key === selectedDay;
              const isOverdue = key < todayKey && dayItems.length > 0;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedDay(key)}
                  className={`flex h-14 flex-col items-center justify-between rounded-xl border p-1.5 text-xs transition ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-600/20'
                      : isToday
                        ? 'border-emerald-400 bg-emerald-50/70'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <span
                    className={`font-semibold ${
                      isSelected
                        ? 'text-indigo-700'
                        : isToday
                          ? 'text-emerald-700'
                          : 'text-slate-800'
                    }`}
                  >
                    {dayNum}
                  </span>
                  {dayItems.length > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        isOverdue
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-indigo-600 text-white'
                      }`}
                    >
                      {dayItems.length} {dayItems.length === 1 ? 'call' : 'calls'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {overdueCalls.length > 0 && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50/70 p-3">
              <div className="text-xs font-semibold text-rose-800">
                Overdue Calls ({overdueCalls.length})
              </div>
              <div className="mt-2 space-y-1.5">
                {overdueCalls.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => c.nextFollowUpAt && setSelectedDay(toIstDateKey(c.nextFollowUpAt))}
                    className="flex w-full items-center justify-between rounded-lg bg-white px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-rose-100/50"
                  >
                    <span className="font-medium">{c.businessName}</span>
                    <span className="text-[11px] text-rose-700">
                      {c.nextFollowUpAt ? toIstDateKey(c.nextFollowUpAt) : ''}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Call Objection Playbook */}
          <details className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <summary className="cursor-pointer text-xs font-bold text-slate-800">
              Call Objection Playbook (Jaipur SMBs)
            </summary>
            <div className="mt-2.5 space-y-2.5 text-xs text-slate-700">
              <div className="rounded-lg bg-white p-2.5">
                <div className="font-semibold text-slate-900">
                  &quot;We already use Instagram / Zomato / Justdial&quot;
                </div>
                <p className="mt-0.5 text-slate-600">
                  &quot;Totally fair — those bring discovery, but Zomato takes 25-30% on repeat
                  orders and Instagram hides prices. A fast 1-page site sends regulars straight to
                  your WhatsApp with zero commission.&quot;
                </p>
              </div>
              <div className="rounded-lg bg-white p-2.5">
                <div className="font-semibold text-slate-900">
                  &quot;Send details on WhatsApp, I&apos;ll check later&quot;
                </div>
                <p className="mt-0.5 text-slate-600">
                  &quot;Sending the live preview link right now while we&apos;re on the line — tap
                  it once to see how your brand looks, and let me know if Friday or Saturday works
                  for 5 minutes.&quot;
                </p>
              </div>
              <div className="rounded-lg bg-white p-2.5">
                <div className="font-semibold text-slate-900">
                  &quot;Budget is tight right now&quot;
                </div>
                <p className="mt-0.5 text-slate-600">
                  &quot;No worries — we can start with a clean single-page launch (INR 6,000–7,500
                  one-time, no monthly retainers) and expand later once it pays for itself.&quot;
                </p>
              </div>
            </div>
          </details>
        </section>

        {/* Day Tracker & Talking Points */}
        <section className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-sm">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Day Tracker
              </div>
              <h2 className="text-base font-bold text-slate-900">
                {formatDisplayDate(selectedDay)}
              </h2>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              {selectedDayCalls.length} Scheduled
            </span>
          </div>

          {selectedDayCalls.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <CalendarDays className="mx-auto h-8 w-8 text-slate-400" />
              <p className="mt-2 text-sm font-medium text-slate-700">
                No calls scheduled for {selectedDay}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFormDate(selectedDay);
                  setShowScheduleForm(true);
                }}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Plus className="h-3.5 w-3.5" />
                Schedule a Call Here
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {selectedDayCalls.map((call, idx) => {
                const phone = extractPhoneForWhatsApp(call.publicContactRoute);
                const slug = call.links?.[0]?.slug;
                const clicks = call.links?.[0]?.clickCount ?? 0;
                const points = (call.nextAction || '')
                  .split('\n')
                  .map((l) => l.trim())
                  .filter(Boolean);

                return (
                  <article
                    key={call.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-bold text-white">
                            <Clock className="h-3 w-3" />
                            #{idx + 1} · {call.nextFollowUpAt ? formatIstTime(call.nextFollowUpAt) : ''}
                          </span>
                          <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                            {call.niche} · {call.location}
                          </span>
                          {clicks > 0 && (
                            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                              {clicks} preview {clicks === 1 ? 'click' : 'clicks'}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-2 text-lg font-bold text-slate-900">
                          {call.businessName}
                        </h3>
                        <p className="text-xs text-slate-600">
                          Contact: <span className="font-medium text-slate-800">{call.publicContactRoute}</span> · Budget:{' '}
                          <span className="font-medium text-slate-800">{call.estimatedBudget}</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {phone && (
                          <a
                            href={`tel:+${phone}`}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            Call +{phone}
                          </a>
                        )}
                        <a
                          href={
                            phone
                              ? `https://wa.me/${phone}?text=${encodeURIComponent(
                                  `Hi ${call.businessName} team, Mohit here from Jaipur. Following up quickly on the mobile preview I shared${
                                    slug ? ` (https://mohitlakhara.vercel.app/preview/${slug})` : ''
                                  } — wanted to check if you had a minute to review.`
                                )}`
                              : `https://wa.me/?text=${encodeURIComponent(call.businessName)}`
                          }
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          WhatsApp
                        </a>
                        {call.nextFollowUpAt && (
                          <a
                            href={formatGoogleCalendarUrl(call)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-100"
                          >
                            <CalendarDays className="h-3.5 w-3.5" />
                            Google Calendar
                          </a>
                        )}
                        {slug && (
                          <a
                            href={`/preview/${slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-800 hover:bg-violet-100"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Preview
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Detailed Points to Discuss */}
                    <div className="mt-3.5 rounded-xl border border-amber-200/80 bg-amber-50/50 p-3.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-900">
                        <ListChecks className="h-4 w-4 text-amber-700" />
                        Points to Discuss on Call
                      </div>
                      {points.length > 0 ? (
                        <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-800">
                          {points.map((pt, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-1.5 text-xs text-slate-700">
                          Verified gap: {call.verifiedProblem} | Offer: {call.serviceOffer}
                        </p>
                      )}
                    </div>

                    {/* Call Outcome & Reschedule Controls */}
                    <div className="mt-3.5 flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={outcomeNotes[call.id] || ''}
                        onChange={(e) =>
                          setOutcomeNotes((prev) => ({ ...prev, [call.id]: e.target.value }))
                        }
                        placeholder="Optional call outcome note (e.g., Spoke with owner, asked for WhatsApp deck)..."
                        className="min-w-[200px] flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900"
                      />
                      <button
                        type="button"
                        disabled={savingId === call.id}
                        onClick={() => handleCompleteCall(call.id)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Done
                      </button>
                      <button
                        type="button"
                        disabled={savingId === call.id}
                        onClick={() => handleReschedule(call.id, call.nextFollowUpAt, 1)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        +1 Day
                      </button>
                      <button
                        type="button"
                        disabled={savingId === call.id}
                        onClick={() => handleReschedule(call.id, call.nextFollowUpAt, 6)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Next Fri
                      </button>
                      <button
                        type="button"
                        disabled={savingId === call.id}
                        onClick={() => handleClear(call.id)}
                        title="Remove from calendar"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                      <Link
                        href="/admin/prospects"
                        className="text-xs font-medium text-indigo-600 hover:underline"
                      >
                        Pipeline
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
