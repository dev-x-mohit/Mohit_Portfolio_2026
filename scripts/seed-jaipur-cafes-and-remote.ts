import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { makeBrandSlug } from '../lib/prospects/helpers';

const prisma = new PrismaClient();

interface PortalLeadInput {
  businessName: string;
  officialWebsite: string;
  normalizedDomain: string;
  niche: string;
  location: string;
  sourceUrl: string;
  evidenceDate: string;
  verifiedProblem: string;
  decisionMaker: string;
  publicContactRoute: string;
  contactVerificationStatus: string;
  serviceOffer: string;
  leadScore: number;
  scoreBreakdown: Record<string, number>;
  estimatedBudget: string;
  confidence: string;
  estimatedHours: string;
  status: string;
  outreachDmDraft: string;
  outreachEmailDraft: string;
  outreachFollowUpDraft: string;
  nextAction: string;
  notes: string;
}

const NEW_PORTAL_LEADS: PortalLeadInput[] = [
  {
    businessName: 'The Messy Door Cafe',
    officialWebsite: 'https://linktr.ee/themessydoorcafe',
    normalizedDomain: 'themessydoorcafe.jaipur.local',
    niche: 'Cafe & Restaurant (Jaipur)',
    location: 'Vaishali Nagar, Jaipur',
    sourceUrl: 'https://linktr.ee/themessydoorcafe',
    evidenceDate: '2026-12-06',
    verifiedProblem:
      '4.7-4.8 star cafe with hundreds of reviews, but relies only on Linktree/Instagram (@themessydoorcafe) and Zomato/Swiggy—no standalone website with direct menu or WhatsApp table booking.',
    decisionMaker: 'Owner / Cafe Manager (@themessydoorcafe)',
    publicContactRoute: '+91 9351057718 | Instagram: @themessydoorcafe',
    contactVerificationStatus: 'Phone & Instagram Verified',
    serviceOffer: 'Fast mobile cafe website + digital menu + direct WhatsApp table booking',
    leadScore: 70,
    scoreBreakdown: { contact: 15, reviews: 25, pain: 26, demo: 4 },
    estimatedBudget: 'INR 8,000 - 14,000',
    confidence: 'Medium-High',
    estimatedHours: '14-20 hrs',
    status: 'Qualified',
    outreachDmDraft:
      "Hi! I'm Mohit from Jaipur. I saw The Messy Door has 4.7+ star reviews in Vaishali Nagar, but customers only find a Linktree and Zomato instead of your own site. I put together a quick mobile preview with your menu and a direct WhatsApp table-booking button: https://mohitlakhara.vercel.app/preview/the-messy-door-cafe — worth a quick 10-min chat this week?",
    outreachEmailDraft:
      "Subject: Quick mobile preview for The Messy Door Cafe\n\nHi team,\n\nI'm Mohit, a web developer here in Jaipur. Noticed The Messy Door has great reviews in Vaishali Nagar, but no standalone website outside Linktree and delivery apps.\n\nI mocked up a fast mobile preview with your menu and a one-tap WhatsApp table booking button: https://mohitlakhara.vercel.app/preview/the-messy-door-cafe\n\nWorth a 10-minute call this week?",
    outreachFollowUpDraft:
      "Day 2: Hi! Just bumping the mobile preview I made for The Messy Door: https://mohitlakhara.vercel.app/preview/the-messy-door-cafe — happy to tweak any menu items if you'd like.\nDay 4: One quick angle—having your own site lets regulars book tables on WhatsApp without Zomato/Swiggy commissions. Open to a quick look?\nDay 7: Last note from me—if timing isn't right, no worries at all. The preview stays live whenever you want to check it out.",
    nextAction: 'Generate /preview/the-messy-door-cafe demo, then message +91 9351057718 on WhatsApp or DM @themessydoorcafe.',
    notes: 'Social-only presence (Linktree + IG). Strongest local cafe lead in Vaishali Nagar.',
  },
  {
    businessName: 'Cafe LazyMojo',
    officialWebsite: 'https://www.zomato.com',
    normalizedDomain: 'cafelazymojo.jaipur.local',
    niche: 'Cafe & Restaurant (Jaipur)',
    location: 'Malviya Nagar, Jaipur',
    sourceUrl: 'https://www.justdial.com',
    evidenceDate: '2026-12-06',
    verifiedProblem:
      '4.3 star Malviya Nagar favorite with thousands of reviews, but no standalone official website—menus and table bookings live only on Zomato/Swiggy/EazyDiner.',
    decisionMaker: 'Owner / Management',
    publicContactRoute: '+91 9828546930',
    contactVerificationStatus: 'Phone Verified (Justdial/Listings)',
    serviceOffer: 'Mobile-first cafe & rooftop showcase + menu + WhatsApp reservation flow',
    leadScore: 70,
    scoreBreakdown: { contact: 15, reviews: 25, pain: 30, demo: 0 },
    estimatedBudget: 'INR 9,000 - 15,000',
    confidence: 'Medium-High',
    estimatedHours: '16-22 hrs',
    status: 'Qualified',
    outreachDmDraft:
      "Hi, I'm Mohit from Jaipur. Cafe LazyMojo has thousands of reviews in Malviya Nagar, yet people searching on Google only see Zomato and Swiggy links instead of your own site. I built a quick mobile preview with your menu and direct WhatsApp booking: https://mohitlakhara.vercel.app/preview/cafe-lazymojo — worth a 10-minute call this week?",
    outreachEmailDraft:
      "Subject: Direct booking preview for Cafe LazyMojo\n\nHi team,\n\nI'm Mohit, a developer based in Jaipur. Cafe LazyMojo has massive demand in Malviya Nagar, but no standalone website for direct Google searchers and table bookings.\n\nI put together a quick mobile preview: https://mohitlakhara.vercel.app/preview/cafe-lazymojo\n\nOpen to a 10-minute chat this week?",
    outreachFollowUpDraft:
      "Day 2: Hi! Sharing the Cafe LazyMojo mobile preview again in case it got buried: https://mohitlakhara.vercel.app/preview/cafe-lazymojo\nDay 4: Direct WhatsApp table bookings from Google Maps can save commission on repeat Malviya Nagar guests. Worth a quick look?\nDay 7: Last note from me—no worries if you're busy right now. Preview stays live anytime.",
    nextAction: 'Build /preview/cafe-lazymojo and reach out on WhatsApp (+91 9828546930).',
    notes: 'High review volume (thousands of reviews). No standalone website.',
  },
  {
    businessName: 'The Magnolia (Coffee & InBetween)',
    officialWebsite: 'https://www.swiggy.com',
    normalizedDomain: 'themagnolia.jaipur.local',
    niche: 'Cafe & Restaurant (Jaipur)',
    location: 'Malviya Nagar / JLN Marg, Jaipur',
    sourceUrl: 'https://www.justdial.com',
    evidenceDate: '2026-12-06',
    verifiedProblem:
      '4.2 star garden cafe near Smriti Van with no standalone official website—only aggregator listings on Zomato/Swiggy.',
    decisionMaker: 'Owner / Cafe Manager',
    publicContactRoute: '+91 9828475999',
    contactVerificationStatus: 'Phone Verified',
    serviceOffer: 'Aesthetic garden-cafe website + brunch menu + WhatsApp reservation button',
    leadScore: 63,
    scoreBreakdown: { contact: 15, reviews: 18, pain: 30, demo: 0 },
    estimatedBudget: 'INR 8,000 - 14,000',
    confidence: 'Medium',
    estimatedHours: '14-20 hrs',
    status: 'Qualified',
    outreachDmDraft:
      "Hi, I'm Mohit from Jaipur. I noticed The Magnolia near Smriti Van doesn't have its own website yet—just Zomato and Swiggy listings. I mocked up a clean mobile preview with your garden vibe and a WhatsApp table-booking button: https://mohitlakhara.vercel.app/preview/the-magnolia — worth a quick 10-min chat?",
    outreachEmailDraft:
      "Subject: Quick mobile site preview for The Magnolia\n\nHi team,\n\nI'm Mohit, a Jaipur web developer. Noticed The Magnolia doesn't have an independent website for Google visitors looking up your JLN Marg spot.\n\nHere's a quick preview I built: https://mohitlakhara.vercel.app/preview/the-magnolia\n\nWorth a 10-minute call this week?",
    outreachFollowUpDraft:
      "Day 2: Hi! Just checking if you got a chance to peek at The Magnolia preview: https://mohitlakhara.vercel.app/preview/the-magnolia\nDay 4: Having your own Google-linked site makes weekend brunch reservations effortless on WhatsApp. Interested in seeing how it works?\nDay 7: Last follow-up from me—feel free to message anytime if you'd like to revisit this later.",
    nextAction: 'Build /preview/the-magnolia and message +91 9828475999 on WhatsApp.',
    notes: 'Garden Theatre / Smriti Van location; aesthetic brunch brand.',
  },
  {
    businessName: 'Gran Sabor Bistro',
    officialWebsite: 'https://www.eazydiner.com',
    normalizedDomain: 'gransaborbistro.jaipur.local',
    niche: 'Cafe & Restaurant (Jaipur)',
    location: 'Vaishali Nagar, Jaipur',
    sourceUrl: 'https://www.eazydiner.com',
    evidenceDate: '2026-12-06',
    verifiedProblem:
      'Active Vaishali Nagar bistro on Gandhi Path Rd with no standalone website—confined to Zomato, Swiggy, and EazyDiner.',
    decisionMaker: 'Owner / Manager',
    publicContactRoute: '+91 6378835242',
    contactVerificationStatus: 'Phone Verified (EazyDiner)',
    serviceOffer: 'Bistro website + digital menu + direct WhatsApp table booking',
    leadScore: 55,
    scoreBreakdown: { contact: 15, reviews: 10, pain: 30, demo: 0 },
    estimatedBudget: 'INR 8,000 - 12,000',
    confidence: 'Medium',
    estimatedHours: '14-18 hrs',
    status: 'Discovered',
    outreachDmDraft:
      "Hi, I'm Mohit from Jaipur. I noticed Gran Sabor Bistro in Vaishali Nagar doesn't have its own website yet—customers only find Zomato and EazyDiner links. I made a quick mobile preview with your menu and a WhatsApp booking button: https://mohitlakhara.vercel.app/preview/gran-sabor-bistro — worth a 10-min chat this week?",
    outreachEmailDraft:
      "Subject: Mobile website preview for Gran Sabor Bistro\n\nHi team,\n\nI'm Mohit, a developer in Jaipur. Noticed Gran Sabor Bistro has great food listings on EazyDiner/Zomato, but no standalone site of your own.\n\nI built a quick preview: https://mohitlakhara.vercel.app/preview/gran-sabor-bistro\n\nWorth a 10-minute call?",
    outreachFollowUpDraft:
      "Day 2: Hi! Bumping the mobile preview for Gran Sabor Bistro: https://mohitlakhara.vercel.app/preview/gran-sabor-bistro\nDay 4: A direct site lets guests see your Continental menu and book on WhatsApp without aggregator fees. Open to a quick chat?\nDay 7: Last note from me—preview stays live if you ever want to look later.",
    nextAction: 'Verify Google review count, build preview, then WhatsApp +91 6378835242.',
    notes: 'Gandhi Path Rd, Vaishali Nagar.',
  },
  {
    businessName: 'KaCoBa Cafe (KaCoBa Coffee Roasters)',
    officialWebsite: 'https://www.justdial.com',
    normalizedDomain: 'kacobacafe.jaipur.local',
    niche: 'Cafe & Restaurant (Jaipur)',
    location: 'C-Scheme (Narain Niwas), Jaipur',
    sourceUrl: 'https://www.justdial.com',
    evidenceDate: '2026-12-06',
    verifiedProblem:
      'Upscale specialty coffee spot in Narain Niwas Shopping Arcade (C-Scheme) with no standalone website—only aggregator listings.',
    decisionMaker: 'Founder / Head Roaster',
    publicContactRoute: 'Needs phone/Instagram verification (C-Scheme)',
    contactVerificationStatus: 'Unverified Contact',
    serviceOffer: 'Specialty coffee brand site + brew menu + location/WhatsApp CTA',
    leadScore: 40,
    scoreBreakdown: { contact: 0, reviews: 10, pain: 30, demo: 0 },
    estimatedBudget: 'INR 9,000 - 15,000',
    confidence: 'Low-Medium',
    estimatedHours: '14-20 hrs',
    status: 'Discovered',
    outreachDmDraft:
      "Hi! I'm Mohit from Jaipur. Love KaCoBa's specialty coffee setup in Narain Niwas, but noticed you don't have a standalone site yet for travelers searching C-Scheme. I built a quick mobile preview: https://mohitlakhara.vercel.app/preview/kacoba-cafe — worth a quick 10-min chat?",
    outreachEmailDraft:
      "Subject: Quick site preview for KaCoBa Coffee Roasters\n\nHi team,\n\nI'm Mohit, a Jaipur developer. Noticed KaCoBa in Narain Niwas doesn't have a standalone website yet for tourists and coffee lovers searching C-Scheme.\n\nHere's a quick preview: https://mohitlakhara.vercel.app/preview/kacoba-cafe\n\nWorth a 10-minute chat?",
    outreachFollowUpDraft:
      "Day 2: Hi! Just checking if you saw the KaCoBa preview: https://mohitlakhara.vercel.app/preview/kacoba-cafe\nDay 4: Tourists around Narain Niwas often search Google Maps for specialty coffee—a fast site helps capture them directly.\nDay 7: Last note from me—no worries if timing isn't right.",
    nextAction: 'Find Instagram handle / phone on Google Maps before outreach.',
    notes: 'High-ticket tourist/upscale C-Scheme crowd.',
  },
  {
    businessName: 'Holy Guacamole! (Jaipur)',
    officialWebsite: 'https://www.swiggy.com',
    normalizedDomain: 'holyguacamole.jaipur.local',
    niche: 'Cafe & Restaurant (Jaipur)',
    location: 'Vaishali Nagar (Queens Rd), Jaipur',
    sourceUrl: 'https://www.swiggy.com',
    evidenceDate: '2026-12-06',
    verifiedProblem:
      'Popular Mexican/Asian cafe across Vaishali Nagar, Malviya Nagar & Mansarovar with no Jaipur-specific website—relies on Swiggy/Zomato.',
    decisionMaker: 'Owner / Brand Manager',
    publicContactRoute: 'Instagram: @holyguacamolejaipur (verify WhatsApp)',
    contactVerificationStatus: 'Instagram Handle Found',
    serviceOffer: 'Multi-outlet Jaipur restaurant site + menu + WhatsApp table booking',
    leadScore: 40,
    scoreBreakdown: { contact: 0, reviews: 10, pain: 30, demo: 0 },
    estimatedBudget: 'INR 10,000 - 16,000',
    confidence: 'Low-Medium',
    estimatedHours: '16-22 hrs',
    status: 'Discovered',
    outreachDmDraft:
      "Hi! I'm Mohit from Jaipur. Noticed Holy Guacamole has multiple Jaipur outlets on Swiggy/Zomato, but no local website with your full menu and WhatsApp table booking. I built a quick preview: https://mohitlakhara.vercel.app/preview/holy-guacamole — open to a quick 10-min chat?",
    outreachEmailDraft:
      "Subject: Quick Jaipur site preview for Holy Guacamole\n\nHi team,\n\nI'm Mohit, a Jaipur web developer. Noticed your Jaipur outlets rely on Swiggy/Zomato instead of a local site for direct table bookings.\n\nHere's a quick preview: https://mohitlakhara.vercel.app/preview/holy-guacamole\n\nWorth a 10-minute chat?",
    outreachFollowUpDraft:
      "Day 2: Hi! Bumping the Holy Guacamole preview: https://mohitlakhara.vercel.app/preview/holy-guacamole\nDay 4: A unified Jaipur site for Queens Rd, Malviya Nagar & Mansarovar makes group bookings easy on WhatsApp.\nDay 7: Last note from me—preview stays live anytime.",
    nextAction: 'DM @holyguacamolejaipur on Instagram or pull phone from Google Maps.',
    notes: 'Multi-outlet brand in Jaipur -> higher budget potential.',
  },
  {
    businessName: 'Lemon.io (Senior React Full-Stack Network)',
    officialWebsite: 'https://lemon.io',
    normalizedDomain: 'lemon.io',
    niche: 'Remote Contract (APAC / Global)',
    location: 'Remote (APAC / Global)',
    sourceUrl: 'https://remotive.com/remote-jobs/software-development/senior-react-full-stack-developer-2091136',
    evidenceDate: '2026-12-06',
    verifiedProblem:
      'Actively recruiting Senior React Full-stack Developers and UI/UX Designers across APAC/India/Global for vetted startup contract placements.',
    decisionMaker: 'Talent / Vetting Team',
    publicContactRoute: 'Apply via Remotive / WorkingNomads listing',
    contactVerificationStatus: 'Verified via Remotive & WorkingNomads (Dec 2026)',
    serviceOffer: 'Senior React / Next.js / TypeScript & UI/UX Contract Engineering',
    leadScore: 82,
    scoreBreakdown: { contact: 15, reviews: 20, pain: 25, demo: 22 },
    estimatedBudget: 'USD 3,500 - 6,000 / mo (Contract)',
    confidence: 'Medium-High',
    estimatedHours: 'Full-time / Contract',
    status: 'Ready for Approval',
    outreachDmDraft:
      "Hi Lemon.io team — I'm Mohit Lakhara (Jaipur, India), a Full-Stack & UI/UX Engineer specializing in React 19, Next.js, TypeScript, and Node.js. I'd love to apply for your APAC Senior React Full-stack / UI-UX track: https://mohitlakhara.vercel.app",
    outreachEmailDraft:
      "Subject: Senior React / Next.js Full-Stack Developer (APAC) — Mohit Lakhara\n\nHi Lemon.io team,\n\nI saw your Senior React Full-stack Developer opening for APAC on Remotive. I build production Next.js, React 19, TypeScript, and PostgreSQL/Prisma SaaS apps (including OptiKit on NPM with 100/100 Socket Security).\n\nPortfolio: https://mohitlakhara.vercel.app\nGitHub: https://github.com/dev-x-mohit\n\nHappy to complete your vetting flow anytime.\n\nBest,\nMohit Lakhara",
    outreachFollowUpDraft:
      "Following up on my Senior React Full-stack application via Remotive—happy to share live Next.js/TypeScript production repos anytime.",
    nextAction: 'Submit application on Remotive/WorkingNomads for Senior React Full-stack & UI/UX roles.',
    notes: 'Pulled via scripts/find-leads.ps1 on 2026-12-06.',
  },
];

async function main() {
  for (const item of NEW_PORTAL_LEADS) {
    const existing = await prisma.prospect.findUnique({
      where: { normalizedDomain: item.normalizedDomain },
      select: { id: true, status: true },
    });

    if (existing) {
      console.log(`SKIPPED (already exists #${existing.id}, ${existing.status}): ${item.businessName}`);
      continue;
    }

    const baseSlug = makeBrandSlug(item.businessName);
    const slugExists = await prisma.prospectLink.findUnique({ where: { slug: baseSlug } });
    const finalSlug = slugExists ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;

    const created = await prisma.prospect.create({
      data: {
        businessName: item.businessName,
        officialWebsite: item.officialWebsite,
        normalizedDomain: item.normalizedDomain,
        niche: item.niche,
        location: item.location,
        sourceUrl: item.sourceUrl,
        evidenceDate: item.evidenceDate,
        verifiedProblem: item.verifiedProblem,
        decisionMaker: item.decisionMaker,
        publicContactRoute: item.publicContactRoute,
        contactVerificationStatus: item.contactVerificationStatus,
        serviceOffer: item.serviceOffer,
        leadScore: item.leadScore,
        scoreBreakdownJson: JSON.stringify(item.scoreBreakdown),
        estimatedBudget: item.estimatedBudget,
        confidence: item.confidence,
        estimatedHours: item.estimatedHours,
        status: item.status,
        outreachDmDraft: item.outreachDmDraft,
        outreachEmailDraft: item.outreachEmailDraft,
        outreachFollowUpDraft: item.outreachFollowUpDraft,
        nextAction: item.nextAction,
        notes: item.notes,
        links: {
          create: {
            slug: finalSlug,
            targetPath: '/',
            channel: 'outreach',
          },
        },
        activities: {
          create: {
            type: 'created',
            summary: `Lead added via ${item.contactVerificationStatus} (${item.leadScore}/100, ${item.status})`,
            channel: 'internal',
          },
        },
      },
    });

    console.log(`CREATED #${created.id}: ${created.businessName} -> ${created.publicContactRoute} [/go/${finalSlug}]`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
