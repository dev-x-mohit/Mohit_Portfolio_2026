import {
  CommunicationPermission,
  DraftReviewStatus,
  LeadStage,
  ResearchStatus,
  normalizeLeadStage,
} from './types';

export interface NextActionInput {
  stage: string;
  communicationPermission?: string | null;
  researchStatus?: string | null;
  verifiedProblem?: string | null;
  hasPreviewLink?: boolean;
  draftReviewStatus?: string | null;
  hasDrafts?: boolean;
  lastReplyIsHuman?: boolean;
  lastResponse?: string | null;
  nextFollowUpAt?: string | Date | null;
  proposalStatus?: string | null;
  deliveryError?: string | null;
}

export interface NextActionSuggestion {
  actionType:
    | 'verify_observation'
    | 'prepare_preview'
    | 'review_draft'
    | 'respond_inbound'
    | 'prepare_proposal'
    | 'schedule_followup'
    | 'resolve_delivery_error'
    | 'close_or_archive'
    | 'none';
  label: string;
  detail: string;
  requiresHumanApproval: boolean;
  canSendExternalMessage: boolean;
  blockedReason?: string;
}

export function canContactProspect(permission?: string | null, stage?: string | null): {
  allowed: boolean;
  reason?: string;
} {
  const normalizedStage = normalizeLeadStage(stage);
  if (normalizedStage === 'Do not contact') {
    return { allowed: false, reason: 'Stage is "Do not contact".' };
  }
  const perm = (permission || 'unknown') as CommunicationPermission;
  if (perm === 'opted_out') {
    return { allowed: false, reason: 'Prospect has opted out.' };
  }
  if (perm === 'channel_restricted') {
    return { allowed: false, reason: 'Channel is restricted for this prospect.' };
  }
  return { allowed: true };
}

export function suggestNextAction(input: NextActionInput): NextActionSuggestion {
  const stage: LeadStage = normalizeLeadStage(input.stage);
  const contactCheck = canContactProspect(input.communicationPermission, stage);

  if (!contactCheck.allowed) {
    return {
      actionType: 'close_or_archive',
      label: 'Do not contact — suppressed',
      detail: contactCheck.reason || 'Outreach suppressed.',
      requiresHumanApproval: false,
      canSendExternalMessage: false,
      blockedReason: contactCheck.reason,
    };
  }

  if (stage === 'Won' || stage === 'Lost') {
    return {
      actionType: 'none',
      label: stage === 'Won' ? 'Project won — onboard client' : 'Lead closed',
      detail: stage === 'Won' ? 'Proceed to deposit & delivery checklist.' : 'No further outreach needed.',
      requiresHumanApproval: false,
      canSendExternalMessage: false,
    };
  }

  if (input.deliveryError) {
    return {
      actionType: 'resolve_delivery_error',
      label: 'Resolve delivery failure',
      detail: `Last delivery failed (${input.deliveryError}). Verify mobile number or switch channel before retrying.`,
      requiresHumanApproval: true,
      canSendExternalMessage: false,
    };
  }

  if ((stage === 'Replied' || input.lastResponse) && input.lastReplyIsHuman) {
    return {
      actionType: 'respond_inbound',
      label: 'Respond to human reply',
      detail: 'Prospect sent a genuine reply. Review context and draft a personal response.',
      requiresHumanApproval: true,
      canSendExternalMessage: true,
    };
  }

  if (stage === 'Preview requested' && !input.hasPreviewLink) {
    return {
      actionType: 'prepare_preview',
      label: 'Prepare concept preview',
      detail: 'Prospect requested a preview. Generate a niche-specific /preview/[slug] concept.',
      requiresHumanApproval: true,
      canSendExternalMessage: false,
    };
  }

  if (stage === 'Discovery conversation' && (!input.proposalStatus || input.proposalStatus === 'none')) {
    return {
      actionType: 'prepare_proposal',
      label: 'Prepare fixed-scope proposal',
      detail: 'Create a shareable /proposal/[slug] with scope, timeline, and deposit milestone.',
      requiresHumanApproval: true,
      canSendExternalMessage: false,
    };
  }

  const researchStatus = (input.researchStatus || 'unresearched') as ResearchStatus;
  if (
    stage === 'New' ||
    stage === 'Researching' ||
    researchStatus === 'unresearched' ||
    researchStatus === 'inconclusive' ||
    !input.verifiedProblem?.trim()
  ) {
    return {
      actionType: 'verify_observation',
      label: 'Verify website observation',
      detail: 'Confirm website existence, mobile UX, and one concrete improvement opportunity before drafting.',
      requiresHumanApproval: false,
      canSendExternalMessage: false,
    };
  }

  if (stage === 'Qualified' && !input.hasPreviewLink) {
    return {
      actionType: 'prepare_preview',
      label: 'Prepare concept preview',
      detail: 'Attach a niche-specific /preview/[slug] concept tailored to the verified opportunity.',
      requiresHumanApproval: true,
      canSendExternalMessage: false,
    };
  }

  const draftStatus = (input.draftReviewStatus || 'none') as DraftReviewStatus;
  if (stage === 'Contact planned' || (input.hasDrafts && draftStatus === 'pending_review')) {
    return {
      actionType: 'review_draft',
      label: 'Review outreach draft',
      detail: 'Human review required before sending any external WhatsApp or email message.',
      requiresHumanApproval: true,
      canSendExternalMessage: draftStatus === 'approved',
    };
  }

  if (input.nextFollowUpAt) {
    const due = new Date(input.nextFollowUpAt);
    if (!Number.isNaN(due.getTime()) && due <= new Date()) {
      return {
        actionType: 'schedule_followup',
        label: 'Follow-up due',
        detail: 'Review conversation history and approve a brief follow-up or close if stale.',
        requiresHumanApproval: true,
        canSendExternalMessage: true,
      };
    }
  }

  return {
    actionType: 'schedule_followup',
    label: 'Schedule next follow-up or close stale lead',
    detail: 'Set an agreed follow-up date or mark Lost if unresponsive.',
    requiresHumanApproval: true,
    canSendExternalMessage: true,
  };
}
