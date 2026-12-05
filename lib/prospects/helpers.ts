export function extractPhoneForWhatsApp(contactRoute: string): string | null {
  if (!contactRoute) return null;
  const match = contactRoute.match(/(?:\+?91[\s-]?)?([6-9]\d{9})/);
  if (match) {
    return `91${match[1]}`;
  }
  const intl = contactRoute.match(/\+(\d{10,15})/);
  return intl ? intl[1] : null;
}

export function makeBrandSlug(domain: string): string {
  const base = domain
    .toLowerCase()
    .replace(/^www\./, '')
    .split('.')[0]
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 20);
  return base || `lead${Date.now().toString().slice(-5)}`;
}

export function cleanBusinessNameForOutreach(name: string): string {
  return name
    .replace(/\s*\((?:No Website|A Boutique Homestay|Jaipur Handcraft Jewel)\)\s*/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function generateDefaultColdEmail(input: {
  businessName: string;
  officialWebsite: string;
  verifiedProblem: string;
  estimatedBudget?: string;
  trackedSlug: string;
}): string {
  const cleanName = cleanBusinessNameForOutreach(input.businessName);
  const link = `https://mohitlakhara.vercel.app/go/${input.trackedSlug}`;
  const previewUrl = `https://mohitlakhara.vercel.app/preview/${input.trackedSlug}`;
  const budget = input.estimatedBudget && !/unknown|n\/a/i.test(input.estimatedBudget)
    ? input.estimatedBudget
    : 'INR 7,500 - 15,000';
  return `Subject: Quick mobile preview for ${cleanName}\n\nHi ${cleanName} team,\n\nI'm Mohit, a web developer based here in Jaipur. I was checking out ${cleanName} on my phone today and put together a quick mobile concept for you.\n\nWhat I spotted:\n${input.verifiedProblem || 'Mobile speed and direct WhatsApp enquiry flow can be improved.'}\n\nWhy work with me?\n- I build fast, mobile-first Next.js sites with one-tap WhatsApp enquiry flows.\n- Local Jaipur support with clear ${budget} fixed pricing.\n- Sample preview for ${cleanName}: ${previewUrl}\n- Portfolio: ${link}\n\nNext step:\nTake a look at the mobile preview above and let me know if you'd like to discuss taking something like this live. Reply here or WhatsApp me on +91 7850056228.`;
}

export function generateDefaultColdDm(input: {
  businessName: string;
  verifiedProblem: string;
  trackedSlug: string;
}): string {
  const cleanName = cleanBusinessNameForOutreach(input.businessName);
  const previewUrl = `https://mohitlakhara.vercel.app/preview/${input.trackedSlug}`;
  const problemSnippet = (input.verifiedProblem || 'mobile speed and enquiry flow')
    .replace(/\s+/g, ' ')
    .slice(0, 110);
  return `Hi ${cleanName} team, I'm Mohit, a web developer here in Jaipur. I checked your site on mobile (${problemSnippet}) and mocked up a quick responsive preview for you: ${previewUrl}. Happy to walk you through it if you're open to it!`;
}

export function generateDefaultFollowUp(input: {
  businessName: string;
  verifiedProblem: string;
}): string {
  const cleanName = cleanBusinessNameForOutreach(input.businessName);
  const snippet = (input.verifiedProblem || 'the mobile & WhatsApp enquiry gaps')
    .replace(/\s+/g, ' ')
    .slice(0, 110);
  return `Hi ${cleanName} team,\n\nJust checking if you saw my earlier note (${snippet}). Happy to send a quick 3-point checklist if useful. Let me know!\n\nBest,\nMohit (+91 7850056228)`;
}

export function generateAgencyPartnerEmail(input: {
  agencyName: string;
  agencyFocus: string;
  trackedSlug: string;
  recipientFirstName?: string;
}): string {
  const cleanName = cleanBusinessNameForOutreach(input.agencyName);
  const greeting = input.recipientFirstName ? `Hi ${input.recipientFirstName},` : `Hi ${cleanName} team,`;
  const portfolioLink = `https://mohitlakhara.vercel.app/go/${input.trackedSlug}`;
  return `Subject: White-label Next.js & frontend dev overflow for ${cleanName}\n\n${greeting}\n\nI'm Mohit, a Full-Stack & Next.js engineer based here in Jaipur. I've been following ${cleanName}'s work in ${input.agencyFocus} and wanted to introduce myself as a reliable local engineering partner for overflow client builds.\n\nHow I help agencies ship faster:\n- Pixel-accurate Figma-to-Next.js / React websites and fast ad landing pages (4–7 day turnaround).\n- Clean white-label delivery (I work silently under your brand, or join client calls as your tech lead).\n- Fixed per-project pricing (INR 15,000 - 40,000) or monthly overflow support.\n- Portfolio & recent live builds: ${portfolioLink}\n\nNext step:\nIf you ever have design/campaign overflow or a client needing a fast Next.js build, happy to share 3–4 live client demos and keep a slot open. Reply here or WhatsApp me on +91 7850056228.\n\nBest,\nMohit Lakhara`;
}

export function generateAgencyPartnerDm(input: {
  agencyName: string;
  agencyFocus: string;
  trackedSlug: string;
}): string {
  const cleanName = cleanBusinessNameForOutreach(input.agencyName);
  const portfolioLink = `https://mohitlakhara.vercel.app/go/${input.trackedSlug}`;
  return `Hi ${cleanName} team! I'm Mohit, a Next.js & UI engineer in Jaipur. I partner with ${input.agencyFocus} agencies on white-label landing pages, Figma-to-Next.js builds, and custom web apps (4–7 day turnaround). Portfolio: ${portfolioLink} — let me know if you ever need reliable dev overflow!`;
}

export function generateAgencyPartnerFollowUp(input: {
  agencyName: string;
}): string {
  const cleanName = cleanBusinessNameForOutreach(input.agencyName);
  return `Hi ${cleanName} team,\n\nQuick follow-up on my note about white-label Next.js / frontend dev overflow. Even if you're set right now, feel free to keep my contact (+91 7850056228) handy for upcoming client sprints.\n\nBest,\nMohit`;
}

export function formatWhatsAppPitch(input: {
  businessName: string;
  outreachDmDraft?: string | null;
  outreachEmailDraft?: string | null;
  verifiedProblem?: string;
  trackedSlug?: string | null;
}): string {
  if (input.outreachDmDraft?.trim()) {
    return cleanBusinessNameForOutreach(input.outreachDmDraft).trim();
  }
  if (input.outreachEmailDraft) {
    return input.outreachEmailDraft
      .replace(/^Subject:\s*.+\n+/i, '')
      .trim();
  }
  const link = input.trackedSlug
    ? `https://mohitlakhara.vercel.app/go/${input.trackedSlug}`
    : 'https://mohitlakhara.vercel.app';
  return `Hi ${input.businessName} team, I'm Mohit, a full-stack web developer based in Jaipur (${link}). I checked your website on mobile and spotted a few quick fixes (${input.verifiedProblem?.slice(0, 120) || 'mobile speed & enquiry flow'}). Happy to share a quick 2-minute breakdown if you'd like.`;
}

export function parseBudgetMidpointInr(budget: string): number {
  if (!budget || /n\/a|unknown/i.test(budget)) return 0;
  const nums = budget.match(/\d[\d,]*/g);
  if (!nums || nums.length === 0) return 0;
  const parsed = nums.map((n) => Number(n.replace(/,/g, ''))).filter((n) => Number.isFinite(n));
  if (parsed.length === 0) return 0;
  if (parsed.length === 1) return parsed[0];
  return Math.round((parsed[0] + parsed[1]) / 2);
}

export function generateProposalText(prospect: {
  businessName: string;
  officialWebsite: string;
  decisionMaker: string;
  serviceOffer: string;
  verifiedProblem: string;
  estimatedBudget: string;
  estimatedHours: string;
}): string {
  const recipient =
    prospect.decisionMaker && prospect.decisionMaker !== 'UNKNOWN'
      ? prospect.decisionMaker
      : `${prospect.businessName} Team`;

  return `PROJECT SCOPE & PROPOSAL
Prepared for: ${recipient} (${prospect.businessName})
Website: ${prospect.officialWebsite}
Prepared by: Mohit Lakhara — Full Stack Developer, Jaipur (https://mohitlakhara.vercel.app)

1. OBSERVED GAPS TO SOLVE
${prospect.verifiedProblem || 'Mobile performance, navigation clarity, and direct enquiry conversion.'}

2. RECOMMENDED SOLUTION & DELIVERABLES
Offer: ${prospect.serviceOffer || 'Mobile-first website redesign & enquiry flow'}
- Responsive, mobile-first Next.js / React implementation (fast load & clean UI)
- Direct WhatsApp & enquiry form integration
- Semantic SEO structure (proper H1, metadata, clean image optimization)
- Cross-browser & mobile viewport testing before handover
- Deployment & basic post-launch handover walkthrough

3. EXPLICIT EXCLUSIONS
- Paid third-party APIs, stock photo licenses, or paid SaaS subscriptions (unless approved separately)
- Domain/hosting renewal fees (deployed on your account or Vercel free/pro tier as agreed)
- Ongoing content writing or social media marketing
- Up to 2 rounds of design/copy revisions included; additional rounds billed separately

4. TIMELINE & INVESTMENT
- Estimated Effort: ${prospect.estimatedHours || '16-24 hours'} (approx. 1-2 weeks)
- Estimated Investment: ${prospect.estimatedBudget || 'INR 9,000 - 15,000'} (final quote confirmed after brief discovery call)

5. PAYMENT MILESTONES
- 40% advance to kick off design & build
- 40% upon staging preview approval
- 20% upon final launch & handover

6. OPTIONAL ONGOING MAINTENANCE
Monthly care plan available after launch for updates, new pages, and performance checks.

Contact: +91 7850056228 | mohitlakhara78500@gmail.com | Portfolio: https://mohitlakhara.vercel.app`;
}
