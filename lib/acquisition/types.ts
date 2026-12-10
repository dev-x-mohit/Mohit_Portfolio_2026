export const LEAD_STAGES = [
  'New',
  'Researching',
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
  'Lost',
  'Do not contact',
] as const;

export type LeadStage = (typeof LEAD_STAGES)[number];

export const LEGACY_STATUS_TO_STAGE: Record<string, LeadStage> = {
  Discovered: 'New',
  Researching: 'Researching',
  Qualified: 'Qualified',
  'Ready for Approval': 'Contact planned',
  Contacted: 'Contacted',
  Replied: 'Replied',
  Meeting: 'Discovery conversation',
  Proposal: 'Proposal sent',
  Won: 'Won',
  Lost: 'Lost',
  Deferred: 'Researching',
  Rejected: 'Lost',
  'Do Not Contact': 'Do not contact',
};

export function normalizeLeadStage(input?: string | null): LeadStage {
  if (!input) return 'New';
  const trimmed = input.trim();
  if ((LEAD_STAGES as readonly string[]).includes(trimmed)) {
    return trimmed as LeadStage;
  }
  return LEGACY_STATUS_TO_STAGE[trimmed] || 'New';
}

export const COMMUNICATION_PERMISSIONS = [
  'unknown',
  'public_business_inquiry',
  'opted_in',
  'opted_out',
  'channel_restricted',
] as const;

export type CommunicationPermission = (typeof COMMUNICATION_PERMISSIONS)[number];

export const LEAD_CATEGORIES = [
  'no_website_requires_verification',
  'existing_website_opportunity',
  'website_adequate_deprioritize',
  'insufficient_evidence',
  'duplicate_invalid_unsuitable',
] as const;

export type LeadCategory = (typeof LEAD_CATEGORIES)[number];

export const LEAD_CATEGORY_LABELS: Record<LeadCategory, string> = {
  no_website_requires_verification: 'No website found — requires verification',
  existing_website_opportunity: 'Existing website with a verified improvement opportunity',
  website_adequate_deprioritize: 'Website appears adequate — deprioritize',
  insufficient_evidence: 'Insufficient evidence — research required',
  duplicate_invalid_unsuitable: 'Duplicate, invalid or unsuitable lead',
};

export const SUPPORTED_NICHES = [
  'jewellery_retail',
  'restaurant_cafe',
  'clinic_healthcare',
  'salon_parlour',
  'tattoo_studio',
  'local_service',
] as const;

export type SupportedNiche = (typeof SUPPORTED_NICHES)[number];

export const NICHE_LABELS: Record<SupportedNiche, string> = {
  jewellery_retail: 'Jewellery & Retail',
  restaurant_cafe: 'Restaurants & Cafes',
  clinic_healthcare: 'Clinics & Healthcare',
  salon_parlour: 'Beauty Salons & Parlours',
  tattoo_studio: 'Tattoo Studios',
  local_service: 'Local Service Businesses',
};

export function normalizeNiche(raw?: string | null): SupportedNiche {
  const n = (raw || '').toLowerCase();
  if (n.includes('jewel') || n.includes('gem') || n.includes('boutique') || n.includes('retail')) {
    return 'jewellery_retail';
  }
  if (n.includes('tattoo') || n.includes('pierc') || n.includes('ink')) {
    return 'tattoo_studio';
  }
  if (n.includes('salon') || n.includes('parlour') || n.includes('parlor') || n.includes('beauty') || n.includes('spa')) {
    return 'salon_parlour';
  }
  if (n.includes('clinic') || n.includes('dental') || n.includes('health') || n.includes('hospital') || n.includes('doctor') || n.includes('physio')) {
    return 'clinic_healthcare';
  }
  if (n.includes('cafe') || n.includes('coffee') || n.includes('restaurant') || n.includes('bistro') || n.includes('bakery') || n.includes('kitchen') || n.includes('food')) {
    return 'restaurant_cafe';
  }
  return 'local_service';
}

export type ConfidenceLevel = 'High' | 'Medium' | 'Low' | 'Unverified';
export type ResearchStatus = 'unresearched' | 'in_progress' | 'verified' | 'inconclusive';
export type DraftReviewStatus = 'none' | 'pending_review' | 'approved' | 'rejected';
