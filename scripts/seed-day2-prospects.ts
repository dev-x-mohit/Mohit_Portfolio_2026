import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { normalizeDomain } from '../lib/prospects/schema';
import { makeBrandSlug } from '../lib/prospects/helpers';

const prisma = new PrismaClient();

const DAY2_PROSPECTS = [
  {
    businessName: 'The SkinN Clinic',
    officialWebsite: 'https://theskinn.in',
    niche: 'Clinic',
    location: 'Vaishali Nagar, Jaipur',
    evidenceDate: '2026-12-05',
    verifiedProblem:
      'SSL certificate error (net::ERR_CERT_AUTHORITY_INVALID) blocks visitors with a browser security warning before the site even loads.',
    decisionMaker: 'UNKNOWN',
    publicContactRoute: 'theskinnclinic12@gmail.com | +91-7302401219',
    contactVerificationStatus: 'Verified via Search & Clinic Listing',
    serviceOffer: 'SSL fix + fast mobile-first clinic website & WhatsApp appointment booking',
    leadScore: 79,
    scoreBreakdown: { fit: 18, problem: 20, timing: 10, pay: 12, dm: 5, feasibility: 10, repeat: 4 },
    estimatedBudget: 'INR 7,500 - 12,000',
    confidence: 'Medium-High',
    estimatedHours: '12-18 hrs',
    status: 'Ready for Approval',
    outreachEmailDraft:
      "Subject: Security warning (SSL error) on theskinn.in\n\nHi team,\n\nI'm Mohit, a full-stack developer based here in Jaipur. I tried opening theskinn.in on my phone today and browsers are blocking the site with an SSL certificate warning (ERR_CERT_AUTHORITY_INVALID).\n\nWhat I spotted:\n1. Visitors see a \"Your connection is not private\" warning instead of your clinic page.\n2. Most patients looking for skin treatments in Vaishali Nagar bounce right away when they see that screen.\n\nWhy work with me?\n- I can fix the SSL/hosting setup and build a clean, fast mobile clinic page with one-tap WhatsApp appointment booking.\n- Local Jaipur support with clear INR 7,500-12,000 fixed pricing and quick 1-week turnaround.\n- Portfolio: https://mohitlakhara.vercel.app/go/theskinn\n\nNext step:\nWant me to share a quick screenshot of the exact SSL error and how we can fix it today? Reply here or call/WhatsApp +91 7850056228",
    outreachFollowUpDraft:
      "Hi team,\n\nJust following up on theskinn.in. I checked again today and the SSL security warning is still blocking visitors on mobile. Happy to help get that cleared up quickly if you haven't fixed it yet. Let me know!\n\nBest,\nMohit",
    nextAction: 'Approve & send email to theskinnclinic12@gmail.com or WhatsApp +91-7302401219.',
    notes: 'Highest-urgency Day 2 technical issue: live SSL authority error.',
  },
  {
    businessName: 'AK Interiors',
    officialWebsite: 'https://www.akinterior.in',
    niche: 'Architecture/Interior',
    location: 'Jaipur',
    evidenceDate: '2026-12-05',
    verifiedProblem:
      '18.13s mobile load; 19 console errors; 0 H1 tags; 0 WhatsApp links and 0 clickable tel: links on mobile.',
    decisionMaker: 'UNKNOWN',
    publicContactRoute: 'info@akinterior.in',
    contactVerificationStatus: 'Verified on Official Site',
    serviceOffer: 'Fast Next.js interior portfolio + WhatsApp consultation & quote flow',
    leadScore: 76,
    scoreBreakdown: { fit: 18, problem: 18, timing: 10, pay: 12, dm: 6, feasibility: 8, repeat: 4 },
    estimatedBudget: 'INR 9,000 - 15,000',
    confidence: 'Medium',
    estimatedHours: '18-24 hrs',
    status: 'Ready for Approval',
    outreachEmailDraft:
      "Subject: Mobile speed & 19 console errors on akinterior.in\n\nHi team,\n\nI'm Mohit, a full-stack web developer based in Jaipur. I checked akinterior.in on mobile today while looking at Jaipur interior firms.\n\nWhat I spotted:\n1. The site took ~18 seconds to finish loading on mobile and logged 19 console errors.\n2. There's no one-tap WhatsApp or phone link, and no main H1 heading.\n\nWhy work with me?\n- I build fast Next.js portfolio sites that showcase interior projects cleanly on phones without heavy scripts.\n- Local Jaipur collaboration with transparent INR 9,000-15,000 fixed pricing.\n- Live work: https://mohitlakhara.vercel.app/go/akinterior\n\nNext step:\nOpen to a quick 10-minute chat about speeding up your mobile portfolio? Reply here anytime.",
    outreachFollowUpDraft:
      "Hi team,\n\nQuick follow-up on akinterior.in. Those 19 console errors and the 18-second mobile load are still showing up today. I can send over a 3-point fix list if your team wants it. Let me know!\n\nBest,\nMohit",
    nextAction: 'Approve & send email to info@akinterior.in.',
    notes: 'Turnkey interior & architecture firm; high project ticket value.',
  },
  {
    businessName: 'Anand Eye Hospital',
    officialWebsite: 'https://anandeyehospital.com',
    niche: 'Clinic',
    location: 'C-Scheme, Jaipur',
    evidenceDate: '2026-12-05',
    verifiedProblem:
      'Not mobile-responsive (forced 486px desktop viewport on 375px phone); 10.26s load; 10 H1 tags; 0 WhatsApp links; 2 console errors.',
    decisionMaker: 'UNKNOWN',
    publicContactRoute: 'info@anandeyehospital.com | +91-9829051687',
    contactVerificationStatus: 'Verified on Official Site',
    serviceOffer: 'Mobile-responsive clinic redesign + one-tap WhatsApp/helpline appointment flow',
    leadScore: 75,
    scoreBreakdown: { fit: 17, problem: 18, timing: 10, pay: 12, dm: 6, feasibility: 8, repeat: 4 },
    estimatedBudget: 'INR 9,000 - 15,000',
    confidence: 'Medium',
    estimatedHours: '18-24 hrs',
    status: 'Ready for Approval',
    outreachEmailDraft:
      "Subject: Mobile layout & WhatsApp appointment flow on anandeyehospital.com\n\nHi team,\n\nI'm Mohit, a web developer in Jaipur. I checked anandeyehospital.com on my phone today and noticed a couple of things affecting patient enquiries.\n\nWhat I spotted:\n1. The site forces a 486px desktop layout on a 375px mobile screen and takes ~10 seconds to load.\n2. There are 10 H1 tags (hurts SEO clarity) and no one-tap WhatsApp appointment button.\n\nWhy work with me?\n- I build fast, mobile-first Next.js clinic websites with clean one-tap WhatsApp & phone booking.\n- Local C-Scheme/Jaipur support with clear INR 9,000-15,000 scoped pricing.\n- Portfolio: https://mohitlakhara.vercel.app/go/anandeyehospital\n\nNext step:\nWould you like me to share a 3-point mobile upgrade plan for Anand Eye Hospital? Reply here anytime.",
    outreachFollowUpDraft:
      "Hi team,\n\nJust following up on anandeyehospital.com. The 486px mobile scaling and missing WhatsApp booking button are still live today. Happy to send over a short breakdown if helpful. Let me know!\n\nBest,\nMohit",
    nextAction: 'Approve & send email to info@anandeyehospital.com or WhatsApp +91-9829051687.',
    notes: 'Established C-Scheme eye centre.',
  },
  {
    businessName: 'Goyal Hospital',
    officialWebsite: 'https://goyalhospital.com',
    niche: 'Clinic',
    location: 'Shastri Nagar, Jaipur',
    evidenceDate: '2026-12-05',
    verifiedProblem: '18.30s mobile load; 0 WhatsApp links on homepage.',
    decisionMaker: 'UNKNOWN',
    publicContactRoute: 'goyaljpr@yahoo.com | +91-7300004904',
    contactVerificationStatus: 'Verified on Official Site',
    serviceOffer: 'Mobile speed optimization + WhatsApp appointment & department directory',
    leadScore: 71,
    scoreBreakdown: { fit: 16, problem: 15, timing: 10, pay: 12, dm: 6, feasibility: 8, repeat: 4 },
    estimatedBudget: 'INR 9,000 - 15,000',
    confidence: 'Medium',
    estimatedHours: '16-22 hrs',
    status: 'Ready for Approval',
    outreachEmailDraft:
      "Subject: Mobile speed & WhatsApp booking for goyalhospital.com\n\nHi team,\n\nI'm Mohit, a full-stack developer based in Jaipur. I checked goyalhospital.com on mobile today and noticed it took ~18 seconds to load, with no direct WhatsApp appointment button.\n\nWhy work with me?\n- I build fast mobile-first Next.js hospital landing pages so patients can book or call in one tap.\n- Local Jaipur support with clear INR 9,000-15,000 fixed pricing.\n- Live work: https://mohitlakhara.vercel.app/go/goyalhospital\n\nNext step:\nOpen to a brief 10-minute call this week to see how a faster mobile version would look?",
    outreachFollowUpDraft:
      "Hi team,\n\nQuick follow-up on goyalhospital.com. That 18-second mobile load and missing WhatsApp enquiry button are easy fixes. Happy to send a 3-point checklist if useful. Let me know!\n\nBest,\nMohit",
    nextAction: 'Approve & send email to goyaljpr@yahoo.com or WhatsApp +91-7300004904.',
    notes: 'Orthopedic & joint replacement centre in Shastri Nagar.',
  },
  {
    businessName: 'Jaipur Dental Hospital',
    officialWebsite: 'https://jaipurdentalhospital.com',
    niche: 'Clinic',
    location: 'M.I. Road, Jaipur',
    evidenceDate: '2026-12-05',
    verifiedProblem: '6.88s mobile load; 0 H1 tags; 0 WhatsApp links; 1 console error.',
    decisionMaker: 'UNKNOWN',
    publicContactRoute: 'hospital@jaipurdentalhospital.com | jaipurdentalhospital@gmail.com | +91-141-2368183',
    contactVerificationStatus: 'Verified on Official Site',
    serviceOffer: 'SEO H1 structure + WhatsApp dental appointment & treatment showcase',
    leadScore: 70,
    scoreBreakdown: { fit: 16, problem: 14, timing: 10, pay: 12, dm: 6, feasibility: 8, repeat: 4 },
    estimatedBudget: 'INR 7,500 - 12,000',
    confidence: 'Medium',
    estimatedHours: '14-20 hrs',
    status: 'Ready for Approval',
    outreachEmailDraft:
      "Subject: Quick mobile & WhatsApp enquiry tip for jaipurdentalhospital.com\n\nHi team,\n\nI'm Mohit, a web developer in Jaipur. I checked jaipurdentalhospital.com on mobile today and noticed there's no main H1 heading for Google SEO and no one-tap WhatsApp appointment button on the homepage.\n\nWhy work with me?\n- I build fast, SEO-clean Next.js clinic pages with direct WhatsApp appointment booking.\n- Local Jaipur collaboration with clear INR 7,500-12,000 fixed pricing.\n- Portfolio: https://mohitlakhara.vercel.app/go/jaipurdentalhospital\n\nNext step:\nWould you like me to send over a short 3-point mobile audit for your site?",
    outreachFollowUpDraft:
      "Hi team,\n\nJust following up on jaipurdentalhospital.com. Adding a WhatsApp appointment button and fixing the H1 SEO structure are quick wins. Let me know if you'd like the checklist!\n\nBest,\nMohit",
    nextAction: 'Approve & send email to hospital@jaipurdentalhospital.com.',
    notes: 'M.I. Road dental & orthodontic centre.',
  },
  {
    businessName: 'Ideas Architects',
    officialWebsite: 'https://ideasjaipur.com',
    niche: 'Architecture/Interior',
    location: 'Jaipur',
    evidenceDate: '2026-12-05',
    verifiedProblem: '0 forms, 0 WhatsApp links, 0 H1 tags on homepage.',
    decisionMaker: 'UNKNOWN',
    publicContactRoute: 'admin@ideasjaipur.com',
    contactVerificationStatus: 'Verified on Official Site',
    serviceOffer: 'Project inquiry form + WhatsApp consultation CTA & SEO H1 structure',
    leadScore: 67,
    scoreBreakdown: { fit: 16, problem: 12, timing: 10, pay: 12, dm: 5, feasibility: 8, repeat: 4 },
    estimatedBudget: 'INR 7,500 - 12,000',
    confidence: 'Medium',
    estimatedHours: '12-18 hrs',
    status: 'Qualified',
    outreachEmailDraft:
      "Subject: Adding an inquiry form & WhatsApp CTA to ideasjaipur.com\n\nHi team,\n\nI'm Mohit, a full-stack developer based in Jaipur. I checked ideasjaipur.com on mobile today—your architecture portfolio looks great, though there's no inquiry form, no WhatsApp button, and no main H1 heading on the homepage.\n\nWhy work with me?\n- I build fast Next.js architecture portfolios with clean inquiry forms and SEO structure.\n- Local Jaipur support at INR 7,500-12,000 fixed scope.\n- Live work: https://mohitlakhara.vercel.app/go/ideasjaipur\n\nNext step:\nOpen to a quick 10-minute chat if you'd like to add an inquiry flow to the homepage?",
    outreachFollowUpDraft:
      "Hi team,\n\nQuick follow-up on ideasjaipur.com regarding the missing homepage inquiry form and H1 tag. Let me know if you'd like me to send a quick breakdown.\n\nBest,\nMohit",
    nextAction: 'Secondary outreach batch to admin@ideasjaipur.com.',
    notes: 'Multidisciplinary architecture & urban planning firm.',
  },
  {
    businessName: 'The Resort Jaipur',
    officialWebsite: 'https://www.theresortjaipur.com',
    niche: 'Hospitality',
    location: 'Tonk Road, Jaipur',
    evidenceDate: '2026-12-05',
    verifiedProblem: '0 WhatsApp links on homepage; 3 H1 tags.',
    decisionMaker: 'UNKNOWN',
    publicContactRoute: 'info@theresortjaipur.com',
    contactVerificationStatus: 'Verified on Official Site',
    serviceOffer: 'Direct WhatsApp booking & event/wedding enquiry flow',
    leadScore: 66,
    scoreBreakdown: { fit: 16, problem: 11, timing: 10, pay: 12, dm: 5, feasibility: 8, repeat: 4 },
    estimatedBudget: 'INR 7,500 - 12,000',
    confidence: 'Medium',
    estimatedHours: '12-18 hrs',
    status: 'Qualified',
    outreachEmailDraft:
      "Subject: Direct WhatsApp booking flow for theresortjaipur.com\n\nHi team,\n\nI'm Mohit, a web developer in Jaipur. I checked theresortjaipur.com on mobile today and noticed there's no one-tap WhatsApp enquiry button on the homepage for room or event bookings.\n\nWhy work with me?\n- I build fast Next.js hospitality pages with instant WhatsApp room & wedding enquiry flows.\n- Local Jaipur collaboration at INR 7,500-12,000 fixed scope.\n- Portfolio: https://mohitlakhara.vercel.app/go/theresortjaipur\n\nNext step:\nWould you be open to a quick 10-minute call this week?",
    outreachFollowUpDraft:
      "Hi team,\n\nJust following up on adding a one-tap WhatsApp booking flow to theresortjaipur.com. Happy to share a quick concept if helpful!\n\nBest,\nMohit",
    nextAction: 'Secondary outreach batch to info@theresortjaipur.com.',
    notes: 'Tonk Road resort.',
  },
  {
    businessName: 'Aim Architects',
    officialWebsite: 'https://aimarchitects.in',
    niche: 'Architecture/Interior',
    location: 'C-Scheme, Jaipur',
    evidenceDate: '2026-12-05',
    verifiedProblem: 'Already built on Next.js (3.1s), has WhatsApp, tel, and form.',
    decisionMaker: 'Ar. Manish Varshney',
    publicContactRoute: 'info@aimarchitects.in',
    contactVerificationStatus: 'Verified',
    serviceOffer: 'None needed',
    leadScore: 30,
    scoreBreakdown: { fit: 8, problem: 2, timing: 4, pay: 9, dm: 3, feasibility: 2, repeat: 2 },
    estimatedBudget: 'N/A',
    confidence: 'High',
    estimatedHours: '0',
    status: 'Rejected',
    nextAction: 'None - already modernized on Next.js.',
    notes: 'Rejected: fast Next.js site with WA, tel, and form.',
  },
  {
    businessName: 'Kabra Eye Hospital',
    officialWebsite: 'https://www.kabraeyejaipur.com',
    niche: 'Clinic',
    location: 'Sodala, Jaipur',
    evidenceDate: '2026-12-05',
    verifiedProblem: 'Already built on Next.js, has 3 WA, 7 tel, and form.',
    decisionMaker: 'UNKNOWN',
    publicContactRoute: 'kabraeyehospital@gmail.com',
    contactVerificationStatus: 'Verified',
    serviceOffer: 'None needed',
    leadScore: 32,
    scoreBreakdown: { fit: 8, problem: 2, timing: 4, pay: 10, dm: 3, feasibility: 3, repeat: 2 },
    estimatedBudget: 'N/A',
    confidence: 'High',
    estimatedHours: '0',
    status: 'Rejected',
    nextAction: 'None - already on Next.js with WA and forms.',
    notes: 'Rejected: modernized Next.js site.',
  },
  {
    businessName: 'The Heritage Resort',
    officialWebsite: 'https://www.theheritageresort.in',
    niche: 'Hospitality',
    location: 'Ajmer Road, Jaipur',
    evidenceDate: '2026-12-05',
    verifiedProblem: 'Already built on Next.js, has 3 WA and tel.',
    decisionMaker: 'UNKNOWN',
    publicContactRoute: 'Website',
    contactVerificationStatus: 'Verified',
    serviceOffer: 'None needed',
    leadScore: 31,
    scoreBreakdown: { fit: 8, problem: 2, timing: 4, pay: 10, dm: 2, feasibility: 3, repeat: 2 },
    estimatedBudget: 'N/A',
    confidence: 'High',
    estimatedHours: '0',
    status: 'Rejected',
    nextAction: 'None - already on Next.js.',
    notes: 'Rejected: modernized Next.js site.',
  },
  {
    businessName: 'Shree Om Motors',
    officialWebsite: 'https://shreeommotors-jaipur.no-website.local',
    slug: 'shreeommotors',
    niche: 'Auto Garage',
    location: 'Vaishali Nagar, Jaipur',
    evidenceDate: '2026-12-05',
    verifiedProblem:
      'No official website despite 4.7/5 rating across 100+ customer reviews (relies only on Justdial/Service Bazzar directories).',
    decisionMaker: 'UNKNOWN',
    publicContactRoute: 'shreeommotorsjpr@gmail.com | +91 9314011008',
    contactVerificationStatus: 'Verified on Local Directories',
    serviceOffer: 'Fast 1-page garage website + Google Maps + WhatsApp service & estimate booking',
    leadScore: 80,
    scoreBreakdown: { fit: 18, problem: 18, timing: 11, pay: 13, dm: 6, feasibility: 10, repeat: 4 },
    estimatedBudget: 'INR 7,500 - 12,000',
    confidence: 'Medium-High',
    estimatedHours: '12-16 hrs',
    status: 'Ready for Approval',
    outreachEmailDraft:
      "Subject: Quick website idea for Shree Om Motors (4.7★ reviews in Vaishali Nagar)\n\nHi Shree Om Motors team,\n\nI'm Mohit, a full-stack web developer based in Jaipur. I noticed you have 4.7/5 ratings across 100+ reviews in Vaishali Nagar, but no official website of your own yet.\n\nWhat I spotted:\n1. Car owners searching \"car service Vaishali Nagar\" on Google see aggregator directories instead of your own direct page.\n2. Having your own fast site with your services, location map, reviews, and a 1-tap WhatsApp quote button brings direct customers without middleman leads.\n\nWhy work with me?\n- I build fast Next.js sites with direct WhatsApp booking for INR 7,500-12,000 fixed scope (1-week delivery).\n- Portfolio: https://mohitlakhara.vercel.app/go/shreeommotors\n\nNext step:\nIf you'd like, I can build a quick 1-page sample preview for Shree Om Motors so you can see how it looks before deciding. Reply here or WhatsApp me!",
    outreachFollowUpDraft:
      "Hi team,\n\nJust following up on my note about setting up a clean website for Shree Om Motors. With 100+ great reviews, having your own Google-searchable page with a WhatsApp quote button is an easy win. Let me know if you'd like to see a quick sample!\n\nBest,\nMohit",
    nextAction: 'Approve & send email to shreeommotorsjpr@gmail.com or WhatsApp +91 9314011008.',
    notes: 'Tier A (80/100): High review volume + verified email & phone + no website.',
  },
  {
    businessName: 'Aunties Cafe',
    officialWebsite: 'https://auntiescafe-jaipur.no-website.local',
    slug: 'auntiescafe',
    niche: 'Cafe',
    location: 'C-Scheme, Jaipur',
    evidenceDate: '2026-12-05',
    verifiedProblem:
      'Long-standing C-Scheme cafe favorite with no official website (relies only on food aggregators & Justdial).',
    decisionMaker: 'UNKNOWN',
    publicContactRoute: '+91 98280 11184 (verified phone; no public email)',
    contactVerificationStatus: 'Phone Verified on Directory',
    serviceOffer: 'Mobile-first digital menu, location & WhatsApp table/takeaway order page',
    leadScore: 73,
    scoreBreakdown: { fit: 17, problem: 16, timing: 10, pay: 11, dm: 5, feasibility: 10, repeat: 4 },
    estimatedBudget: 'INR 6,000 - 10,000',
    confidence: 'Medium',
    estimatedHours: '10-14 hrs',
    status: 'Ready for Approval',
    outreachEmailDraft:
      "Hi Aunties Cafe team, I'm Mohit, a web developer in Jaipur (https://mohitlakhara.vercel.app/go/auntiescafe). Aunties Cafe is a C-Scheme favorite, though you don't have your own official website yet—only aggregator listings. I build fast mobile menu + WhatsApp takeaway/table-booking sites for INR 6,000-10,000 so local customers can find your menu and message you directly without Zomato/Swiggy commissions. Would you like to see a quick sample layout?",
    outreachFollowUpDraft:
      "Hi team, just following up on a quick digital menu & WhatsApp order page for Aunties Cafe. Happy to share a 1-page sample if useful!",
    nextAction: 'Send WhatsApp pitch to +91 98280 11184.',
    notes: 'No public email; use Open WhatsApp Pitch.',
  },
  {
    businessName: 'Holy Guacamole!',
    officialWebsite: 'https://holyguacamole-jaipur.no-website.local',
    slug: 'holyguacamole',
    niche: 'Cafe',
    location: 'Vaishali Nagar & C-Scheme, Jaipur',
    evidenceDate: '2026-12-05',
    verifiedProblem:
      'Popular multi-branch cafe (Vaishali Nagar & C-Scheme) with no official website (managed only via Zomato/Swiggy/Magicpin).',
    decisionMaker: 'UNKNOWN',
    publicContactRoute: '+91 97993 92269 (verified phone; no public email)',
    contactVerificationStatus: 'Phone Verified on Directory',
    serviceOffer: 'Multi-branch cafe showcase + QR/mobile menu + WhatsApp table reservation',
    leadScore: 72,
    scoreBreakdown: { fit: 17, problem: 16, timing: 10, pay: 11, dm: 5, feasibility: 9, repeat: 4 },
    estimatedBudget: 'INR 7,500 - 12,000',
    confidence: 'Medium',
    estimatedHours: '12-16 hrs',
    status: 'Ready for Approval',
    outreachEmailDraft:
      "Hi Holy Guacamole team, I'm Mohit, a web developer here in Jaipur (https://mohitlakhara.vercel.app/go/holyguacamole). I noticed you have branches in both Vaishali Nagar and C-Scheme, but no official website of your own yet. A fast mobile site with your menu, both branch locations, and a 1-tap WhatsApp table booking button helps capture direct diners without aggregator fees (INR 7,500-12,000 fixed scope). Want to see a quick sample?",
    outreachFollowUpDraft:
      "Hi team, just checking if you'd like to see a quick 1-page website sample for Holy Guacamole's Vaishali Nagar & C-Scheme branches.",
    nextAction: 'Send WhatsApp pitch to +91 97993 92269.',
    notes: 'Two branches -> strong ability to pay.',
  },
  {
    businessName: 'Chayug Tea Bistro',
    officialWebsite: 'https://chayug-jaipur.no-website.local',
    slug: 'chayug',
    niche: 'Cafe',
    location: 'Vaishali Nagar, Jaipur',
    evidenceDate: '2026-12-05',
    verifiedProblem: 'Popular Amrapali Circle tea bistro with no official website (Instagram/listings only).',
    decisionMaker: 'UNKNOWN',
    publicContactRoute: 'Instagram @chayug (phone/email pending verification)',
    contactVerificationStatus: 'Instagram Verified; Phone Pending',
    serviceOffer: 'Aesthetic tea bistro menu + WhatsApp reservation & catering enquiry page',
    leadScore: 66,
    scoreBreakdown: { fit: 16, problem: 15, timing: 9, pay: 10, dm: 4, feasibility: 9, repeat: 3 },
    estimatedBudget: 'INR 6,000 - 10,000',
    confidence: 'Low-Medium',
    estimatedHours: '10-14 hrs',
    status: 'Qualified',
    outreachDmDraft:
      "Hi Chayug team,\n\nI'm Mohit, a web developer based here in Jaipur. I've seen your Amrapali Circle spot around Vaishali Nagar and love the vibe, though I couldn't find an official website for your menu or table bookings on Google.\n\nI build fast mobile menu and WhatsApp reservation pages for local cafes (usually around INR 6,000-10,000, ready in a few days). Here's my work: https://mohitlakhara.vercel.app/go/chayug\n\nWant me to put together a quick 1-page sample for Chayug so you can see how it looks? No pressure at all.\n\nBest,\nMohit (+91 7850056228)",
    nextAction: 'DM @chayug on Instagram or grab phone number from Google Maps.',
    notes: 'Aesthetic brand fit.',
  },
];

async function main() {
  // Clean up earlier nowebsite* pseudo-domains if present
  await prisma.prospect.deleteMany({
    where: { normalizedDomain: { startsWith: 'no-website.' } },
  });

  for (const item of DAY2_PROSPECTS) {
    const normalizedDomain = normalizeDomain(item.officialWebsite);
    const slug = ('slug' in item && item.slug) ? item.slug : makeBrandSlug(normalizedDomain);

    const existing = await prisma.prospect.findUnique({ where: { normalizedDomain } });
    if (existing) {
      await prisma.prospect.update({
        where: { id: existing.id },
        data: {
          businessName: item.businessName,
          outreachEmailDraft: item.outreachEmailDraft ?? existing.outreachEmailDraft,
          outreachDmDraft: ('outreachDmDraft' in item && item.outreachDmDraft) ? item.outreachDmDraft : existing.outreachDmDraft,
          outreachFollowUpDraft: item.outreachFollowUpDraft ?? existing.outreachFollowUpDraft,
        },
      });
      console.log(`Updated existing: ${item.businessName} (${normalizedDomain})`);
      continue;
    }

    const slugConflict = await prisma.prospectLink.findUnique({ where: { slug } });
    const finalSlug = slugConflict ? `${slug}2` : slug;

    const created = await prisma.prospect.create({
      data: {
        businessName: item.businessName,
        officialWebsite: item.officialWebsite,
        normalizedDomain,
        niche: item.niche,
        location: item.location,
        sourceUrl: item.officialWebsite,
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
        outreachEmailDraft: item.outreachEmailDraft ?? null,
        outreachFollowUpDraft: item.outreachFollowUpDraft ?? null,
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
            summary: `Day 2 research & mobile audit (${item.leadScore}/100, ${item.status})`,
            channel: 'internal',
          },
        },
      },
    });
    console.log(`Seeded Day 2 #${created.id}: ${created.businessName} (${created.leadScore}/100 - ${created.status}) [/go/${finalSlug}]`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
