'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import {
  Bell,
  BookOpen,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Mail,
  MessageCircle,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { PROSPECT_STATUSES } from '@/lib/prospects/schema';
import {
  extractPhoneForWhatsApp,
  formatWhatsAppPitch,
  generateProposalText,
  parseBudgetMidpointInr,
} from '@/lib/prospects/helpers';
import { AdminTableSkeleton } from '@/components/admin/AdminSkeletons';
import ProspectPlaybookGuide from '@/components/admin/ProspectPlaybookGuide';
import ProspectQualificationPanel from '@/components/admin/ProspectQualificationPanel';

interface ProspectActivity {
  id: string;
  type: string;
  summary: string;
  channel: string | null;
  createdAt: string;
}

interface ProspectItem {
  id: string;
  businessName: string;
  officialWebsite: string;
  normalizedDomain: string;
  niche: string;
  location: string;
  sourceUrl: string | null;
  evidenceDate: string | null;
  verifiedProblem: string;
  decisionMaker: string;
  publicContactRoute: string;
  contactVerificationStatus: string;
  serviceOffer: string;
  leadScore: number;
  scoreBreakdownJson: string;
  estimatedBudget: string;
  confidence: string;
  estimatedHours: string;
  status: string;
  outreachEmailDraft: string | null;
  outreachDmDraft: string | null;
  outreachFollowUpDraft: string | null;
  recipientEmail: string | null;
  lastContactedAt: string | null;
  nextFollowUpAt: string | null;
  lastResponse: string | null;
  nextAction: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
  activities?: ProspectActivity[];
  emails?: {
    id: string;
    type: string;
    toEmail: string;
    subject: string;
    status: string;
    provider: string | null;
    errorMessage: string | null;
    openCount: number;
    firstOpenedAt: string | null;
    lastOpenedAt: string | null;
    scheduledFor: string | null;
    sentAt: string | null;
    createdAt: string;
  }[];
  links?: {
    id: string;
    slug: string;
    targetPath: string;
    clickCount: number;
    lastClickedAt: string | null;
  }[];
}

interface RemindersData {
  dueFollowUps: {
    id: string;
    businessName: string;
    status: string;
    leadScore: number;
    nextFollowUpAt: string | null;
    nextAction: string;
  }[];
  scheduledEmails: {
    id: string;
    toEmail: string;
    subject: string;
    scheduledFor: string | null;
    prospect: { id: string; businessName: string; status: string };
  }[];
  readyForApproval: {
    id: string;
    businessName: string;
    leadScore: number;
    publicContactRoute: string;
  }[];
  emailProviderStatus: {
    provider: string;
    configured: boolean;
    fromAddress: string | null;
    adminNotificationEmail: string | null;
  };
}

interface PipelineStats {
  total: number;
  readyForApproval: number;
  qualified: number;
  contactedOrReplied: number;
  won: number;
  followUpsDue: number;
}

interface ProspectDemographics {
  niches: { niche: string; count: number }[];
  locations: { location: string; count: number }[];
  scoreTiers: { tierA: number; tierB: number; tierC: number; tierD: number };
}

const STATUS_BADGE: Record<string, string> = {
  'Ready for Approval': 'bg-amber-50 text-amber-700 border-amber-200',
  Qualified: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Contacted: 'bg-sky-50 text-sky-700 border-sky-200',
  Replied: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Meeting: 'bg-violet-50 text-violet-700 border-violet-200',
  Proposal: 'bg-purple-50 text-purple-700 border-purple-200',
  Won: 'bg-green-100 text-green-800 border-green-300',
  Lost: 'bg-rose-50 text-rose-700 border-rose-200',
  Deferred: 'bg-slate-100 text-slate-600 border-slate-200',
  Rejected: 'bg-slate-100 text-slate-500 border-slate-200',
  'Do Not Contact': 'bg-red-100 text-red-800 border-red-300',
};

function scoreBadge(score: number) {
  if (score >= 80) return 'bg-emerald-100 text-emerald-800 border-emerald-300';
  if (score >= 65) return 'bg-indigo-50 text-indigo-700 border-indigo-200';
  if (score >= 50) return 'bg-amber-50 text-amber-700 border-amber-200';
  return 'bg-slate-100 text-slate-500 border-slate-200';
}

function buildWhatsAppDirectHref(contactRoute: string, message: string): string {
  const waPhone = extractPhoneForWhatsApp(contactRoute);
  const encoded = encodeURIComponent(message);
  return waPhone ? `https://wa.me/${waPhone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export default function AdminProspectsPage() {
  const [items, setItems] = useState<ProspectItem[]>([]);
  const [stats, setStats] = useState<PipelineStats>({
    total: 0,
    readyForApproval: 0,
    qualified: 0,
    contactedOrReplied: 0,
    won: 0,
    followUpsDue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [nicheFilter, setNicheFilter] = useState('ALL');
  const [locationFilter, setLocationFilter] = useState(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('location') || 'ALL';
    }
    return 'ALL';
  });
  const [minScore, setMinScore] = useState('0');
  const [sortBy, setSortBy] = useState<'newest' | 'updated' | 'score' | 'followup' | 'oldest'>('newest');
  const [datePreset, setDatePreset] = useState<'all' | 'today' | 'yesterday' | '7d' | '30d' | 'custom'>('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [followUpsDueOnly, setFollowUpsDueOnly] = useState(false);
  const [openedOnly, setOpenedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [totalFiltered, setTotalFiltered] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [demographics, setDemographics] = useState<ProspectDemographics | null>(null);
  const [showDemographics, setShowDemographics] = useState(true);
  const [showProposal, setShowProposal] = useState(false);

  const [activeTab, setActiveTab] = useState<'pipeline' | 'reminders' | 'guide'>('pipeline');
  const [reminders, setReminders] = useState<RemindersData | null>(null);
  const [reminderFeedback, setReminderFeedback] = useState('');
  const [runningReminders, setRunningReminders] = useState(false);

  const [selected, setSelected] = useState<ProspectItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Cold email composer state
  const [emailTo, setEmailTo] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [scheduleFollowUp, setScheduleFollowUp] = useState(true);
  const [followUpDays, setFollowUpDays] = useState(4);
  const [followUpBody, setFollowUpBody] = useState('');
  const [trackOpens, setTrackOpens] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [verifyingMx, setVerifyingMx] = useState(false);
  const [emailFeedback, setEmailFeedback] = useState('');

  // Detail editable fields
  const [editStatus, setEditStatus] = useState('');
  const [editFollowUp, setEditFollowUp] = useState('');
  const [editNextAction, setEditNextAction] = useState('');
  const [editLastResponse, setEditLastResponse] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editDecisionMaker, setEditDecisionMaker] = useState('');
  const [editContactRoute, setEditContactRoute] = useState('');

  // Log contact form
  const [contactChannel, setContactChannel] = useState<'email' | 'whatsapp' | 'instagram' | 'linkedin' | 'x' | 'facebook' | 'call' | 'in_person' | 'other'>('email');
  const [contactSummary, setContactSummary] = useState('');
  const [markContacted, setMarkContacted] = useState(true);

  // Add modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newLead, setNewLead] = useState({
    businessName: '',
    officialWebsite: '',
    niche: 'Hospitality',
    location: 'Jaipur',
    verifiedProblem: '',
    decisionMaker: 'UNKNOWN',
    publicContactRoute: 'UNKNOWN',
    serviceOffer: '',
    leadScore: 65,
    estimatedBudget: 'INR 9,000 - 15,000',
    status: 'Qualified',
    nextAction: '',
  });
  const [addError, setAddError] = useState('');

  const resolvePresetDates = (preset: typeof datePreset) => {
    const now = new Date();
    const fmt = (d: Date) => d.toISOString().slice(0, 10);
    if (preset === 'today') return { from: fmt(now), to: fmt(now) };
    if (preset === 'yesterday') {
      const y = new Date(now.getTime() - 86400000);
      return { from: fmt(y), to: fmt(y) };
    }
    if (preset === '7d') {
      const d = new Date(now.getTime() - 6 * 86400000);
      return { from: fmt(d), to: fmt(now) };
    }
    if (preset === '30d') {
      const d = new Date(now.getTime() - 29 * 86400000);
      return { from: fmt(d), to: fmt(now) };
    }
    if (preset === 'custom') return { from: fromDate, to: toDate };
    return { from: '', to: '' };
  };

  const loadProspects = useCallback(async () => {
    setLoading(true);
    const { from, to } = resolvePresetDates(datePreset);
    const params = new URLSearchParams({
      status: statusFilter,
      niche: nicheFilter,
      location: locationFilter,
      minScore,
      sortBy,
      followUpsDue: String(followUpsDueOnly),
      openedOnly: String(openedOnly),
      page: String(page),
      pageSize: String(pageSize),
    });
    if (from) params.set('fromDate', from);
    if (to) params.set('toDate', to);
    if (search.trim()) params.set('search', search.trim());

    try {
      const res = await fetch(`/api/admin/prospects?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setItems(data.items || []);
        if (data.stats) setStats(data.stats);
        if (data.pagination) {
          setTotalFiltered(data.pagination.total ?? 0);
          setTotalPages(data.pagination.totalPages ?? 1);
        }
        if (data.demographics) {
          setDemographics(data.demographics);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, nicheFilter, locationFilter, minScore, sortBy, datePreset, fromDate, toDate, followUpsDueOnly, openedOnly, page, pageSize, search]);

  const loadReminders = useCallback(async () => {
    const res = await fetch('/api/admin/prospects/reminders');
    if (res.ok) {
      setReminders(await res.json());
    }
  }, []);

  useEffect(() => {
    void loadProspects();
    void loadReminders();
  }, [loadProspects, loadReminders]);

  useEffect(() => {
    if (!selected && !showAddModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showAddModal) setShowAddModal(false);
        else if (selected) setSelected(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected, showAddModal]);

  const openDetail = async (id: string) => {
    const res = await fetch(`/api/admin/prospects/${id}`);
    if (!res.ok) return;
    const data = await res.json();
    const p: ProspectItem = data.prospect;
    setSelected(p);
    setEditStatus(p.status);
    setEditFollowUp(p.nextFollowUpAt ? p.nextFollowUpAt.slice(0, 10) : '');
    setEditNextAction(p.nextAction || '');
    setEditLastResponse(p.lastResponse || '');
    setEditNotes(p.notes || '');
    setEditDecisionMaker(p.decisionMaker || '');
    setEditContactRoute(p.publicContactRoute || '');

    // Pre-fill cold email composer
    const emailMatch = (p.recipientEmail || p.publicContactRoute || '').match(
      /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/
    );
    setEmailTo(emailMatch ? emailMatch[0] : '');
    const draft = p.outreachEmailDraft || '';
    const subjMatch = draft.match(/^Subject:\s*(.+)\n+/i);
    setEmailSubject(
      subjMatch ? subjMatch[1].trim() : `Quick mobile observation on ${p.normalizedDomain}`
    );
    setEmailBody(subjMatch ? draft.replace(/^Subject:\s*.+\n+/i, '').trim() : draft);
    setFollowUpBody(p.outreachFollowUpDraft || '');
    setEmailFeedback('');
  };

  const handleVerifyMx = async () => {
    if (!emailTo.trim()) return;
    setVerifyingMx(true);
    setEmailFeedback('');
    try {
      const res = await fetch('/api/admin/prospects/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailTo.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setEmailFeedback(`Error: ${data.error || 'Verification failed'}`);
      } else if (data.hasMx) {
        setEmailFeedback(`MX Verified: ${data.mxRecords.slice(0, 2).join(', ')}`);
      } else {
        setEmailFeedback(`Error: ${data.reason || 'No MX mail server found'}`);
      }
    } finally {
      setVerifyingMx(false);
    }
  };

  const handleMarkBounced = async (emailId: string) => {
    if (!selected) return;
    const res = await fetch(`/api/admin/prospects/${selected.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ emailId }),
    });
    if (res.ok) {
      setEmailFeedback('Marked as bounced/wrong email. Scheduled follow-ups cancelled.');
      await openDetail(selected.id);
      await loadProspects();
      await loadReminders();
    }
  };

  const handleSendColdEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !emailTo.trim() || !emailSubject.trim() || !emailBody.trim()) return;
    setSendingEmail(true);
    setEmailFeedback('');
    try {
      const res = await fetch(`/api/admin/prospects/${selected.id}/send-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: emailTo.trim(),
          subject: emailSubject.trim(),
          body: emailBody.trim(),
          scheduleFollowUpDays: scheduleFollowUp ? followUpDays : 0,
          followUpBody: scheduleFollowUp ? followUpBody.trim() : undefined,
          trackOpens,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setEmailFeedback(`Error: ${data.error || 'Failed to send email'}`);
      } else {
        setEmailFeedback(
          data.scheduledFollowUp
            ? `Email sent! Day-${followUpDays} follow-up scheduled.`
            : 'Email sent successfully!'
        );
        await openDetail(selected.id);
        await loadProspects();
        await loadReminders();
      }
    } finally {
      setSendingEmail(false);
    }
  };

  const runReminderAction = async (action: 'process_followups' | 'send_digest' | 'all') => {
    setRunningReminders(true);
    setReminderFeedback('');
    try {
      const res = await fetch('/api/admin/prospects/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReminderFeedback(`Error: ${data.error || 'Action failed'}`);
      } else {
        setReminderFeedback(
          `Done — Follow-ups sent: ${data.sentFollowUps}, skipped/cancelled: ${data.cancelledFollowUps}, failed: ${data.failedFollowUps}. Digest sent: ${data.digestSent ? 'Yes' : `No (${data.digestError || 'not requested'})`}`
        );
        await loadReminders();
        await loadProspects();
      }
    } finally {
      setRunningReminders(false);
    }
  };

  const quickStatusChange = async (id: string, status: string) => {
    const res = await fetch(`/api/admin/prospects/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await loadProspects();
      if (selected?.id === id) {
        await openDetail(id);
      }
    }
  };

  const saveDetail = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/prospects/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: editStatus,
          nextFollowUpAt: editFollowUp ? `${editFollowUp}T09:00:00.000Z` : null,
          nextAction: editNextAction,
          lastResponse: editLastResponse || null,
          notes: editNotes,
          decisionMaker: editDecisionMaker,
          publicContactRoute: editContactRoute,
        }),
      });
      if (res.ok) {
        await openDetail(selected.id);
        await loadProspects();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleLogContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !contactSummary.trim()) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/prospects/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          logContact: {
            channel: contactChannel,
            summary: contactSummary.trim(),
            markContacted,
          },
        }),
      });
      if (res.ok) {
        setContactSummary('');
        await openDetail(selected.id);
        await loadProspects();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this prospect from the pipeline?')) return;
    const res = await fetch(`/api/admin/prospects/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setSelected(null);
      await loadProspects();
    }
  };

  const handleAddProspect = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError('');
    const res = await fetch('/api/admin/prospects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newLead),
    });
    const data = await res.json();
    if (!res.ok) {
      setAddError(data.error || 'Failed to add prospect');
      return;
    }
    setShowAddModal(false);
    setNewLead({
      businessName: '',
      officialWebsite: '',
      niche: 'Hospitality',
      location: 'Jaipur',
      verifiedProblem: '',
      decisionMaker: 'UNKNOWN',
      publicContactRoute: 'UNKNOWN',
      serviceOffer: '',
      leadScore: 65,
      estimatedBudget: 'INR 15,000 - 25,000',
      status: 'Qualified',
      nextAction: '',
    });
    await loadProspects();
  };

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const parsedBreakdown = (() => {
    if (!selected?.scoreBreakdownJson) return {};
    try {
      return JSON.parse(selected.scoreBreakdownJson) as Record<string, number>;
    } catch {
      return {};
    }
  })();

  return (
    <MotionConfig reducedMotion="user">
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1
            className="text-2xl font-bold tracking-tight text-slate-900"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Client Acquisition Pipeline
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Evidence-backed outbound prospects, audit findings, outreach drafts &amp; follow-up tracking.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Add Prospect
          </button>
          <a
            href="/api/admin/prospects?format=csv"
            download="prospects.csv"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </a>
          <button
            type="button"
            onClick={() => void loadProspects()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* View Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('pipeline')}
          className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
            activeTab === 'pipeline'
              ? 'bg-indigo-600 text-white'
              : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50'
          }`}
        >
          Pipeline ({stats.total})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('reminders')}
          className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
            activeTab === 'reminders'
              ? 'bg-indigo-600 text-white'
              : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50'
          }`}
        >
          <Bell className="h-4 w-4" />
          Reminders &amp; Email Queue
          {(stats.followUpsDue > 0 || (reminders?.scheduledEmails.length || 0) > 0) && (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
              {stats.followUpsDue + (reminders?.scheduledEmails.length || 0)}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('guide')}
          className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
            activeTab === 'guide'
              ? 'bg-indigo-600 text-white'
              : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          How-To Guide &amp; SOP
        </button>
      </div>

      {activeTab === 'guide' && <ProspectPlaybookGuide />}

      {activeTab === 'reminders' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Cold Email Automation &amp; Reminder Controls
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Email Provider:{' '}
                <span className="font-semibold text-slate-900">
                  {reminders?.emailProviderStatus.configured
                    ? `${reminders.emailProviderStatus.provider.toUpperCase()} (${reminders.emailProviderStatus.fromAddress})`
                    : 'Not Configured (set RESEND_API_KEY + EMAIL_FROM or SMTP_* in env)'}
                </span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={runningReminders}
                onClick={() => void runReminderAction('process_followups')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                <Mail className="h-3.5 w-3.5" />
                Process Due Follow-Ups
              </button>
              <button
                type="button"
                disabled={runningReminders}
                onClick={() => void runReminderAction('send_digest')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <Bell className="h-3.5 w-3.5" />
                Send Daily Digest to My Email
              </button>
            </div>
          </div>

          {reminderFeedback && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-xs font-medium text-indigo-900">
              {reminderFeedback}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-bold text-slate-900">
                Manual Follow-Ups Due ({reminders?.dueFollowUps.length || 0})
              </h3>
              <div className="mt-3 space-y-2">
                {(reminders?.dueFollowUps || []).length === 0 ? (
                  <p className="text-xs text-slate-500">No follow-ups due right now.</p>
                ) : (
                  reminders?.dueFollowUps.map((f) => (
                    <div
                      key={f.id}
                      onClick={() => {
                        setActiveTab('pipeline');
                        void openDetail(f.id);
                      }}
                      className="cursor-pointer rounded-lg border border-slate-100 bg-slate-50 p-3 hover:bg-slate-100"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-900">
                        <span>{f.businessName}</span>
                        <span className="font-mono text-amber-700">
                          Due {f.nextFollowUpAt?.slice(0, 10)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{f.nextAction}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-bold text-slate-900">
                Scheduled Cold Follow-Up Emails ({reminders?.scheduledEmails.length || 0})
              </h3>
              <div className="mt-3 space-y-2">
                {(reminders?.scheduledEmails || []).length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No follow-up emails scheduled. Send an approved cold email with auto-follow-up checked to queue one.
                  </p>
                ) : (
                  reminders?.scheduledEmails.map((em) => (
                    <div
                      key={em.id}
                      className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between font-semibold text-slate-900">
                        <span>{em.prospect.businessName}</span>
                        <span className="font-mono text-indigo-700">
                          {em.scheduledFor?.slice(0, 10)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-slate-600">
                        To: {em.toEmail} · {em.subject}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Sticky Drawer Footer */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-3.5">
              <span className="truncate text-xs text-slate-500">
                Status: <strong className="text-slate-800">{editStatus}</strong>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void saveDetail()}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'pipeline' && (
        <>
          {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Total Tracked</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{stats.total}</p>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
          <p className="text-xs font-medium text-amber-700">Ready for Approval</p>
          <p className="mt-1 text-2xl font-bold text-amber-800">{stats.readyForApproval}</p>
        </div>
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
          <p className="text-xs font-medium text-indigo-700">Qualified</p>
          <p className="mt-1 text-2xl font-bold text-indigo-800">{stats.qualified}</p>
        </div>
        <div className="rounded-xl border border-sky-200 bg-sky-50/50 p-4">
          <p className="text-xs font-medium text-sky-700">Active Outreach</p>
          <p className="mt-1 text-2xl font-bold text-sky-800">{stats.contactedOrReplied}</p>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4">
          <p className="text-xs font-medium text-rose-700">Follow-Ups Due</p>
          <p className="mt-1 text-2xl font-bold text-rose-800">{stats.followUpsDue}</p>
        </div>
      </div>

      {/* Quick Filter Chips & Pipeline Value */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            {
              label: 'All',
              active: statusFilter === 'ALL' && !followUpsDueOnly && !openedOnly,
              onClick: () => {
                setStatusFilter('ALL');
                setFollowUpsDueOnly(false);
                setOpenedOnly(false);
              },
            },
            {
              label: 'Ready to Send',
              active: statusFilter === 'Ready for Approval',
              onClick: () => {
                setStatusFilter('Ready for Approval');
                setFollowUpsDueOnly(false);
                setOpenedOnly(false);
              },
            },
            {
              label: 'Opened Emails',
              active: openedOnly,
              onClick: () => {
                setStatusFilter('ALL');
                setFollowUpsDueOnly(false);
                setOpenedOnly(!openedOnly);
              },
            },
            {
              label: 'Follow-Ups Due',
              active: followUpsDueOnly,
              onClick: () => {
                setStatusFilter('ALL');
                setOpenedOnly(false);
                setFollowUpsDueOnly(!followUpsDueOnly);
              },
            },
            {
              label: 'Replied',
              active: statusFilter === 'Replied',
              onClick: () => {
                setStatusFilter('Replied');
                setFollowUpsDueOnly(false);
                setOpenedOnly(false);
              },
            },
          ].map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={chip.onClick}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                chip.active
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
        <div className="text-xs text-slate-600">
          Showing <strong className="font-mono text-slate-900">{totalFiltered}</strong> matching ·{' '}
          Page Pipeline Value:{' '}
          <strong className="font-mono text-slate-900">
            INR{' '}
            {items
              .filter((i) => !['Rejected', 'Lost', 'Deferred', 'Do Not Contact'].includes(i.status))
              .reduce((acc, i) => acc + parseBudgetMidpointInr(i.estimatedBudget), 0)
              .toLocaleString('en-IN')}
          </strong>
        </div>
      </div>

      {/* Pipeline Demographics & Scale Bar */}
      {demographics && (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowDemographics((v) => !v)}
              className="text-left text-xs font-semibold uppercase tracking-wider text-slate-600 hover:text-indigo-700"
            >
              {showDemographics ? '▾' : '▸'} Pipeline Demographics &amp; Volume ({stats.total.toLocaleString()} total prospects)
            </button>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <button
                type="button"
                onClick={() => {
                  setMinScore('80');
                  setPage(1);
                }}
                className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100"
              >
                Tier A (80+): {demographics.scoreTiers.tierA}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMinScore('65');
                  setPage(1);
                }}
                className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-100"
              >
                Tier B (65+): {demographics.scoreTiers.tierB}
              </button>
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-amber-700 ring-1 ring-amber-200">
                Tier C: {demographics.scoreTiers.tierC}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-600">
                Tier D: {demographics.scoreTiers.tierD}
              </span>
            </div>
          </div>

          <AnimatePresence initial={false}>
          {showDemographics && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
            <div className="mt-3 grid gap-3 border-t border-slate-100 pt-3 md:grid-cols-2">
              <div>
                <p className="mb-1.5 font-mono text-[11px] uppercase text-slate-500">
                  Top Locations (click to filter)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {demographics.locations.slice(0, 8).map((loc) => (
                    <button
                      key={loc.location}
                      type="button"
                      onClick={() => {
                        setLocationFilter(locationFilter === loc.location ? 'ALL' : loc.location);
                        setPage(1);
                      }}
                      className={`rounded-lg px-2.5 py-1 font-mono text-xs transition-colors ${
                        locationFilter === loc.location
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-50 text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {loc.location} <span className="opacity-70">({loc.count})</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-1.5 font-mono text-[11px] uppercase text-slate-500">
                  Top Niches (click to filter)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {demographics.niches.slice(0, 8).map((n) => (
                    <button
                      key={n.niche}
                      type="button"
                      onClick={() => {
                        setNicheFilter(nicheFilter === n.niche ? 'ALL' : n.niche);
                        setPage(1);
                      }}
                      className={`rounded-lg px-2.5 py-1 font-mono text-xs transition-colors ${
                        nicheFilter === n.niche
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-50 text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {n.niche} <span className="opacity-70">({n.count})</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            </motion.div>
          )}
          </AnimatePresence>
        </div>
      )}

      {/* Filters */}
      <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-slate-200 bg-white p-4 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
        <div className="relative w-full sm:min-w-[220px] sm:flex-1">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search business, domain, problem, decision-maker..."
            className="w-full rounded-lg border border-slate-200 py-2 pr-3 pl-9 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 sm:w-auto"
        >
          <option value="ALL">All Statuses</option>
          {PROSPECT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={nicheFilter}
          onChange={(e) => {
            setNicheFilter(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 sm:w-auto"
        >
          <option value="ALL">All Niches</option>
          {(demographics?.niches && demographics.niches.length > 0
            ? demographics.niches.map((n) => n.niche)
            : [
                'Hospitality',
                'Coaching',
                'Handicraft/Jewellery',
                'Clinic',
                'Architecture/Interior',
                'Auto Garage',
                'Cafe',
              ]
          ).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
        <select
          value={locationFilter}
          onChange={(e) => {
            setLocationFilter(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 sm:w-auto"
          title="Filter by location"
        >
          <option value="ALL">All Locations</option>
          {(demographics?.locations || []).map((l) => (
            <option key={l.location} value={l.location}>
              {l.location} ({l.count})
            </option>
          ))}
        </select>
        <select
          value={minScore}
          onChange={(e) => {
            setMinScore(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 sm:w-auto"
        >
          <option value="0">Any Score</option>
          <option value="80">Tier A (80+)</option>
          <option value="65">Tier B+ (65+)</option>
          <option value="50">Tier C+ (50+)</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value as typeof sortBy);
            setPage(1);
          }}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 sm:w-auto"
          title="Sort leads"
        >
          <option value="newest">Sort: Newest Added</option>
          <option value="updated">Sort: Recently Updated</option>
          <option value="score">Sort: Highest Score</option>
          <option value="followup">Sort: Next Follow-Up</option>
          <option value="oldest">Sort: Oldest First</option>
        </select>
        <select
          value={datePreset}
          onChange={(e) => {
            setDatePreset(e.target.value as typeof datePreset);
            setPage(1);
          }}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 sm:w-auto"
          title="Filter by date added"
        >
          <option value="all">Date: All Time</option>
          <option value="today">Date: Today</option>
          <option value="yesterday">Date: Yesterday</option>
          <option value="7d">Date: Last 7 Days</option>
          <option value="30d">Date: Last 30 Days</option>
          <option value="custom">Date: Custom Range</option>
        </select>
        {datePreset === 'custom' && (
          <div className="flex items-center gap-1.5">
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700"
              aria-label="From date"
            />
            <span className="text-xs text-slate-400">to</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700"
              aria-label="To date"
            />
          </div>
        )}
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={followUpsDueOnly}
            onChange={(e) => setFollowUpsDueOnly(e.target.checked)}
            className="rounded border-slate-300 text-indigo-600"
          />
          Follow-ups due
        </label>
        {(search || statusFilter !== 'ALL' || nicheFilter !== 'ALL' || locationFilter !== 'ALL' || minScore !== '0' || datePreset !== 'all' || followUpsDueOnly || openedOnly) && (
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setStatusFilter('ALL');
              setNicheFilter('ALL');
              setLocationFilter('ALL');
              setMinScore('0');
              setDatePreset('all');
              setFromDate('');
              setToDate('');
              setFollowUpsDueOnly(false);
              setOpenedOnly(false);
              setPage(1);
            }}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
          >
            Reset
          </button>
        )}
      </div>

      {/* Table */}
      {loading ? (
        <AdminTableSkeleton rows={6} />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Score</th>
                <th className="px-4 py-3">Business &amp; Website</th>
                <th className="px-4 py-3">Niche &amp; Location</th>
                <th className="px-4 py-3">Verified Problem</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Next Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    No prospects match the current filters.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => void openDetail(item.id)}
                    className="cursor-pointer transition-colors hover:bg-slate-50"
                  >
                    <td className="px-4 py-3.5 align-top">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${scoreBadge(item.leadScore)}`}
                      >
                        {item.leadScore}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <p className="font-semibold text-slate-900">{item.businessName}</p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2">
                        <a
                          href={item.officialWebsite}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:underline"
                        >
                          {item.normalizedDomain}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                        {(item.emails || []).some((e) => e.openCount > 0) && (
                          <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                            Opened ({(item.emails || []).reduce((acc, e) => acc + e.openCount, 0)}x)
                          </span>
                        )}
                        {(item.links || []).some((l) => l.clickCount > 0) && (
                          <span className="rounded bg-violet-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-violet-700 ring-1 ring-violet-200">
                            Clicked ({(item.links || []).reduce((acc, l) => acc + l.clickCount, 0)}x)
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 align-top text-xs text-slate-600">
                      <p className="font-medium text-slate-800">{item.niche}</p>
                      <p>{item.location}</p>
                      <p className="mt-1 font-mono text-[10px] text-slate-400">
                        Added {new Date(item.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                      </p>
                    </td>
                    <td className="max-w-xs px-4 py-3.5 align-top text-xs text-slate-600">
                      <p className="line-clamp-2">{item.verifiedProblem}</p>
                    </td>
                    <td className="px-4 py-3.5 align-top" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={item.status}
                        onChange={(e) => void quickStatusChange(item.id, e.target.value)}
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                          STATUS_BADGE[item.status] || 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {PROSPECT_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="max-w-xs px-4 py-3.5 align-top text-xs text-slate-600">
                      <p className="line-clamp-2">{item.nextAction || '—'}</p>
                      {item.nextFollowUpAt && (
                        <p className="mt-1 font-mono text-[11px] text-amber-700">
                          Follow-up: {item.nextFollowUpAt.slice(0, 10)}
                        </p>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Pagination Footer */}
          <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="font-mono">
                Showing{' '}
                <strong className="text-slate-900">
                  {totalFiltered === 0 ? 0 : (page - 1) * pageSize + 1}–
                  {Math.min(page * pageSize, totalFiltered)}
                </strong>{' '}
                of <strong className="text-slate-900">{totalFiltered.toLocaleString()}</strong>
              </span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                aria-label="Rows per page"
                className="rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-700"
              >
                <option value={25}>25 / page</option>
                <option value={50}>50 / page</option>
                <option value={100}>100 / page</option>
                <option value={200}>200 / page</option>
              </select>
            </div>
            <div className="flex items-center gap-2 font-mono">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-slate-600">
                Page {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
        </>
      )}

      {/* Detail Slide-Over Drawer */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs"
          onClick={() => setSelected(null)}
        >
          <div
            className="flex h-[100dvh] w-full max-w-2xl flex-col bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sticky Drawer Header */}
            <div className="flex shrink-0 items-start justify-between border-b border-slate-200 bg-white px-6 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${scoreBadge(selected.leadScore)}`}
                  >
                    {selected.leadScore}/100
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    {selected.niche} · {selected.location}
                  </span>
                </div>
                <h2 className="mt-1.5 text-xl font-bold text-slate-900">{selected.businessName}</h2>
                <a
                  href={selected.officialWebsite}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:underline"
                >
                  {selected.officialWebsite}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleDelete(selected.id)}
                  className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                  title="Delete prospect"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                  aria-label="Close drawer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Drawer Body */}
            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
              <ProspectQualificationPanel
                prospect={selected}
                onUpdated={async () => {
                  await loadProspects();
                  const res = await fetch(`/api/admin/prospects/${selected.id}`);
                  if (res.ok) {
                    const data = (await res.json()) as { prospect: ProspectItem };
                    setSelected(data.prospect);
                  }
                }}
              />

              {/* Evidence & Offer */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
                <p className="font-semibold text-slate-900">
                  Verified Audit Evidence ({selected.evidenceDate || 'N/A'})
                </p>
                <p className="mt-1 text-slate-700">{selected.verifiedProblem}</p>
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3 text-xs text-slate-600">
                  <p>
                    <strong className="text-slate-800">Offer:</strong> {selected.serviceOffer}
                  </p>
                  <p>
                    <strong className="text-slate-800">Est. Budget:</strong> {selected.estimatedBudget} ({selected.confidence})
                  </p>
                  <p>
                    <strong className="text-slate-800">Est. Hours:</strong> {selected.estimatedHours}
                  </p>
                  <p>
                    <strong className="text-slate-800">Contact Status:</strong> {selected.contactVerificationStatus}
                  </p>
                </div>
                {Object.keys(parsedBreakdown).length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-200 pt-3">
                    {Object.entries(parsedBreakdown).map(([k, v]) => (
                      <span
                        key={k}
                        className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] text-slate-700 ring-1 ring-slate-200"
                      >
                        {k}: {v}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Quick Actions: WhatsApp & Proposal Generator */}
              <div className="flex flex-wrap gap-2">
                <a
                  href={buildWhatsAppDirectHref(
                    selected.publicContactRoute,
                    formatWhatsAppPitch({
                      businessName: selected.businessName,
                      outreachDmDraft: selected.outreachDmDraft,
                      outreachEmailDraft: selected.outreachEmailDraft,
                      verifiedProblem: selected.verifiedProblem,
                      trackedSlug: selected.links?.[0]?.slug,
                    })
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  {extractPhoneForWhatsApp(selected.publicContactRoute)
                    ? 'Open WhatsApp Pitch'
                    : 'Direct WhatsApp'}
                </a>
                <button
                  type="button"
                  onClick={() => setShowProposal((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <FileText className="h-3.5 w-3.5 text-indigo-600" />
                  {showProposal ? 'Hide Proposal Scope' : 'Generate Proposal & Scope'}
                </button>
              </div>

              {(selected.links || []).length > 0 && (
                <div className="space-y-2 rounded-xl border border-violet-200 bg-violet-50/50 px-4 py-2.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-semibold text-violet-950">Sample Preview: </span>
                      <a
                        href={`/preview/${selected.links![0].slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-indigo-700 underline"
                      >
                        /preview/{selected.links![0].slug}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          'previewLink',
                          `https://mohitlakhara.vercel.app/preview/${selected.links![0].slug}`
                        )
                      }
                      className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
                    >
                      {copiedKey === 'previewLink' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedKey === 'previewLink' ? 'Copied' : 'Copy Preview'}
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-violet-200/70 pt-2">
                    <div className="min-w-0">
                      <span className="font-semibold text-violet-950">Tracked Portfolio Link: </span>
                      <span className="font-mono text-violet-700">
                        https://mohitlakhara.vercel.app/go/{selected.links![0].slug}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-violet-700 ring-1 ring-violet-200">
                        {selected.links![0].clickCount} clicks
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          copyText(
                            'trackedLink',
                            `https://mohitlakhara.vercel.app/go/${selected.links![0].slug}`
                          )
                        }
                        className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
                      >
                        {copiedKey === 'trackedLink' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        {copiedKey === 'trackedLink' ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {showProposal && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Ready-to-Send Proposal &amp; Scope
                    </h3>
                    <button
                      type="button"
                      onClick={() => copyText('proposal', generateProposalText(selected))}
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
                    >
                      {copiedKey === 'proposal' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedKey === 'proposal' ? 'Copied' : 'Copy Proposal'}
                    </button>
                  </div>
                  <pre className="mt-2 max-h-64 overflow-y-auto whitespace-pre-wrap rounded-lg bg-white p-3 font-sans text-xs leading-relaxed text-slate-700 ring-1 ring-slate-200">
                    {generateProposalText(selected)}
                  </pre>
                </div>
              )}

              {/* Outreach Drafts */}
              {(selected.outreachEmailDraft || selected.outreachDmDraft || selected.outreachFollowUpDraft) && (
                <div className="space-y-3 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
                  <h3 className="text-sm font-semibold text-indigo-950">Outreach Drafts</h3>
                  {selected.outreachDmDraft && (
                    <div className="rounded-lg bg-white p-3 ring-1 ring-emerald-200">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-emerald-800">
                          Cold DM (WhatsApp / IG / LinkedIn)
                        </span>
                        <div className="flex items-center gap-3">
                          <a
                            href={buildWhatsAppDirectHref(
                              selected.publicContactRoute,
                              selected.outreachDmDraft || ''
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                          >
                            <MessageCircle className="h-3 w-3" />
                            WhatsApp
                          </a>
                          <button
                            type="button"
                            onClick={() => copyText('dm', selected.outreachDmDraft || '')}
                            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
                          >
                            {copiedKey === 'dm' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                            {copiedKey === 'dm' ? 'Copied' : 'Copy'}
                          </button>
                        </div>
                      </div>
                      <p className="mt-1.5 whitespace-pre-wrap text-xs text-slate-700">
                        {selected.outreachDmDraft}
                      </p>
                    </div>
                  )}
                  {selected.outreachEmailDraft && (
                    <div className="rounded-lg bg-white p-3 ring-1 ring-indigo-100">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-700">Initial Message</span>
                        <button
                          type="button"
                          onClick={() => copyText('email', selected.outreachEmailDraft || '')}
                          className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
                        >
                          {copiedKey === 'email' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                          {copiedKey === 'email' ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                      <p className="mt-1.5 whitespace-pre-wrap text-xs text-slate-700">
                        {selected.outreachEmailDraft}
                      </p>
                    </div>
                  )}
                  {selected.outreachFollowUpDraft && (
                    <div className="rounded-lg bg-white p-3 ring-1 ring-indigo-100">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-700">Follow-Up Draft</span>
                        <button
                          type="button"
                          onClick={() => copyText('followup', selected.outreachFollowUpDraft || '')}
                          className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
                        >
                          {copiedKey === 'followup' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                          {copiedKey === 'followup' ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                      <p className="mt-1.5 whitespace-pre-wrap text-xs text-slate-700">
                        {selected.outreachFollowUpDraft}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Send Cold Email Automation */}
              <form
                onSubmit={handleSendColdEmail}
                className="space-y-3 rounded-xl border border-sky-200 bg-sky-50/40 p-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 text-sm font-semibold text-sky-950">
                    <Mail className="h-4 w-4 text-sky-600" />
                    Send Cold Email &amp; Schedule Follow-Up
                  </h3>
                  {selected.status === 'Do Not Contact' && (
                    <span className="rounded bg-red-100 px-2 py-0.5 text-[11px] font-semibold text-red-700">
                      Blocked (Do Not Contact)
                    </span>
                  )}
                </div>
                {emailFeedback && (
                  <p
                    className={`rounded-lg px-3 py-2 text-xs font-medium ${
                      emailFeedback.startsWith('Error:')
                        ? 'bg-rose-50 text-rose-700'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {emailFeedback}
                  </p>
                )}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="flex gap-1.5">
                    <input
                      type="email"
                      required
                      value={emailTo}
                      onChange={(e) => setEmailTo(e.target.value)}
                      placeholder="Recipient email (e.g. info@hotel.com)"
                      className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900"
                    />
                    <button
                      type="button"
                      disabled={verifyingMx || !emailTo.trim()}
                      onClick={() => void handleVerifyMx()}
                      className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                      title="Check if email domain has valid MX mail servers"
                    >
                      {verifyingMx ? '...' : 'Verify MX'}
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    placeholder="Email subject"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900"
                  />
                </div>
                <textarea
                  rows={4}
                  required
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  placeholder="Personalized email body..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                />
                <div className="space-y-2 rounded-lg bg-white p-3 ring-1 ring-sky-100">
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-800">
                    <input
                      type="checkbox"
                      checked={trackOpens}
                      onChange={(e) => setTrackOpens(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600"
                    />
                    Track email opens (pixel — keep off for strictest spam filters)
                  </label>
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-800">
                    <input
                      type="checkbox"
                      checked={scheduleFollowUp}
                      onChange={(e) => setScheduleFollowUp(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600"
                    />
                    Auto-schedule follow-up email after
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={followUpDays}
                      onChange={(e) => setFollowUpDays(Number(e.target.value) || 4)}
                      className="w-12 rounded border border-slate-200 px-1.5 py-0.5 text-center text-xs"
                    />
                    days (cancelled automatically if they reply)
                  </label>
                  {scheduleFollowUp && (
                    <textarea
                      rows={2}
                      value={followUpBody}
                      onChange={(e) => setFollowUpBody(e.target.value)}
                      placeholder="Follow-up email body..."
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700"
                    />
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">
                    Sends only when you click Send. Logs delivery &amp; sets status to Contacted.
                  </span>
                  <button
                    type="submit"
                    disabled={sendingEmail || selected.status === 'Do Not Contact'}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-sky-700 disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {sendingEmail ? 'Sending...' : 'Send Approved Email'}
                  </button>
                </div>

                {(selected.emails || []).length > 0 && (
                  <div className="space-y-1.5 border-t border-sky-200 pt-2.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-900">
                      Email Queue &amp; Delivery Log
                    </p>
                    {selected.emails?.map((em) => (
                      <div
                        key={em.id}
                        className="flex items-center justify-between rounded bg-white px-2.5 py-1.5 text-[11px] ring-1 ring-sky-100"
                      >
                        <span className="truncate text-slate-700">
                          <strong>{em.type}</strong> · {em.toEmail} · {em.subject}
                        </span>
                        <span className="ml-2 flex shrink-0 items-center gap-1.5 font-mono text-slate-500">
                          {em.openCount > 0 && (
                            <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                              Opened {em.openCount}x
                            </span>
                          )}
                          <span>
                            {em.status}
                            {em.scheduledFor && em.status === 'scheduled'
                              ? ` (${em.scheduledFor.slice(0, 10)})`
                              : ''}
                          </span>
                          {em.status === 'sent' && (
                            <button
                              type="button"
                              onClick={() => void handleMarkBounced(em.id)}
                              className="rounded border border-rose-200 bg-rose-50 px-1.5 py-0.5 text-[10px] font-medium text-rose-700 hover:bg-rose-100"
                              title="Mark as bounced or wrong email & cancel follow-ups"
                            >
                              Bounced?
                            </button>
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </form>

              {/* Log Outreach Action */}
              <form onSubmit={handleLogContact} className="rounded-xl border border-slate-200 p-4">
                <h3 className="text-sm font-semibold text-slate-900">Log Outreach / Interaction</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  <select
                    value={contactChannel}
                    onChange={(e) => setContactChannel(e.target.value as typeof contactChannel)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800"
                  >
                    <option value="email">Email</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="instagram">Instagram</option>
                    <option value="linkedin">LinkedIn</option>
                    <option value="x">X (Twitter)</option>
                    <option value="facebook">Facebook</option>
                    <option value="call">Phone Call</option>
                    <option value="in_person">In Person</option>
                    <option value="other">Other</option>
                  </select>
                  <input
                    type="text"
                    value={contactSummary}
                    onChange={(e) => setContactSummary(e.target.value)}
                    placeholder={
                      contactChannel === 'whatsapp'
                        ? 'e.g., Sent WhatsApp pitch to +91...'
                        : contactChannel === 'instagram'
                          ? 'e.g., Sent Instagram DM to @handle...'
                          : contactChannel === 'linkedin'
                            ? 'e.g., Sent LinkedIn message...'
                            : contactChannel === 'x'
                              ? 'e.g., Sent X (Twitter) DM...'
                              : contactChannel === 'facebook'
                                ? 'e.g., Messaged Facebook page...'
                                : contactChannel === 'call'
                                  ? 'e.g., Called and spoke with owner...'
                                  : contactChannel === 'in_person'
                                    ? 'e.g., Visited office / met founder...'
                                    : 'e.g., Sent initial outreach...'
                    }
                    className="min-w-[180px] flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900"
                  />
                  <button
                    type="submit"
                    disabled={saving || !contactSummary.trim()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Log
                  </button>
                  {contactChannel === 'whatsapp' && (
                    <a
                      href={buildWhatsAppDirectHref(
                        selected.publicContactRoute,
                        contactSummary.trim() ||
                          formatWhatsAppPitch({
                            businessName: selected.businessName,
                            outreachDmDraft: selected.outreachDmDraft,
                            outreachEmailDraft: selected.outreachEmailDraft,
                            verifiedProblem: selected.verifiedProblem,
                            trackedSlug: selected.links?.[0]?.slug,
                          })
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Send on WhatsApp
                    </a>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[
                    contactChannel === 'whatsapp'
                      ? 'Sent WhatsApp Cold DM'
                      : contactChannel === 'instagram'
                        ? 'Sent Instagram Cold DM'
                        : contactChannel === 'linkedin'
                          ? 'Sent LinkedIn Cold DM'
                          : contactChannel === 'x'
                            ? 'Sent X Cold DM'
                            : contactChannel === 'facebook'
                              ? 'Sent Facebook Page DM'
                              : contactChannel === 'call'
                                ? 'Called — pitched website upgrade'
                                : 'Sent initial outreach',
                    'Sent follow-up',
                    'No response yet',
                    'Replied — interested in sample',
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setContactSummary(preset)}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600 hover:bg-slate-200"
                    >
                      + {preset}
                    </button>
                  ))}
                </div>
                <label className="mt-2 inline-flex items-center gap-2 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={markContacted}
                    onChange={(e) => setMarkContacted(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600"
                  />
                  Automatically set status to &quot;Contacted&quot;
                </label>
              </form>

              {/* Editable Pipeline Fields */}
              <div className="space-y-3 rounded-xl border border-slate-200 p-4">
                <h3 className="text-sm font-semibold text-slate-900">Manage Pipeline Details</h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-600">Status</label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
                    >
                      {PROSPECT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600">Next Follow-Up Date</label>
                    <input
                      type="date"
                      value={editFollowUp}
                      onChange={(e) => setEditFollowUp(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600">Decision-Maker</label>
                    <input
                      type="text"
                      value={editDecisionMaker}
                      onChange={(e) => setEditDecisionMaker(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600">Public Contact Route</label>
                    <input
                      type="text"
                      value={editContactRoute}
                      onChange={(e) => setEditContactRoute(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Next Action</label>
                  <input
                    type="text"
                    value={editNextAction}
                    onChange={(e) => setEditNextAction(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Last Prospect Response</label>
                  <input
                    type="text"
                    value={editLastResponse}
                    onChange={(e) => setEditLastResponse(e.target.value)}
                    placeholder="Record reply summary..."
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Notes</label>
                  <textarea
                    rows={3}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void saveDetail()}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>

              {/* Activity Timeline */}
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Activity &amp; Audit Trail</h3>
                <div className="mt-2 space-y-2">
                  {(selected.activities || []).map((act) => (
                    <div
                      key={act.id}
                      className="flex items-start justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
                    >
                      <span className="text-slate-700">{act.summary}</span>
                      <span className="ml-3 shrink-0 font-mono text-[11px] text-slate-400">
                        {new Date(act.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sticky Drawer Footer */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-3.5">
              <span className="truncate text-xs text-slate-500">
                Status: <strong className="text-slate-800">{editStatus}</strong>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void saveDetail()}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Prospect Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          onClick={() => setShowAddModal(false)}
        >
          <form
            onSubmit={handleAddProspect}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Add Prospect Manually</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {addError && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{addError}</p>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="Business Name"
                value={newLead.businessName}
                onChange={(e) => setNewLead({ ...newLead, businessName: e.target.value })}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="https://example.com"
                value={newLead.officialWebsite}
                onChange={(e) => setNewLead({ ...newLead, officialWebsite: e.target.value })}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Niche (e.g. Hospitality)"
                value={newLead.niche}
                onChange={(e) => setNewLead({ ...newLead, niche: e.target.value })}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Location"
                value={newLead.location}
                onChange={(e) => setNewLead({ ...newLead, location: e.target.value })}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                placeholder="Decision-Maker"
                value={newLead.decisionMaker}
                onChange={(e) => setNewLead({ ...newLead, decisionMaker: e.target.value })}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                placeholder="Contact Route (Email / Phone)"
                value={newLead.publicContactRoute}
                onChange={(e) => setNewLead({ ...newLead, publicContactRoute: e.target.value })}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <textarea
              rows={2}
              placeholder="Verified website problem or buying signal..."
              value={newLead.verifiedProblem}
              onChange={(e) => setNewLead({ ...newLead, verifiedProblem: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Save Prospect
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
    </MotionConfig>
  );
}
