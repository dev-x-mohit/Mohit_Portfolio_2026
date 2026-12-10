import { describe, expect, it } from 'vitest';
import { validateAndNormalizePhone } from '../lib/acquisition/phone';
import { qualifyLead } from '../lib/acquisition/qualify';
import { DEFAULT_SCORING_WEIGHTS, scoreQualifiedLead } from '../lib/acquisition/score';
import { generatePersonalizedOutreach } from '../lib/acquisition/outreach';
import { canContactProspect, suggestNextAction } from '../lib/acquisition/nextAction';
import { computeAcquisitionFunnel } from '../lib/acquisition/funnel';
import { getNichePreviewConfig } from '../lib/prospects/previewData';

describe('Phone Validation & Normalization', () => {
  it('accepts valid 10-digit and +91 Indian mobile numbers', () => {
    const a = validateAndNormalizePhone('9829011642');
    expect(a.valid).toBe(true);
    expect(a.normalizedE164Digits).toBe('919829011642');

    const b = validateAndNormalizePhone('+91 93524-06922');
    expect(b.valid).toBe(true);
    expect(b.normalizedE164Digits).toBe('919352406922');
  });

  it('rejects Indian landlines that caused WhatsApp "no LID found" errors', () => {
    for (const num of ['+9101141077593', '+011266653171', '+911129913539', '01412345678']) {
      const res = validateAndNormalizePhone(num);
      expect(res.valid).toBe(false);
      expect(res.reason).toBe('landline_not_whatsapp');
    }
  });

  it('flags multiple concatenated numbers instead of sending invalid 24-digit JIDs', () => {
    const multi = validateAndNormalizePhone('+918368276099919310561300');
    expect(multi.valid).toBe(false);
    expect(multi.reason).toBe('multiple_concatenated_numbers');
    expect(multi.candidates).toEqual(['918368276099', '919310561300']);
  });
});

describe('Lead Qualification & Explainable Scoring', () => {
  it('flags government dispensaries and free clinics as unsuitable', () => {
    const q = qualifyLead({
      businessName: 'DGD, Begumpur',
      categoryRaw: 'Healthcare / Clinic',
      city: 'Delhi',
      phoneRaw: '+919810358668',
    });
    expect(q.websiteCategory).toBe('duplicate_invalid_unsuitable');
    expect(q.isUnsuitableEntity).toBe(true);

    const score = scoreQualifiedLead(q);
    expect(score.commercialScore).toBe(0);
    expect(score.overallPriority).toBe('Do Not Pursue');
  });

  it('keeps Research Confidence separate from Commercial Potential and does not penalize missing data', () => {
    const q = qualifyLead({
      businessName: 'Mittal Jewellery Store',
      categoryRaw: 'Jewellery',
      city: 'Jaipur, Rajasthan',
      phoneRaw: '+919829011642',
      websiteUrl: null,
    });
    expect(q.websiteCategory).toBe('no_website_requires_verification');
    expect(q.requiresVerification).toBe(true);

    const score = scoreQualifiedLead(q, DEFAULT_SCORING_WEIGHTS);
    expect(score.commercialScore).toBeGreaterThanOrEqual(70);
    expect(score.confidenceScore).toBeLessThan(60);
    expect(score.factors.some((f) => f.isMissingData)).toBe(true);
  });

  it('marks blocked/restricted websites as insufficient_evidence without fabricating problems', () => {
    const q = qualifyLead({
      businessName: 'Royal Heritage Clinic',
      categoryRaw: 'Clinic',
      city: 'Jaipur',
      phoneRaw: '+919829011642',
      websiteUrl: 'https://example-clinic.in',
      websiteObservation: {
        exists: true,
        accessible: false,
        blockedOrRestricted: true,
      },
    });
    expect(q.websiteCategory).toBe('insufficient_evidence');
    expect(q.verifiedOpportunity).toBe('');
  });
});

describe('Niche Previews & Outreach Personalization', () => {
  it('provides distinct preview configs for all 6 required niches', () => {
    expect(getNichePreviewConfig('Jewellery Store').badge).toContain('Jewellery');
    expect(getNichePreviewConfig('Restaurant & Cafe').badge).toContain('Cafe');
    expect(getNichePreviewConfig('Dental Clinic').badge).toContain('Healthcare');
    expect(getNichePreviewConfig('Beauty Parlour & Salon').badge).toContain('Salon');
    expect(getNichePreviewConfig('Tattoo Studio').badge).toContain('Tattoo');
    expect(getNichePreviewConfig('Plumbing & AC Repair').badge).toContain('Local Service');
  });

  it('blocks outreach generation for opted-out or Do not contact prospects', () => {
    const blocked = generatePersonalizedOutreach({
      businessName: 'Sharon Ladies Beauty Parlour',
      niche: 'Beauty Salon',
      city: 'Jaipur',
      websiteCategory: 'no_website_requires_verification',
      verifiedOpportunity: '',
      websiteVerified: false,
      communicationPermission: 'opted_out',
    });
    expect(blocked.blocked).toBe(true);
    expect(blocked.primaryMessage).toBe('');

    expect(canContactProspect('public_business_inquiry', 'Do not contact').allowed).toBe(false);
  });

  it('never claims "no website" when websiteVerified is false, and sets pending_review', () => {
    const pack = generatePersonalizedOutreach({
      businessName: 'The Tattoo Cafe',
      niche: 'Tattoo Studio',
      city: 'Jaipur',
      websiteCategory: 'no_website_requires_verification',
      verifiedOpportunity: '',
      websiteVerified: false,
      previewUrl: 'https://mohitlakhara.vercel.app/preview/thetattoocafe',
    });
    expect(pack.blocked).toBe(false);
    expect(pack.draftReviewStatus).toBe('pending_review');
    expect(pack.observation.toLowerCase()).not.toContain('without a dedicated site');
    expect(pack.shortAlternative.length).toBeGreaterThan(20);
    expect(pack.objectionReply).toContain('4 to 7 days');
  });
});

describe('Next Action & Funnel Analytics', () => {
  it('suggests verify_observation when research is unverified', () => {
    const next = suggestNextAction({
      stage: 'New',
      researchStatus: 'unresearched',
      verifiedProblem: '',
    });
    expect(next.actionType).toBe('verify_observation');
    expect(next.canSendExternalMessage).toBe(false);
  });

  it('handles empty datasets without NaN or misleading 0% conversion rates', () => {
    const empty = computeAcquisitionFunnel([]);
    expect(empty.totals.totalLeads).toBe(0);
    expect(empty.rates.humanReplyRate.ratePct).toBeNull();
    expect(empty.rates.proposalWinRate.ratePct).toBeNull();
  });

  it('computes funnel rates and separates genuine human replies', () => {
    const summary = computeAcquisitionFunnel([
      {
        id: '1',
        niche: 'Jewellery',
        status: 'Contacted',
        researchStatus: 'verified',
        websiteCategory: 'existing_website_opportunity',
        communicationPermission: 'public_business_inquiry',
        lastContactedAt: new Date(),
        lastDeliveryError: null,
        deliveryRetryCount: 0,
        lastReplyIsHuman: false,
        proposalStatus: 'none',
        estimatedDealValueInr: 0,
        timeSpentMinutes: 20,
        acquisitionChannel: 'whatsapp',
        leadSource: 'google_maps',
        createdAt: new Date(),
        links: [{ clickCount: 1 }],
      },
      {
        id: '2',
        niche: 'Clinic',
        status: 'Won',
        researchStatus: 'verified',
        websiteCategory: 'existing_website_opportunity',
        communicationPermission: 'opted_in',
        lastContactedAt: new Date(),
        lastDeliveryError: null,
        deliveryRetryCount: 0,
        lastReplyIsHuman: true,
        proposalStatus: 'accepted',
        estimatedDealValueInr: 15000,
        timeSpentMinutes: 40,
        acquisitionChannel: 'whatsapp',
        leadSource: 'google_maps',
        createdAt: new Date(),
        links: [{ clickCount: 2 }],
      },
    ]);

    expect(summary.totals.leadsResearched).toBe(2);
    expect(summary.totals.contactAttempts).toBe(2);
    expect(summary.totals.genuineHumanReplies).toBe(1);
    expect(summary.totals.previewsReviewed).toBe(2);
    expect(summary.totals.paidProjectsOnboarded).toBe(1);
    expect(summary.totals.totalWonRevenueInr).toBe(15000);
    expect(summary.rates.humanReplyRate.ratePct).toBe(50);
    expect(summary.rates.proposalWinRate.ratePct).toBe(100);
  });
});
