export interface DealRecord {
  packageTier: 'Starter' | 'Growth' | 'Custom';
  totalAmountInr: number;
  advancePaid: boolean;
  stagingPaid: boolean;
  finalPaid: boolean;
  approvedAt: string | null;
  approvedBy: string;
  liveDomain: string;
  vercelProject: string;
  sslRenewalDate: string;
  gbpAccess: boolean;
  retainerActive: boolean;
  retainerMonthlyInr: number;
}

const DEAL_REGEX = /<!--DEAL:([\s\S]*?)-->/;

export function inferDefaultAmountFromBudget(estimatedBudget: string): number {
  const match = estimatedBudget.replace(/,/g, '').match(/(\d{4,6})/);
  if (match) {
    return Number(match[1]);
  }
  return 9000;
}

export function createDefaultDeal(estimatedBudget = ''): DealRecord {
  return {
    packageTier: 'Growth',
    totalAmountInr: inferDefaultAmountFromBudget(estimatedBudget),
    advancePaid: false,
    stagingPaid: false,
    finalPaid: false,
    approvedAt: null,
    approvedBy: '',
    liveDomain: '',
    vercelProject: '',
    sslRenewalDate: '',
    gbpAccess: false,
    retainerActive: false,
    retainerMonthlyInr: 2000,
  };
}

export function hasDealMetadata(notes: string): boolean {
  return DEAL_REGEX.test(notes || '');
}

export function parseDealFromNotes(notes: string, estimatedBudget = ''): DealRecord {
  const base = createDefaultDeal(estimatedBudget);
  const match = (notes || '').match(DEAL_REGEX);
  if (!match?.[1]) return base;
  try {
    const parsed = JSON.parse(match[1]) as Partial<DealRecord>;
    return { ...base, ...parsed };
  } catch {
    return base;
  }
}

export function stripDealFromNotes(notes: string): string {
  return (notes || '').replace(DEAL_REGEX, '').trim();
}

export function upsertDealInNotes(notes: string, deal: DealRecord): string {
  const clean = stripDealFromNotes(notes);
  const tag = `<!--DEAL:${JSON.stringify(deal)}-->`;
  return clean ? `${clean}\n\n${tag}` : tag;
}

export function calculateCollectedInr(deal: DealRecord): number {
  let pct = 0;
  if (deal.advancePaid) pct += 0.5;
  if (deal.stagingPaid) pct += 0.4;
  if (deal.finalPaid) pct += 0.1;
  return Math.round(deal.totalAmountInr * pct);
}
