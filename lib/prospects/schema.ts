import { z } from 'zod';

export const PROSPECT_STATUSES = [
  'Discovered',
  'Researching',
  'Qualified',
  'Ready for Approval',
  'Contacted',
  'Replied',
  'Meeting',
  'Proposal',
  'Won',
  'Lost',
  'Deferred',
  'Rejected',
  'Do Not Contact',
] as const;

export type ProspectStatus = (typeof PROSPECT_STATUSES)[number];

export function normalizeDomain(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed.includes('://') ? trimmed : `https://${trimmed}`);
    return parsed.hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return trimmed.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0] || '';
  }
}

export const createProspectSchema = z.object({
  businessName: z.string().trim().min(1).max(200),
  officialWebsite: z.string().trim().min(1).max(500),
  niche: z.string().trim().min(1).max(100),
  location: z.string().trim().min(1).max(150),
  sourceUrl: z.string().trim().max(500).optional().nullable(),
  evidenceDate: z.string().trim().max(40).optional().nullable(),
  verifiedProblem: z.string().trim().max(3000).optional().default(''),
  decisionMaker: z.string().trim().max(300).optional().default('UNKNOWN'),
  publicContactRoute: z.string().trim().max(500).optional().default('UNKNOWN'),
  contactVerificationStatus: z.string().trim().max(120).optional().default('Unverified'),
  serviceOffer: z.string().trim().max(500).optional().default(''),
  leadScore: z.number().int().min(0).max(100).optional().default(0),
  scoreBreakdown: z.record(z.string(), z.number()).optional(),
  estimatedBudget: z.string().trim().max(120).optional().default('UNKNOWN'),
  confidence: z.string().trim().max(60).optional().default('Low'),
  estimatedHours: z.string().trim().max(60).optional().default('UNKNOWN'),
  status: z.enum(PROSPECT_STATUSES).optional().default('Discovered'),
  outreachEmailDraft: z.string().trim().max(5000).optional().nullable(),
  outreachDmDraft: z.string().trim().max(2500).optional().nullable(),
  outreachFollowUpDraft: z.string().trim().max(3000).optional().nullable(),
  nextFollowUpAt: z.string().optional().nullable(),
  nextAction: z.string().trim().max(1000).optional().default(''),
  notes: z.string().trim().max(5000).optional().default(''),
});

export const updateProspectSchema = z.object({
  status: z.enum(PROSPECT_STATUSES).optional(),
  decisionMaker: z.string().trim().max(300).optional(),
  publicContactRoute: z.string().trim().max(500).optional(),
  contactVerificationStatus: z.string().trim().max(120).optional(),
  serviceOffer: z.string().trim().max(500).optional(),
  estimatedBudget: z.string().trim().max(120).optional(),
  confidence: z.string().trim().max(60).optional(),
  estimatedHours: z.string().trim().max(60).optional(),
  outreachEmailDraft: z.string().trim().max(5000).nullable().optional(),
  outreachDmDraft: z.string().trim().max(2500).nullable().optional(),
  outreachFollowUpDraft: z.string().trim().max(3000).nullable().optional(),
  lastContactedAt: z.string().nullable().optional(),
  nextFollowUpAt: z.string().nullable().optional(),
  lastResponse: z.string().trim().max(3000).nullable().optional(),
  nextAction: z.string().trim().max(1000).optional(),
  notes: z.string().trim().max(5000).optional(),
  logContact: z
    .object({
      channel: z.enum(['email', 'whatsapp', 'instagram', 'linkedin', 'x', 'facebook', 'call', 'in_person', 'other']),
      summary: z.string().trim().min(1).max(1000),
      markContacted: z.boolean().optional(),
    })
    .optional(),
});
