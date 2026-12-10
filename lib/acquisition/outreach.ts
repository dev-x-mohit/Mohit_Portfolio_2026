import { canContactProspect } from './nextAction';
import { LeadCategory, SupportedNiche, normalizeNiche } from './types';

export interface OutreachDraftInput {
  businessName: string;
  niche: string;
  city: string;
  websiteCategory: LeadCategory;
  verifiedOpportunity: string;
  websiteVerified: boolean;
  previewUrl?: string | null;
  communicationPermission?: string | null;
  stage?: string | null;
  estimatedBudget?: string | null;
}

export interface OutreachDraftPack {
  blocked: boolean;
  blockedReason?: string;
  niche: SupportedNiche;
  observation: string;
  benefit: string;
  intro: string;
  nextStep: string;
  primaryMessage: string;
  shortAlternative: string;
  emailSubject: string;
  emailDraft: string;
  objectionReply: string;
  draftReviewStatus: 'pending_review' | 'none';
}

const NICHE_BENEFITS: Record<SupportedNiche, string> = {
  jewellery_retail:
    'a clean mobile showcase lets shoppers browse key collections and enquire for showroom visits on WhatsApp',
  restaurant_cafe:
    'a fast mobile menu with direct WhatsApp table booking or takeaway enquiries avoids third-party aggregator friction',
  clinic_healthcare:
    'clear OPD timings, treatments, and a 1-tap appointment request reduce back-and-forth phone calls for patients',
  salon_parlour:
    'a mobile service menu with bridal and weekend slot requests makes it easy for clients to book directly',
  tattoo_studio:
    'a dark-friendly portfolio layout with placement/size enquiry via WhatsApp helps clients share references directly',
  local_service:
    'a clear service list and 1-tap WhatsApp quote request helps local customers reach you immediately on mobile',
};

export function generatePersonalizedOutreach(input: OutreachDraftInput): OutreachDraftPack {
  const permCheck = canContactProspect(input.communicationPermission, input.stage);
  const niche = normalizeNiche(input.niche);
  const cleanName = input.businessName.trim();
  const cleanCity = input.city.trim() || 'your area';
  const previewLine = input.previewUrl ? ` Here is a lightweight concept I put together: ${input.previewUrl}` : '';

  if (!permCheck.allowed) {
    return {
      blocked: true,
      blockedReason: permCheck.reason || 'Outreach blocked by opt-out or stage suppression.',
      niche,
      observation: '',
      benefit: '',
      intro: '',
      nextStep: '',
      primaryMessage: '',
      shortAlternative: '',
      emailSubject: '',
      emailDraft: '',
      objectionReply: '',
      draftReviewStatus: 'none',
    };
  }

  // Strictly avoid claiming "no website" or "poor mobile experience" unless verified.
  let observation = '';
  if (input.websiteCategory === 'existing_website_opportunity' && input.verifiedOpportunity.trim()) {
    observation = `I checked ${cleanName}'s website and noticed ${input.verifiedOpportunity.trim().replace(/\.$/, '')}.`;
  } else if (input.websiteCategory === 'no_website_requires_verification' && input.websiteVerified) {
    observation = `I looked up ${cleanName} in ${cleanCity} and didn't see a standalone website linked on your public listing.`;
  } else if (input.verifiedOpportunity.trim()) {
    observation = `I looked up ${cleanName} in ${cleanCity} (${input.verifiedOpportunity.trim().replace(/\.$/, '')}).`;
  } else {
    observation = `I came across ${cleanName} in ${cleanCity} while researching local businesses.`;
  }

  const benefit = `For a ${niche.replace(/_/g, ' ')} business, ${NICHE_BENEFITS[niche]}.`;
  const intro = `I'm Mohit, a full-stack web developer based in Jaipur.`;
  const nextStep = input.previewUrl
    ? `Would you be open to taking a look and sharing if this direction fits ${cleanName}?`
    : `Would you like me to share a quick concept layout tailored to ${cleanName}?`;

  const primaryMessage = `Hi ${cleanName} team, ${intro} ${observation} ${benefit}.${previewLine}\n\n${nextStep}`;

  const shortAlternative = input.previewUrl
    ? `Hi ${cleanName} team — Mohit here from Jaipur. ${observation} Put together a quick concept for you: ${input.previewUrl}. Open to a quick look?`
    : `Hi ${cleanName} team — Mohit here from Jaipur. ${observation} Happy to share a quick mobile concept if you're exploring a website update.`;

  const emailSubject = `Quick website concept for ${cleanName}`;
  const emailDraft = [
    `Subject: ${emailSubject}`,
    '',
    `Hi ${cleanName} team,`,
    '',
    `${intro} ${observation}`,
    '',
    `${benefit.charAt(0).toUpperCase() + benefit.slice(1)}.`,
    ...(input.previewUrl ? ['', `Concept preview (not live/official): ${input.previewUrl}`] : []),
    '',
    nextStep,
    '',
    'Best,',
    'Mohit Lakhara',
    'Jaipur | https://mohitlakhara.vercel.app',
  ].join('\n');

  const budget =
    input.estimatedBudget && !/unknown|n\/a/i.test(input.estimatedBudget)
      ? input.estimatedBudget
      : 'INR 8,000 - 18,000 depending on pages and booking features';

  const objectionReply = `Thanks for asking! A focused mobile-first site for ${cleanName} typically takes 4 to 7 days once we confirm your services, photos, and timings. Typical scope is ${budget}, with a 40% advance after you approve the preview and the balance on launch. Happy to share a 1-page breakdown if you'd like.`;

  return {
    blocked: false,
    niche,
    observation,
    benefit,
    intro,
    nextStep,
    primaryMessage,
    shortAlternative,
    emailSubject,
    emailDraft,
    objectionReply,
    draftReviewStatus: 'pending_review',
  };
}
