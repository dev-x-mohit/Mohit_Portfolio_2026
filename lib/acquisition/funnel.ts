import { normalizeLeadStage } from './types';

export interface FunnelProspectRecord {
  id: string;
  niche: string;
  status: string;
  researchStatus: string;
  websiteCategory: string;
  communicationPermission: string;
  lastContactedAt: Date | string | null;
  lastDeliveryError: string | null;
  deliveryRetryCount: number;
  lastReplyIsHuman: boolean;
  proposalStatus: string;
  estimatedDealValueInr: number;
  timeSpentMinutes: number;
  acquisitionChannel: string;
  leadSource: string;
  createdAt: Date | string;
  links?: { clickCount: number }[];
}

export interface FunnelRate {
  numerator: number;
  denominator: number;
  ratePct: number | null; // null when denominator === 0 (never misleading 0% or NaN)
  definition: string;
}

export interface FunnelSummary {
  totals: {
    totalLeads: number;
    leadsResearched: number;
    qualifiedLeads: number;
    contactAttempts: number;
    deliveryFailures: number;
    genuineHumanReplies: number;
    previewRequests: number;
    previewsReviewed: number;
    discoveryConversations: number;
    proposalsSent: number;
    proposalsAccepted: number;
    paidProjectsOnboarded: number;
    avgTimeSpentMinutesPerQualified: number | null;
    totalWonRevenueInr: number;
  };
  permissionBreakdown: Record<string, number>;
  rates: {
    qualificationRate: FunnelRate;
    deliverySuccessRate: FunnelRate;
    humanReplyRate: FunnelRate;
    previewReviewRate: FunnelRate;
    discoveryToProposalRate: FunnelRate;
    proposalWinRate: FunnelRate;
  };
  breakdowns: {
    byNiche: { key: string; leads: number; qualified: number; contacted: number; humanReplies: number; won: number }[];
    byChannel: { key: string; leads: number; qualified: number; contacted: number; humanReplies: number; won: number }[];
    bySource: { key: string; leads: number; qualified: number; contacted: number; humanReplies: number; won: number }[];
  };
}

function safeRate(numerator: number, denominator: number, definition: string): FunnelRate {
  if (denominator <= 0) {
    return { numerator, denominator: 0, ratePct: null, definition };
  }
  return {
    numerator,
    denominator,
    ratePct: Math.round((numerator / denominator) * 1000) / 10,
    definition,
  };
}

const QUALIFIED_OR_BEYOND = new Set([
  'Qualified',
  'Contact planned',
  'Contacted',
  'Replied',
  'Preview requested',
  'Preview shared',
  'Discovery conversation',
  'Proposal sent',
  'Negotiation',
  'Won',
]);

export function computeAcquisitionFunnel(records: FunnelProspectRecord[]): FunnelSummary {
  const permissionBreakdown: Record<string, number> = {};
  const nicheMap = new Map<string, { leads: number; qualified: number; contacted: number; humanReplies: number; won: number }>();
  const channelMap = new Map<string, { leads: number; qualified: number; contacted: number; humanReplies: number; won: number }>();
  const sourceMap = new Map<string, { leads: number; qualified: number; contacted: number; humanReplies: number; won: number }>();

  let leadsResearched = 0;
  let qualifiedLeads = 0;
  let contactAttempts = 0;
  let deliveryFailures = 0;
  let genuineHumanReplies = 0;
  let previewRequests = 0;
  let previewsReviewed = 0;
  let discoveryConversations = 0;
  let proposalsSent = 0;
  let proposalsAccepted = 0;
  let paidProjectsOnboarded = 0;
  let qualifiedTimeSum = 0;
  let qualifiedTimeCount = 0;
  let totalWonRevenueInr = 0;

  const bump = (
    map: Map<string, { leads: number; qualified: number; contacted: number; humanReplies: number; won: number }>,
    key: string,
    flags: { qualified: boolean; contacted: boolean; humanReply: boolean; won: boolean }
  ) => {
    const k = key || 'unknown';
    const cur = map.get(k) || { leads: 0, qualified: 0, contacted: 0, humanReplies: 0, won: 0 };
    cur.leads += 1;
    if (flags.qualified) cur.qualified += 1;
    if (flags.contacted) cur.contacted += 1;
    if (flags.humanReply) cur.humanReplies += 1;
    if (flags.won) cur.won += 1;
    map.set(k, cur);
  };

  for (const r of records) {
    const stage = normalizeLeadStage(r.status);
    const perm = r.communicationPermission || 'unknown';
    permissionBreakdown[perm] = (permissionBreakdown[perm] || 0) + 1;

    const isResearched = r.researchStatus !== 'unresearched';
    const isQualified = QUALIFIED_OR_BEYOND.has(stage);
    const isContacted =
      Boolean(r.lastContactedAt) ||
      ['Contacted', 'Replied', 'Preview requested', 'Preview shared', 'Discovery conversation', 'Proposal sent', 'Negotiation', 'Won'].includes(stage);
    const hasDeliveryError = Boolean(r.lastDeliveryError) || r.deliveryRetryCount > 0;
    const isHumanReply = Boolean(r.lastReplyIsHuman);
    const isPreviewReq = stage === 'Preview requested' || stage === 'Preview shared';
    const isPreviewViewed = Boolean(r.links?.some((l) => l.clickCount > 0));
    const isDiscovery = stage === 'Discovery conversation';
    const isProposalSent = r.proposalStatus === 'sent' || r.proposalStatus === 'accepted' || stage === 'Proposal sent' || stage === 'Negotiation' || stage === 'Won';
    const isProposalAccepted = r.proposalStatus === 'accepted' || stage === 'Won';
    const isWon = stage === 'Won';

    if (isResearched) leadsResearched += 1;
    if (isQualified) {
      qualifiedLeads += 1;
      if (r.timeSpentMinutes > 0) {
        qualifiedTimeSum += r.timeSpentMinutes;
        qualifiedTimeCount += 1;
      }
    }
    if (isContacted) contactAttempts += 1;
    if (hasDeliveryError) deliveryFailures += 1;
    if (isHumanReply) genuineHumanReplies += 1;
    if (isPreviewReq) previewRequests += 1;
    if (isPreviewViewed) previewsReviewed += 1;
    if (isDiscovery) discoveryConversations += 1;
    if (isProposalSent) proposalsSent += 1;
    if (isProposalAccepted) proposalsAccepted += 1;
    if (isWon) {
      paidProjectsOnboarded += 1;
      totalWonRevenueInr += r.estimatedDealValueInr || 0;
    }

    const flags = { qualified: isQualified, contacted: isContacted, humanReply: isHumanReply, won: isWon };
    bump(nicheMap, r.niche, flags);
    bump(channelMap, r.acquisitionChannel, flags);
    bump(sourceMap, r.leadSource, flags);
  }

  const toSortedArray = (
    m: Map<string, { leads: number; qualified: number; contacted: number; humanReplies: number; won: number }>
  ) => Array.from(m.entries()).map(([key, v]) => ({ key, ...v })).sort((a, b) => b.leads - a.leads);

  return {
    totals: {
      totalLeads: records.length,
      leadsResearched,
      qualifiedLeads,
      contactAttempts,
      deliveryFailures,
      genuineHumanReplies,
      previewRequests,
      previewsReviewed,
      discoveryConversations,
      proposalsSent,
      proposalsAccepted,
      paidProjectsOnboarded,
      avgTimeSpentMinutesPerQualified:
        qualifiedTimeCount > 0 ? Math.round((qualifiedTimeSum / qualifiedTimeCount) * 10) / 10 : null,
      totalWonRevenueInr,
    },
    permissionBreakdown,
    rates: {
      qualificationRate: safeRate(qualifiedLeads, leadsResearched, 'qualifiedLeads / leadsResearched'),
      deliverySuccessRate: safeRate(
        Math.max(0, contactAttempts - deliveryFailures),
        contactAttempts,
        '(contactAttempts - deliveryFailures) / contactAttempts'
      ),
      humanReplyRate: safeRate(genuineHumanReplies, contactAttempts, 'genuineHumanReplies / contactAttempts'),
      previewReviewRate: safeRate(previewsReviewed, contactAttempts, 'previewsReviewed / contactAttempts'),
      discoveryToProposalRate: safeRate(
        proposalsSent,
        discoveryConversations + proposalsSent,
        'proposalsSent / (discoveryConversations + proposalsSent)'
      ),
      proposalWinRate: safeRate(paidProjectsOnboarded, proposalsSent, 'paidProjectsOnboarded / proposalsSent'),
    },
    breakdowns: {
      byNiche: toSortedArray(nicheMap),
      byChannel: toSortedArray(channelMap),
      bySource: toSortedArray(sourceMap),
    },
  };
}
