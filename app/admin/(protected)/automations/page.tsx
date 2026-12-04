'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  Mail,
  Play,
  Plus,
  RefreshCw,
  RotateCw,
  Trash2,
  X,
} from 'lucide-react';
import { AdminCardGridSkeleton } from '@/components/admin/AdminSkeletons';

interface WorkflowRow {
  id: string;
  name: string;
  description: string | null;
  triggerEvent: string;
  conditionsJson: string;
  actionsJson: string;
  enabled: boolean;
  maxRetries: number;
  isSystemDefault: boolean;
  lastRunAt: string | null;
  lastStatus: string | null;
  successCount: number;
  failureCount: number;
}

interface ExecutionRow {
  id: string;
  workflowId: string;
  triggerEvent: string;
  status: string;
  attempts: number;
  maxAttempts: number;
  errorMessage: string | null;
  actionResultsJson: string;
  createdAt: string;
  workflow: { name: string };
  lead: { name: string; submissionReference: string } | null;
}

interface DeliveryRow {
  id: string;
  templateKey: string;
  recipientEmail: string;
  subject: string;
  provider: string;
  status: string;
  attempts: number;
  errorMessage: string | null;
  createdAt: string;
}

interface ProspectEmailRow {
  id: string;
  prospectId: string;
  type: string;
  toEmail: string;
  subject: string;
  status: string;
  provider: string | null;
  errorMessage: string | null;
  openCount: number;
  lastOpenedAt: string | null;
  scheduledFor: string | null;
  sentAt: string | null;
  createdAt: string;
  prospect: { id: string; businessName: string; status: string };
}

export default function AdminAutomationsPage() {
  const [workflows, setWorkflows] = useState<WorkflowRow[]>([]);
  const [executions, setExecutions] = useState<ExecutionRow[]>([]);
  const [deliveries, setDeliveries] = useState<DeliveryRow[]>([]);
  const [prospectEmails, setProspectEmails] = useState<ProspectEmailRow[]>([]);
  const [dueFollowUpsCount, setDueFollowUpsCount] = useState(0);
  const [emailConfigured, setEmailConfigured] = useState(false);
  const [loading, setLoading] = useState(true);
  const [runningReminder, setRunningReminder] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newTrigger, setNewTrigger] = useState<'contact_submitted' | 'lead_status_changed'>('contact_submitted');
  const [condField, setCondField] = useState<'projectType' | 'budgetRange' | 'campaignSource' | 'leadStatus'>('projectType');
  const [condValue, setCondValue] = useState('');
  const [actionType, setActionType] = useState<'assign_priority' | 'add_tag' | 'send_webhook' | 'flag_manual_review'>('add_tag');
  const [actionValue, setActionValue] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/automations');
      if (res.ok) {
        const json = await res.json();
        setWorkflows(json.workflows || []);
        setExecutions(json.executions || []);
        setDeliveries(json.deliveries || []);
        setProspectEmails(json.prospectEmails || []);
        setDueFollowUpsCount(Number(json.dueFollowUpsCount || 0));
        setEmailConfigured(Boolean(json.emailStatus?.configured));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const runProspectReminders = async (action: 'process_followups' | 'send_digest') => {
    setRunningReminder(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/prospects/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || 'Reminder action failed');
      } else {
        setFeedback(
          action === 'process_followups'
            ? `Follow-ups processed — sent: ${data.sentFollowUps}, cancelled: ${data.cancelledFollowUps}, failed: ${data.failedFollowUps}`
            : data.digestSent
              ? 'Daily pipeline reminder digest sent to your notification email.'
              : `Digest not sent: ${data.digestError || 'check email configuration'}`
        );
        await load();
      }
    } finally {
      setRunningReminder(false);
    }
  };

  const markProspectEmailBounced = async (prospectId: string, emailId: string) => {
    setFeedback(null);
    const res = await fetch(`/api/admin/prospects/${prospectId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ emailId }),
    });
    if (res.ok) {
      setFeedback('Marked email as bounced and cancelled any scheduled follow-ups.');
      await load();
    }
  };

  const toggleWorkflow = async (wf: WorkflowRow) => {
    await fetch(`/api/admin/automations/${wf.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: !wf.enabled }),
    });
    load();
  };

  const testWorkflow = async (wf: WorkflowRow) => {
    setFeedback(null);
    const res = await fetch(`/api/admin/automations/${wf.id}/test`, { method: 'POST' });
    const json = await res.json();
    if (!res.ok) {
      setFeedback(json.error || 'Test failed');
    } else {
      setFeedback(
        `Tested "${wf.name}" on ${json.leadReference}: status = ${json.execution?.status}`
      );
      load();
    }
  };

  const deleteWorkflow = async (wf: WorkflowRow) => {
    const res = await fetch(`/api/admin/automations/${wf.id}`, { method: 'DELETE' });
    if (res.ok) load();
  };

  const retryExecution = async (execId: string) => {
    const res = await fetch(`/api/admin/executions/${execId}/retry`, { method: 'POST' });
    if (res.ok) {
      setFeedback(`Retried execution ${execId}`);
      load();
    }
  };

  const processOutboxNow = async () => {
    const res = await fetch('/api/internal/outbox/process', { method: 'POST' });
    const json = await res.json();
    if (res.ok) {
      setFeedback(`Outbox processed: ${json.processed} completed, ${json.failed} failed`);
      load();
    }
  };

  const createWorkflow = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const conditions = condValue.trim()
      ? [{ field: condField, operator: 'contains', value: condValue.trim() }]
      : [];

    const action: Record<string, unknown> = { type: actionType };
    if (actionType === 'assign_priority') action.priority = actionValue || 'High';
    if (actionType === 'add_tag') action.tag = actionValue || 'vip';
    if (actionType === 'send_webhook') action.webhookUrl = actionValue;

    const res = await fetch('/api/admin/automations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newName,
        description: newDesc,
        triggerEvent: newTrigger,
        conditions,
        actions: [action],
        enabled: true,
        maxRetries: 3,
      }),
    });

    const json = await res.json();
    if (!res.ok) {
      setFeedback(json.error || 'Failed to create workflow');
      return;
    }

    setShowCreate(false);
    setNewName('');
    setNewDesc('');
    setCondValue('');
    setActionValue('');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-mono text-sm uppercase tracking-[0.2em] text-violet-700">
            [ 04 / WORKFLOW ENGINE ]
          </p>
          <h1
            className="mt-1 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Automations &amp; Delivery
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={processOutboxNow}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white shadow-sm px-3.5 py-2 font-mono text-sm text-sky-700"
          >
            <RotateCw className="h-3.5 w-3.5" /> Run Outbox Queue
          </button>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 font-mono text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Plus className="h-3.5 w-3.5" /> New Workflow
          </button>
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white shadow-sm px-3 py-2 font-mono text-sm text-slate-800"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {!emailConfigured && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-900">
          Email provider is currently <strong>unconfigured</strong> (missing{' '}
          <code>RESEND_API_KEY</code> / <code>EMAIL_FROM</code>). Leads are safely
          persisted, and email actions will be marked failed until credentials are
          configured.
        </div>
      )}

      {feedback && (
        <div className="rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 font-mono text-sm text-sky-700">
          {feedback}
        </div>
      )}

      {/* Workflows List */}
      <section className="space-y-3">
        <h2 className="font-mono text-sm uppercase tracking-wider text-slate-600">
          Configured Workflows
        </h2>
        {loading && workflows.length === 0 ? (
          <AdminCardGridSkeleton count={4} columnsClass="md:grid-cols-2" heightClass="h-36" />
        ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {workflows.map((wf) => (
            <div
              key={wf.id}
              className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="break-words font-semibold text-slate-900">{wf.name}</h3>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-sm ${
                        wf.enabled
                          ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                          : 'bg-white/10 text-slate-600'
                      }`}
                    >
                      {wf.enabled ? 'ENABLED' : 'DISABLED'}
                    </span>
                  </div>
                  {wf.description && (
                    <p className="mt-1 text-sm text-slate-600">{wf.description}</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => toggleWorkflow(wf)}
                  className="rounded-lg border border-slate-200 px-2.5 py-1 font-mono text-sm text-slate-800 hover:border-[#7279F7]"
                >
                  {wf.enabled ? 'Disable' : 'Enable'}
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3 font-mono text-sm text-slate-600">
                <span className="text-sky-700">Trigger: {wf.triggerEvent}</span>
                <span>· Success: {wf.successCount}</span>
                <span>· Failed: {wf.failureCount}</span>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3">
                <button
                  type="button"
                  onClick={() => testWorkflow(wf)}
                  className="inline-flex items-center gap-1.5 font-mono text-sm text-indigo-600 hover:underline"
                >
                  <Play className="h-3 w-3" /> Test on Latest Lead
                </button>
                {!wf.isSystemDefault && (
                  <button
                    type="button"
                    onClick={() => deleteWorkflow(wf)}
                    className="inline-flex items-center gap-1 font-mono text-sm text-rose-700"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
        )}
      </section>

      {/* Execution History */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm p-5">
        <h2
          className="mb-4 text-xl font-bold text-slate-900"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Execution History
        </h2>
        {executions.length === 0 ? (
          <p className="py-8 text-center font-mono text-sm text-slate-600">
            No workflow executions recorded yet.
          </p>
        ) : (
          <>
            {/* Mobile Execution Cards */}
            <div className="space-y-3 md:hidden">
              {executions.map((ex) => (
                <div
                  key={ex.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">{ex.workflow?.name}</p>
                      <p className="font-mono text-xs text-sky-700">
                        {ex.lead?.submissionReference || '—'} · {ex.attempts}/{ex.maxAttempts} attempts
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-xs ${
                        ex.status === 'succeeded'
                          ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                          : ex.status === 'failed'
                            ? 'bg-rose-50 border border-rose-200 text-rose-700'
                            : 'bg-amber-500/15 text-amber-700'
                      }`}
                    >
                      {ex.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="mt-2 break-words text-xs text-slate-600">
                    {ex.errorMessage || 'Completed cleanly'}
                  </p>
                  {ex.status !== 'succeeded' && (
                    <button
                      type="button"
                      onClick={() => retryExecution(ex.id)}
                      className="mt-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs text-indigo-600"
                    >
                      Retry
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Desktop Execution Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 font-mono text-sm uppercase text-slate-600">
                <tr>
                  <th className="py-2 pr-4">Workflow</th>
                  <th className="py-2 pr-4">Lead</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Attempts</th>
                  <th className="py-2 pr-4">Detail</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {executions.map((ex) => (
                  <tr key={ex.id}>
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      {ex.workflow?.name}
                    </td>
                    <td className="py-3 pr-4 font-mono text-sky-700">
                      {ex.lead?.submissionReference || '—'}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-sm ${
                          ex.status === 'succeeded'
                            ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                            : ex.status === 'failed'
                              ? 'bg-rose-50 border border-rose-200 text-rose-700'
                              : 'bg-amber-500/15 text-amber-700'
                        }`}
                      >
                        {ex.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-mono text-slate-600">
                      {ex.attempts}/{ex.maxAttempts}
                    </td>
                    <td className="max-w-xs truncate py-3 pr-4 text-slate-600">
                      {ex.errorMessage || 'Completed cleanly'}
                    </td>
                    <td className="py-3">
                      {ex.status !== 'succeeded' && (
                        <button
                          type="button"
                          onClick={() => retryExecution(ex.id)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 font-mono text-sm text-indigo-600"
                        >
                          Retry
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </section>

      {/* Outbound Cold Email & Follow-Up Delivery Log */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              className="text-xl font-bold text-slate-900"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Outbound Cold Email &amp; Follow-Up Delivery
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Sent: {prospectEmails.filter((e) => e.status === 'sent').length} · Scheduled:{' '}
              {prospectEmails.filter((e) => e.status === 'scheduled').length} · Opened:{' '}
              {prospectEmails.filter((e) => e.openCount > 0).length} · Bounced/Failed:{' '}
              {prospectEmails.filter((e) => e.status === 'bounced' || e.status === 'failed').length} ·
              Manual Follow-ups Due: {dueFollowUpsCount}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={runningReminder}
              onClick={() => void runProspectReminders('process_followups')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Mail className="h-3.5 w-3.5" />
              Process Due Follow-Ups
            </button>
            <button
              type="button"
              disabled={runningReminder}
              onClick={() => void runProspectReminders('send_digest')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <Bell className="h-3.5 w-3.5" />
              Send Daily Digest
            </button>
            <Link
              href="/admin/prospects"
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
            >
              Open Client Pipeline
            </Link>
          </div>
        </div>
        {prospectEmails.length === 0 ? (
          <p className="py-6 text-center font-mono text-sm text-slate-600">
            No outbound prospect emails sent or scheduled yet.
          </p>
        ) : (
          <div className="space-y-2 text-sm">
            {prospectEmails.map((em) => (
              <div
                key={em.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="break-words font-medium text-slate-900">
                    {em.prospect.businessName} — {em.subject}
                  </p>
                  <p className="break-all font-mono text-xs text-slate-600">
                    {em.type} → {em.toEmail} · Provider: {em.provider || 'queued'}
                    {em.scheduledFor && em.status === 'scheduled'
                      ? ` · Scheduled for ${em.scheduledFor.slice(0, 10)}`
                      : ''}
                  </p>
                  {em.errorMessage && (
                    <p className="mt-0.5 break-words font-mono text-xs text-rose-700">
                      {em.errorMessage}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {em.openCount > 0 && (
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-700">
                      OPENED {em.openCount}x
                    </span>
                  )}
                  <span
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-xs ${
                      em.status === 'sent'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : em.status === 'scheduled'
                          ? 'border-sky-200 bg-sky-50 text-sky-700'
                          : em.status === 'cancelled'
                            ? 'border-slate-200 bg-slate-100 text-slate-600'
                            : 'border-rose-200 bg-rose-50 text-rose-700'
                    }`}
                  >
                    {em.status.toUpperCase()}
                  </span>
                  {em.status === 'sent' && (
                    <button
                      type="button"
                      onClick={() => void markProspectEmailBounced(em.prospectId, em.id)}
                      className="rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                    >
                      Bounced?
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Email Delivery Log */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm p-5">
        <h2
          className="mb-4 text-xl font-bold text-slate-900"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Email Delivery Log
        </h2>
        {deliveries.length === 0 ? (
          <p className="py-6 text-center font-mono text-sm text-slate-600">
            No email deliveries attempted yet.
          </p>
        ) : (
          <div className="space-y-2 text-sm">
            {deliveries.map((d) => (
              <div
                key={d.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="break-words font-medium text-slate-900">{d.subject}</p>
                  <p className="break-all font-mono text-xs sm:text-sm text-slate-600">
                    {d.templateKey} → {d.recipientEmail} · Provider: {d.provider}
                  </p>
                  {d.errorMessage && (
                    <p className="mt-0.5 break-words font-mono text-xs sm:text-sm text-rose-700">
                      {d.errorMessage}
                    </p>
                  )}
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-sm ${
                    d.status === 'sent'
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                      : 'bg-rose-50 border border-rose-200 text-rose-700'
                  }`}
                >
                  {d.status.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Create Workflow Modal */}
      {showCreate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowCreate(false)}
        >
          <form
            onSubmit={createWorkflow}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-3xl border border-slate-200 bg-slate-50 p-5 sm:p-6"
          >
            <div className="flex items-center justify-between">
              <h2
                className="text-xl font-bold text-slate-900"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Create Automation Rule
              </h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-lg p-1.5 text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="mb-1 block font-mono text-sm uppercase text-slate-600">
                Workflow Name
              </label>
              <input
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="High-Budget SaaS Priority"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-sm uppercase text-slate-600">
                Description
              </label>
              <input
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Optional summary"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-sm uppercase text-slate-600">
                  Trigger Event
                </label>
                <select
                  value={newTrigger}
                  onChange={(e) =>
                    setNewTrigger(
                      e.target.value as 'contact_submitted' | 'lead_status_changed'
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value="contact_submitted">contact_submitted</option>
                  <option value="lead_status_changed">lead_status_changed</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block font-mono text-sm uppercase text-slate-600">
                  Condition (Optional)
                </label>
                <div className="flex gap-1.5">
                  <select
                    value={condField}
                    onChange={(e) =>
                      setCondField(
                        e.target.value as
                          | 'projectType'
                          | 'budgetRange'
                          | 'campaignSource'
                          | 'leadStatus'
                      )
                    }
                    className="rounded-xl border border-slate-200 bg-white px-2 py-2 text-sm text-slate-900"
                  >
                    <option value="projectType">Project</option>
                    <option value="budgetRange">Budget</option>
                    <option value="campaignSource">Campaign</option>
                    <option value="leadStatus">Status</option>
                  </select>
                  <input
                    value={condValue}
                    onChange={(e) => setCondValue(e.target.value)}
                    placeholder="contains..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm text-slate-900"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-sm uppercase text-slate-600">
                  Action
                </label>
                <select
                  value={actionType}
                  onChange={(e) =>
                    setActionType(
                      e.target.value as
                        | 'assign_priority'
                        | 'add_tag'
                        | 'send_webhook'
                        | 'flag_manual_review'
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value="add_tag">Add Tag</option>
                  <option value="assign_priority">Assign Priority</option>
                  <option value="send_webhook">Send HTTPS Webhook</option>
                  <option value="flag_manual_review">Flag Manual Review</option>
                </select>
              </div>

              {actionType !== 'flag_manual_review' && (
                <div>
                  <label className="mb-1 block font-mono text-sm uppercase text-slate-600">
                    {actionType === 'send_webhook'
                      ? 'HTTPS Webhook URL'
                      : actionType === 'assign_priority'
                        ? 'Priority (Low/Medium/High/Urgent)'
                        : 'Tag Name'}
                  </label>
                  <input
                    required
                    value={actionValue}
                    onChange={(e) => setActionValue(e.target.value)}
                    placeholder={
                      actionType === 'send_webhook'
                        ? 'https://hooks.example.com/lead'
                        : actionType === 'assign_priority'
                          ? 'High'
                          : 'enterprise'
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-600 py-3 text-base font-semibold text-white hover:bg-indigo-700"
            >
              Save Workflow
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
