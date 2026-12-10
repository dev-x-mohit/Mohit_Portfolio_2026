import { LeadQualificationResult } from './qualify';
import { SupportedNiche } from './types';

export interface ScoringWeights {
  opportunityEvidence: number; // e.g. 0.25
  serviceRelevance: number;    // e.g. 0.20
  businessValue: number;       // e.g. 0.20
  demoFeasibility: number;     // e.g. 0.20
  deliveryProfitability: number; // e.g. 0.15
}

export const DEFAULT_SCORING_WEIGHTS: ScoringWeights = {
  opportunityEvidence: 0.25,
  serviceRelevance: 0.20,
  businessValue: 0.20,
  demoFeasibility: 0.20,
  deliveryProfitability: 0.15,
};

export interface ScoreFactor {
  key: string;
  label: string;
  rawScore: number; // 0-100
  weight: number;
  weightedPoints: number;
  evidence: string;
  isMissingData: boolean;
}

export interface ExplainableLeadScore {
  commercialScore: number; // 0-100
  confidenceScore: number; // 0-100 (kept strictly separate)
  overallPriority: 'High' | 'Medium' | 'Low' | 'Do Not Pursue';
  factors: ScoreFactor[];
  confidenceFactors: { label: string; points: number; maxPoints: number; evidence: string }[];
  weightsUsed: ScoringWeights;
}

const HIGH_VALUE_NICHES: SupportedNiche[] = [
  'jewellery_retail',
  'clinic_healthcare',
  'salon_parlour',
  'restaurant_cafe',
  'tattoo_studio',
];

/**
 * Computes an explainable score separating Commercial Potential from Research Confidence.
 * Missing data is scored neutrally (50/100) for commercial factors and lowers Research Confidence
 * rather than being treated as a negative business signal.
 */
export function scoreQualifiedLead(
  q: LeadQualificationResult,
  weights: ScoringWeights = DEFAULT_SCORING_WEIGHTS
): ExplainableLeadScore {
  if (q.websiteCategory === 'duplicate_invalid_unsuitable' || q.isUnsuitableEntity) {
    return {
      commercialScore: 0,
      confidenceScore: q.researchStatus === 'verified' ? 90 : 50,
      overallPriority: 'Do Not Pursue',
      factors: [
        {
          key: 'unsuitable',
          label: 'Lead Eligibility',
          rawScore: 0,
          weight: 1,
          weightedPoints: 0,
          evidence: q.unsuitableReason || 'Duplicate, invalid, or unsuitable entity.',
          isMissingData: false,
        },
      ],
      confidenceFactors: [
        {
          label: 'Eligibility Check',
          points: 90,
          maxPoints: 100,
          evidence: q.unsuitableReason || 'Flagged as unsuitable/duplicate.',
        },
      ],
      weightsUsed: weights,
    };
  }

  // 1. Evidence of a genuine website opportunity
  let oppRaw = 50;
  let oppMissing = true;
  let oppEvidence = 'Website not yet verified; neutral commercial baseline.';
  if (q.websiteCategory === 'existing_website_opportunity') {
    oppRaw = 90;
    oppMissing = false;
    oppEvidence = q.verifiedOpportunity || 'Verified improvement opportunity on existing site.';
  } else if (q.websiteCategory === 'no_website_requires_verification') {
    oppRaw = 80;
    oppMissing = true;
    oppEvidence = 'No standalone site observed in source; pending verification.';
  } else if (q.websiteCategory === 'website_adequate_deprioritize') {
    oppRaw = 20;
    oppMissing = false;
    oppEvidence = 'Existing website already covers HTTPS, mobile viewport, and enquiry cues.';
  }

  // 2. Relevance to services (React/Next.js/mobile-first/WhatsApp/booking)
  const isCoreNiche = HIGH_VALUE_NICHES.includes(q.niche);
  const relRaw = isCoreNiche ? 85 : 65;
  const relEvidence = isCoreNiche
    ? `Strong fit for mobile-first booking, catalog, or enquiry site (${q.niche}).`
    : `Standard local service website fit (${q.niche}).`;

  // 3. Potential business value (missing value stays neutral 55, not penalized)
  const hasExplicitValue =
    Boolean(q.potentialBusinessValue) && !/unknown|none/i.test(q.potentialBusinessValue);
  const valRaw =
    q.websiteCategory === 'website_adequate_deprioritize'
      ? 25
      : hasExplicitValue
        ? q.niche === 'jewellery_retail' || q.niche === 'clinic_healthcare'
          ? 85
          : 75
        : 55;
  const valEvidence = hasExplicitValue
    ? q.potentialBusinessValue
    : 'Business value not yet estimated; scored neutrally.';

  // 4. Ability to demonstrate a practical improvement (previewable)
  const demoRaw =
    q.websiteCategory === 'website_adequate_deprioritize'
      ? 30
      : isCoreNiche
        ? 90
        : 70;
  const demoEvidence = `Niche (${q.niche}) maps directly to a reusable mobile-first concept preview.`;

  // 5. Feasibility of delivering profitably (local Jaipur/India or reachable channel)
  const isLocalJaipur = /jaipur/i.test(q.city);
  const hasReachablePhone = q.phoneValidation.valid;
  const profRaw = isLocalJaipur && hasReachablePhone ? 85 : hasReachablePhone ? 75 : 55;
  const profEvidence = isLocalJaipur
    ? 'Local Jaipur business with template-backed delivery scope.'
    : hasReachablePhone
      ? `Reachable mobile number (${q.phoneValidation.display}) for fast discovery.`
      : 'No verified mobile number yet; neutral feasibility baseline.';

  const factors: ScoreFactor[] = [
    {
      key: 'opportunityEvidence',
      label: 'Genuine Website Opportunity',
      rawScore: oppRaw,
      weight: weights.opportunityEvidence,
      weightedPoints: Math.round(oppRaw * weights.opportunityEvidence * 10) / 10,
      evidence: oppEvidence,
      isMissingData: oppMissing,
    },
    {
      key: 'serviceRelevance',
      label: 'Relevance to Services',
      rawScore: relRaw,
      weight: weights.serviceRelevance,
      weightedPoints: Math.round(relRaw * weights.serviceRelevance * 10) / 10,
      evidence: relEvidence,
      isMissingData: false,
    },
    {
      key: 'businessValue',
      label: 'Potential Business Value',
      rawScore: valRaw,
      weight: weights.businessValue,
      weightedPoints: Math.round(valRaw * weights.businessValue * 10) / 10,
      evidence: valEvidence,
      isMissingData: !hasExplicitValue,
    },
    {
      key: 'demoFeasibility',
      label: 'Preview Demonstration Fit',
      rawScore: demoRaw,
      weight: weights.demoFeasibility,
      weightedPoints: Math.round(demoRaw * weights.demoFeasibility * 10) / 10,
      evidence: demoEvidence,
      isMissingData: false,
    },
    {
      key: 'deliveryProfitability',
      label: 'Profitable Delivery Feasibility',
      rawScore: profRaw,
      weight: weights.deliveryProfitability,
      weightedPoints: Math.round(profRaw * weights.deliveryProfitability * 10) / 10,
      evidence: profEvidence,
      isMissingData: !hasReachablePhone,
    },
  ];

  const weightSum =
    weights.opportunityEvidence +
    weights.serviceRelevance +
    weights.businessValue +
    weights.demoFeasibility +
    weights.deliveryProfitability;

  const totalWeighted = factors.reduce((acc, f) => acc + f.weightedPoints, 0);
  const commercialScore = Math.min(100, Math.max(0, Math.round(weightSum > 0 ? totalWeighted / weightSum : 0)));

  // Separate Research Confidence Score (0-100)
  const confidenceFactors = [
    {
      label: 'Website Check & Date',
      points: q.evidenceDate ? 40 : q.publicWebsiteUrl ? 15 : 0,
      maxPoints: 40,
      evidence: q.evidenceDate
        ? `Verified on ${q.evidenceDate} (${q.evidenceUrl || q.publicWebsiteUrl || 'source'})`
        : 'Website observation not yet dated/verified.',
    },
    {
      label: 'Reachable Contact Route',
      points: q.phoneValidation.valid ? 35 : 0,
      maxPoints: 35,
      evidence: q.phoneValidation.valid
        ? `Valid mobile: ${q.phoneValidation.display}`
        : `Contact unverified (${q.phoneValidation.reason})`,
    },
    {
      label: 'Decision-Maker Known',
      points: q.decisionMaker && !/^unknown$/i.test(q.decisionMaker) ? 25 : 0,
      maxPoints: 25,
      evidence:
        q.decisionMaker && !/^unknown$/i.test(q.decisionMaker)
          ? `Decision-maker: ${q.decisionMaker}`
          : 'Decision-maker not yet identified.',
    },
  ];

  const confidenceScore = confidenceFactors.reduce((acc, f) => acc + f.points, 0);

  let overallPriority: ExplainableLeadScore['overallPriority'] = 'Medium';
  if (q.websiteCategory === 'website_adequate_deprioritize') {
    overallPriority = 'Low';
  } else if (commercialScore >= 75 && confidenceScore >= 60) {
    overallPriority = 'High';
  } else if (commercialScore < 45) {
    overallPriority = 'Low';
  }

  return {
    commercialScore,
    confidenceScore,
    overallPriority,
    factors,
    confidenceFactors,
    weightsUsed: weights,
  };
}
