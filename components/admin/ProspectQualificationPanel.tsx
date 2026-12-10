'use client';

import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, RefreshCw, ShieldAlert, Sparkles } from 'lucide-react';
import {
  COMMUNICATION_PERMISSIONS,
  LEAD_CATEGORY_LABELS,
  LeadCategory,
} from '@/lib/acquisition/types';
import { suggestNextAction } from '@/lib/acquisition/nextAction';

export interface ProspectQualificationPanelProps {
  prospect: {
    id: string;
    businessName: string;
    status: string;
    leadScore: number;
    confidenceScore?: number;
    websiteCategory?: string;
    researchStatus?: string;
    communicationPermission?: string;
    draftReviewStatus?: string;
    verifiedProblem: string;
    outreachDmDraft?: string | null;
    outreachShortDraft?: string | null;
    outreachObjectionReplyDraft?: string | null;
    lastReplyIsHuman?: boolean;
    lastResponse?: string | null;
    nextFollowUpAt?: string | null;
    proposalStatus?: string;
    lastDeliveryError?: string | null;
    links?: { slug: string }[];
  };
  onUpdated: () => Promise<void> | void;
}

export default function ProspectQualificationPanel({
  prospect,
  onUpdated,
}: ProspectQualificationPanelProps) {
  const [running, setRunning] = useState(false);
  const [liveCheck, setLiveCheck] = useState(false);
  const [savingField, setSavingField] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const nextAction = suggestNextAction({
    stage: prospect.status,
    communicationPermission: prospect.communicationPermission,
    researchStatus: prospect.researchStatus,
    verifiedProblem: prospect.verifiedProblem,
    hasPreviewLink: Boolean(prospect.links && prospect.links.length > 0),
    draftReviewStatus: prospect.draftReviewStatus,
    hasDrafts: Boolean(prospect.outreachDmDraft),
    lastReplyIsHuman: prospect.lastReplyIsHuman,
    lastResponse: prospect.lastResponse,
    nextFollowUpAt: prospect.nextFollowUpAt,
    proposalStatus: prospect.proposalStatus,
    deliveryError: prospect.lastDeliveryError,
  });

  const handleQualify = async () => {
    setRunning(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/admin/prospects/qualify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prospectId: prospect.id,
          runLiveWebsiteCheck: liveCheck,
          regenerateDrafts: true,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setStatusMsg(json.error || 'Qualification failed');
      } else {
        setStatusMsg('Qualification, explainable score, and drafts updated.');
        await onUpdated();
      }
    } catch {
      setStatusMsg('Network error running qualification.');
    } finally {
      setRunning(false);
    }
  };

  const patchProspect = async (payload: Record<string, unknown>) => {
    setSavingField(true);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/admin/prospects/${prospect.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        await onUpdated();
      } else {
        const json = (await res.json()) as { error?: string };
        setStatusMsg(json.error || 'Failed to save change');
      }
    } finally {
      setSavingField(false);
    }
  };

  const catLabel =
    LEAD_CATEGORY_LABELS[(prospect.websiteCategory as LeadCategory) || 'insufficient_evidence'] ||
    prospect.websiteCategory ||
    'Insufficient evidence — research required';

  return (
    <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-semibold text-slate-900">Qualification, Confidence &amp; Next Action</p>
          <p className="text-xs text-slate-600">{catLabel}</p>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="rounded-full border border-indigo-200 bg-white px-2.5 py-0.5 text-indigo-700">
            Commercial: {prospect.leadScore}/100
          </span>
          <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-slate-700">
            Confidence: {prospect.confidenceScore ?? 0}/100
          </span>
        </div>
      </div>

      {/* Next Useful Action */}
      <div
        className={`mt-3 rounded-lg border p-3 text-xs ${
          nextAction.blockedReason
            ? 'border-rose-200 bg-rose-50 text-rose-800'
            : 'border-emerald-200 bg-white text-slate-800'
        }`}
      >
        <p className="flex items-center gap-1.5 font-semibold">
          {nextAction.blockedReason ? (
            <ShieldAlert className="h-4 w-4 text-rose-600" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          )}
          Next Action: {nextAction.label}
        </p>
        <p className="mt-1 text-slate-600">{nextAction.detail}</p>
      </div>

      {prospect.lastDeliveryError && (
        <div className="mt-2 flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-2.5 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <span>Last delivery error: {prospect.lastDeliveryError}</span>
        </div>
      )}

      {/* Permission & Draft Review Controls */}
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="block text-xs">
          <span className="font-medium text-slate-700">Communication Permission</span>
          <select
            disabled={savingField}
            value={prospect.communicationPermission || 'unknown'}
            onChange={(e) => void patchProspect({ communicationPermission: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
          >
            {COMMUNICATION_PERMISSIONS.map((perm) => (
              <option key={perm} value={perm}>
                {perm}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs">
          <span className="font-medium text-slate-700">Draft Review Status</span>
          <select
            disabled={savingField}
            value={prospect.draftReviewStatus || 'none'}
            onChange={(e) => void patchProspect({ draftReviewStatus: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
          >
            <option value="none">none</option>
            <option value="pending_review">pending_review</option>
            <option value="approved">approved</option>
            <option value="rejected">rejected</option>
          </select>
        </label>
      </div>

      {/* Qualify Action */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-indigo-100 pt-3">
        <label className="inline-flex items-center gap-2 text-xs text-slate-700">
          <input
            type="checkbox"
            checked={liveCheck}
            onChange={(e) => setLiveCheck(e.target.checked)}
            className="rounded border-slate-300"
          />
          Run live public website check
        </label>

        <button
          type="button"
          disabled={running}
          onClick={() => void handleQualify()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {running ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
          Qualify, Score &amp; Draft
        </button>
      </div>

      {statusMsg && <p className="mt-2 text-xs font-medium text-indigo-700">{statusMsg}</p>}

      {prospect.outreachShortDraft && (
        <div className="mt-3 rounded-lg border border-slate-200 bg-white p-2.5 text-xs">
          <p className="font-semibold text-slate-800">Short Channel Alternative</p>
          <p className="mt-1 whitespace-pre-wrap text-slate-600">{prospect.outreachShortDraft}</p>
        </div>
      )}

      {prospect.outreachObjectionReplyDraft && (
        <div className="mt-2 rounded-lg border border-slate-200 bg-white p-2.5 text-xs">
          <p className="font-semibold text-slate-800">Suggested Pricing / Scope Reply</p>
          <p className="mt-1 whitespace-pre-wrap text-slate-600">{prospect.outreachObjectionReplyDraft}</p>
        </div>
      )}
    </div>
  );
}
