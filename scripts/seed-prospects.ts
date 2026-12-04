import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { normalizeDomain } from '../lib/prospects/schema';
import { makeBrandSlug } from '../lib/prospects/helpers';

const prisma = new PrismaClient();

const INITIAL_PROSPECTS = [
  {
    businessName: 'Camellia Jaipur (A Boutique Homestay)',
    officialWebsite: 'https://camelliajaipur.com',
    niche: 'Hospitality',
    location: 'Civil Lines, Jaipur',
    sourceUrl: 'https://camelliajaipur.com',
    evidenceDate: '2026-12-04',
    verifiedProblem:
      'WordPress 7.1.5 site took 17.86s mobile load; 3 broken Google-hosted images (lh3.googleusercontent.com); 0 WhatsApp links, 0 clickable tel: links, 0 forms on homepage.',
    decisionMaker: 'Pushpendra Jhala & Sneh Jhala (Founders/Hosts)',
    publicContactRoute: '+91 8769251933 (verified on /contact; no public email)',
    contactVerificationStatus: 'Phone Verified on /contact',
    serviceOffer: 'Direct-booking & WhatsApp enquiry Next.js overhaul + gallery fix',
    leadScore: 78,
    scoreBreakdown: { fit: 18, problem: 18, timing: 10, pay: 12, dm: 7, feasibility: 9, repeat: 4 },
    estimatedBudget: 'INR 9,000 - 15,000',
    confidence: 'Medium',
    estimatedHours: '20-28 hrs',
    status: 'Qualified',
    outreachEmailDraft:
      "Subject: Quick mobile check on camelliajaipur.com (speed & broken photos)\n\nHi Pushpendra and Sneh,\n\nI'm Mohit, a full-stack web developer based here in Jaipur. I checked camelliajaipur.com on my phone while looking at Civil Lines boutique stays, and your property looks lovely.\n\nWhat I spotted:\n1. The homepage took around 18 seconds to load on mobile.\n2. 3 Google-hosted gallery photos aren't rendering.\n3. There's no one-tap WhatsApp or booking enquiry button on the front page.\n\nWhy work with me?\n- I'm local to Jaipur, so we can hop on a quick call or meet in person whenever needed.\n- I build fast, mobile-first Next.js sites (under 2s load) with direct WhatsApp booking flows so guests don't bounce back to MakeMyTrip or Booking.com.\n- Transparent, fixed-scope pricing (typically INR 9,000-15,000) with no agency overhead. You can see my live work here: https://mohitlakhara.vercel.app/projects\n\nNext step:\nIf you'd like, I can build a quick 1-page mobile preview for Camellia Jaipur or just email you the broken image links. Let me know here or at https://mohitlakhara.vercel.app/contact",
    outreachFollowUpDraft:
      "Hi Pushpendra and Sneh,\n\nJust checking if you saw my earlier note on camelliajaipur.com. The 18-second mobile load and the 3 broken Google gallery photos are easy fixes before the December rush picks up. I recorded a quick 2-minute walkthrough on my phone showing where they're breaking. Want me to send it over?\n\nBest,\nMohit",
    nextAction: 'Verify direct email/WhatsApp on /contact page, then request approval for outreach + optional mini-demo.',
    notes: 'Peak Dec tourism season. No explicit RFP; opportunity inferred from verified UX/speed gaps.',
  },
  {
    businessName: 'Kailash Heritage',
    officialWebsite: 'https://kailashheritage.com',
    niche: 'Hospitality',
    location: 'Bani Park, Jaipur',
    sourceUrl: 'https://kailashheritage.com',
    evidenceDate: '2026-12-04',
    verifiedProblem:
      'WordPress 7.1.5 site took 15.20s mobile load; 0 WhatsApp links, 0 clickable tel: links on homepage; 0 H1 tags; 2 console 404 errors.',
    decisionMaker: 'Sarita Mehta, Rajesh Mehta, Om Prakash Mehta, Nilesh Mehta (Directors, Kailash Realventures Pvt Ltd)',
    publicContactRoute: 'info@kailashheritage.com | +91 9257043905',
    contactVerificationStatus: 'Verified on Official Site',
    serviceOffer: 'Mobile-first heritage hotel redesign + instant WhatsApp booking flow + SEO structure',
    leadScore: 77,
    scoreBreakdown: { fit: 18, problem: 16, timing: 10, pay: 13, dm: 8, feasibility: 8, repeat: 4 },
    estimatedBudget: 'INR 11,000 - 15,000',
    confidence: 'Medium',
    estimatedHours: '24-30 hrs',
    status: 'Ready for Approval',
    outreachEmailDraft:
      "Subject: Mobile speed & direct WhatsApp booking for kailashheritage.com\n\nHi Rajesh and team,\n\nI'm Mohit, a Jaipur-based full-stack developer. I ran a quick mobile check on kailashheritage.com today.\n\nWhat I spotted:\n1. The homepage took ~15 seconds to load on a phone.\n2. There's no tap-to-call or WhatsApp room enquiry button on the front page.\n3. Missing H1 heading and 2 console 404 errors.\n\nWhy work with me?\n- I build fast Next.js and React websites tailored for mobile guests, instead of slow WordPress templates.\n- Since I'm right here in Jaipur, we get fast 1-2 week turnaround and clear INR 11,000-15,000 scoped pricing.\n- Live work: https://mohitlakhara.vercel.app\n\nNext step:\nWant to hop on a quick 10-minute call this week? Happy to share a 3-point mobile upgrade plan: https://mohitlakhara.vercel.app/contact",
    outreachFollowUpDraft:
      "Hi Rajesh and team,\n\nJust following up on my note about kailashheritage.com. That 15-second mobile load and missing WhatsApp enquiry button are quick wins if you're looking for more direct Bani Park bookings. I put together a 3-point mobile checklist for your team. Shall I email it across?\n\nBest,\nMohit",
    nextAction: 'Review and send personalized email/WhatsApp outreach to info@kailashheritage.com / +91 9257043905.',
    notes: 'Part of Kailash Group of Hotels -> strong repeat/multi-property upside.',
  },
  {
    businessName: 'The LIV Hotel',
    officialWebsite: 'https://thelivhotel.com',
    niche: 'Hospitality',
    location: 'C-Scheme, Jaipur',
    sourceUrl: 'https://thelivhotel.com',
    evidenceDate: '2026-12-04',
    verifiedProblem:
      'WordPress 6.6.12 site took 20.56s mobile load; 9/50 broken images; 11 H1 tags; 0 forms on homepage; 8 console errors; email typo care@thelivehotel.com in HTML alongside care@thelivhotel.com.',
    decisionMaker: 'Jaimni Uberoi & Ishan Uberoi (Founders/Management, JMOHANCO Enterprise)',
    publicContactRoute: 'care@thelivhotel.com | +91-9216111995 (Sales) | +91-141-2365781',
    contactVerificationStatus: 'Verified on Official Site',
    serviceOffer: 'Fast Next.js boutique hotel showcase + room enquiry form + broken media/email fix',
    leadScore: 76,
    scoreBreakdown: { fit: 18, problem: 18, timing: 10, pay: 12, dm: 7, feasibility: 7, repeat: 4 },
    estimatedBudget: 'INR 11,000 - 15,000',
    confidence: 'Medium',
    estimatedHours: '24-32 hrs',
    status: 'Ready for Approval',
    outreachEmailDraft:
      "Subject: Spotted 9 broken images & an email typo on thelivhotel.com\n\nHi Jaimni and Ishan,\n\nI'm Mohit, a full-stack developer here in Jaipur. I checked thelivhotel.com on mobile today and wanted to flag a few things that are easy to miss.\n\nWhat I spotted:\n1. 9 images on the homepage aren't loading.\n2. There's no room enquiry form on the landing page, and mobile load took ~20 seconds.\n3. One email link has a typo (care@thelivehotel.com instead of care@thelivhotel.com).\n\nWhy work with me?\n- I build high-speed Next.js web apps and hotel showcases that load cleanly on mobile without bloated plugins.\n- Being in Jaipur, I can coordinate directly with your team and deliver a clean fix or full redesign in 1-2 weeks.\n- Live projects & code: https://mohitlakhara.vercel.app/projects and https://github.com/dev-x-mohit\n\nNext step:\nWant me to send over the exact list of broken image URLs, or hop on a quick 10-minute call? Reach me anytime at https://mohitlakhara.vercel.app/contact",
    outreachFollowUpDraft:
      "Hi Jaimni and Ishan,\n\nQuick follow-up on thelivhotel.com. I checked again today. Those 9 broken homepage images, the missing enquiry form, and the care@thelivehotel.com email typo are still live on mobile. I've got the exact list of broken URLs ready if you want to pass it to your team. Shall I send it over?\n\nBest,\nMohit",
    nextAction: 'Send outreach to Jaimni/Ishan Uberoi via care@thelivhotel.com or +91-9216111995.',
    notes: 'Playwright MCP hit Cloudflare check, while Puppeteer loaded full DOM (20.56s).',
  },
  {
    businessName: 'Divine Boutique Hotel',
    officialWebsite: 'https://divineboutiquehotel.com',
    niche: 'Hospitality',
    location: 'Adarsh Nagar, Jaipur',
    sourceUrl: 'https://divineboutiquehotel.com',
    evidenceDate: '2026-12-04',
    verifiedProblem:
      'Mixed Content security warnings on HTTPS; 1 broken image (Crazy Bite Resto Lounge); 0 H1 tags; 0 WhatsApp links and 0 clickable tel: links on mobile; 3 console errors.',
    decisionMaker: 'UNKNOWN',
    publicContactRoute: 'info@divineboutiquehotel.com | +91-9001992727 | 0141-4042809',
    contactVerificationStatus: 'Verified on Official Site',
    serviceOffer: 'HTTPS/Mixed-Content cleanup + mobile-first redesign with WhatsApp & click-to-call',
    leadScore: 74,
    scoreBreakdown: { fit: 17, problem: 16, timing: 10, pay: 11, dm: 6, feasibility: 10, repeat: 4 },
    estimatedBudget: 'INR 7,500 - 12,000',
    confidence: 'Medium',
    estimatedHours: '16-24 hrs',
    status: 'Ready for Approval',
    outreachEmailDraft:
      "Subject: Quick security & mobile fix for divineboutiquehotel.com\n\nHi team,\n\nI'm Mohit, a web developer based in Jaipur. I opened divineboutiquehotel.com on mobile today and noticed a few issues affecting guest trust and bookings.\n\nWhat I spotted:\n1. Browsers flag Mixed Content warnings (insecure HTTP assets loading on your HTTPS page).\n2. The Crazy Bite Resto Lounge image is broken.\n3. No one-tap WhatsApp or phone call button on mobile.\n\nWhy work with me?\n- I handle both the technical cleanup (HTTPS, broken assets, SEO tags) and mobile UX in one go.\n- Fast, fixed-price local delivery (INR 7,500-12,000) with zero agency fluff.\n- See my work at https://mohitlakhara.vercel.app\n\nNext step:\nWould you like me to send over the exact list of HTTP links causing the warning? You can reply here or reach me at https://mohitlakhara.vercel.app/contact",
    outreachFollowUpDraft:
      "Hi team,\n\nJust checking if my note about divineboutiquehotel.com reached the right person. The Mixed Content HTTPS warnings and that broken Crazy Bite image are still popping up on mobile, and there's no sticky WhatsApp button yet. Happy to send the 2-minute fix list over. Just reply here if you'd like it.\n\nBest,\nMohit",
    nextAction: 'Send personalized email to info@divineboutiquehotel.com highlighting Mixed Content & mobile CTA gaps.',
    notes: 'Decision-maker name UNKNOWN; address email to Hotel Manager / Owner.',
  },
  {
    businessName: 'Coach-Up Language Institute',
    officialWebsite: 'https://coachuplanguage.com',
    niche: 'Coaching',
    location: 'Jaipur',
    sourceUrl: 'https://coachuplanguage.com',
    evidenceDate: '2026-12-04',
    verifiedProblem:
      'WordPress 7.1.5 site took 5.64s initial HTML and 31.89s full mobile load; 0 H1 tags; 0 clickable tel: links on mobile.',
    decisionMaker: 'Priyanca Patel (Founder / Master Trainer)',
    publicContactRoute: 'info@coachuplanguage.com | WhatsApp: +91 9958910909',
    contactVerificationStatus: 'Email & WhatsApp on Site (verify MX before sending)',
    serviceOffer: 'High-speed Next.js IELTS/language lead-gen site + demo-class & WhatsApp booking flow',
    leadScore: 74,
    scoreBreakdown: { fit: 17, problem: 15, timing: 10, pay: 11, dm: 8, feasibility: 9, repeat: 4 },
    estimatedBudget: 'INR 7,500 - 12,000',
    confidence: 'Medium',
    estimatedHours: '16-22 hrs',
    status: 'Ready for Approval',
    outreachEmailDraft:
      "Subject: Mobile load time (31s) & student enquiries on coachuplanguage.com\n\nHi Priyanca,\n\nI'm Mohit, a full-stack developer here in Jaipur. I checked coachuplanguage.com on mobile today and noticed a couple of gaps that usually cost coaching centres student enquiries.\n\nWhat I spotted:\n1. The site took ~31 seconds to finish loading on mobile.\n2. There's no one-tap phone link or main H1 heading on the homepage.\n\nWhy work with me?\n- I build fast Next.js landing pages that load in under 2 seconds on mobile, with instant demo-class & WhatsApp enquiry capture.\n- Direct solo-developer pricing (INR 7,500-12,000) and quick 1-week turnaround before your next IELTS batch.\n- Portfolio & live projects: https://mohitlakhara.vercel.app/projects\n\nNext step:\nIf you're open to it, I'd love to show you a quick 10-minute walkthrough of what a faster version could look like. Reply here or book a slot at https://mohitlakhara.vercel.app/contact",
    outreachFollowUpDraft:
      "Hi Priyanca,\n\nJust following up on my earlier email about coachuplanguage.com. On mobile it's still taking around 31 seconds to load, and students can't tap to call directly from the homepage. I can send over a quick before/after concept for your next IELTS batch if you're interested. Let me know!\n\nBest,\nMohit",
    nextAction: 'Send personalized outreach to Priyanca Patel (info@coachuplanguage.com).',
    notes: 'Slowest mobile load in entire audit (31.89s).',
  },
  {
    businessName: 'Jaipur Handcrafts (Jaipur Handcraft Jewel)',
    officialWebsite: 'https://www.jaipurhandcraftjewel.com',
    niche: 'Handicraft/Jewellery',
    location: 'Shastri Nagar, Jaipur',
    sourceUrl: 'https://www.jaipurhandcraftjewel.com',
    evidenceDate: '2026-12-04',
    verifiedProblem:
      "Forced 555px desktop viewport on 375px mobile; 0 H1 tags; 0 WhatsApp links, 0 tel: links; JS TypeError (Cannot set properties of null 'innerHTML') + two 404s; thin 742-char text.",
    decisionMaker: 'UNKNOWN',
    publicContactRoute: 'contact@jaipurhandcraftjewel.com | jaipurhandcraftjewel@gmail.com',
    contactVerificationStatus: 'Verified on Official Site',
    serviceOffer: 'Mobile-first wholesale jewellery catalogue + WhatsApp/RFQ enquiry flow',
    leadScore: 73,
    scoreBreakdown: { fit: 17, problem: 18, timing: 10, pay: 11, dm: 5, feasibility: 8, repeat: 4 },
    estimatedBudget: 'INR 9,000 - 15,000',
    confidence: 'Medium',
    estimatedHours: '20-28 hrs',
    status: 'Ready for Approval',
    outreachEmailDraft:
      "Subject: Mobile layout & JS fix for jaipurhandcraftjewel.com\n\nHi team,\n\nI'm Mohit, a full-stack developer based in Jaipur. I checked jaipurhandcraftjewel.com on my phone today and spotted a few issues that make it tough for wholesale buyers on mobile.\n\nWhat I spotted:\n1. The site forces a 555px desktop layout on a 375px phone screen instead of scaling cleanly.\n2. There's a JavaScript runtime error (innerHTML of null) and 2 broken 404 assets.\n3. No one-tap WhatsApp or phone button for quick wholesale enquiries.\n\nWhy work with me?\n- I build fast, mobile-first Next.js product catalogues with direct WhatsApp RFQ buttons so overseas and domestic buyers can enquire in one tap.\n- Being local to Jaipur, I can coordinate directly with your Shastri Nagar team with clear INR 9,000-15,000 fixed pricing.\n- Portfolio & live projects: https://mohitlakhara.vercel.app/projects\n\nNext step:\nWant me to share a 2-minute breakdown of the JS errors and how a mobile-first wholesale catalogue would look? Reach me here or at https://mohitlakhara.vercel.app/contact",
    outreachFollowUpDraft:
      "Hi team,\n\nJust following up on jaipurhandcraftjewel.com. I checked Shastri Nagar wholesale listings on a 375px phone screen today. That forced 555px desktop layout, the innerHTML JavaScript error, and 2 broken 404 assets are still live after 7 seconds of loading. I've got the exact error details ready for your developer. Want me to email them across?\n\nBest,\nMohit",
    nextAction: 'Send email to contact@jaipurhandcraftjewel.com with mobile viewport & JS error findings.',
    notes: 'Wholesale sterling silver & gemstone jewellery exporter.',
  },
  {
    businessName: 'Khatritex',
    officialWebsite: 'https://www.khatritex.in',
    niche: 'Handicraft/Jewellery',
    location: 'Jaipur',
    sourceUrl: 'https://www.khatritex.in',
    evidenceDate: '2026-12-04',
    verifiedProblem:
      '5.17s initial HTML / 15.80s mobile load; 0 WhatsApp links, 0 tel: links, 0 forms on homepage; 406px viewport scaling on 375px device; only 9 images on homepage.',
    decisionMaker: 'Heera Khatri (Chairman/Director), Mukul Khatri (Owner / BD Head)',
    publicContactRoute: 'Info@Khatritex.in | Khatritexstyles@gmail.com (verified on /contact)',
    contactVerificationStatus: 'Verified on /contact',
    serviceOffer: 'B2B/Export block-print textile catalogue + sample request & WhatsApp RFQ',
    leadScore: 72,
    scoreBreakdown: { fit: 17, problem: 15, timing: 10, pay: 11, dm: 7, feasibility: 8, repeat: 4 },
    estimatedBudget: 'INR 9,000 - 15,000',
    confidence: 'Medium',
    estimatedHours: '20-28 hrs',
    status: 'Qualified',
    outreachEmailDraft:
      "Subject: B2B mobile speed & sample-request flow for khatritex.in\n\nHi Mukul and Heera,\n\nI'm Mohit, a web developer here in Jaipur. I was looking at Jaipur block-print exporters on mobile and checked khatritex.in.\n\nWhat I spotted:\n1. The site took ~15.8 seconds to load on mobile (and over 5 seconds just for initial HTML).\n2. There's no WhatsApp button, clickable phone link, or sample-request form on the homepage.\n3. The viewport scales to 406px on a 375px phone screen.\n\nWhy work with me?\n- I build fast Next.js B2B catalogues with instant WhatsApp and sample-request flows tailored for textile buyers.\n- Direct local collaboration in Jaipur with transparent INR 9,000-15,000 scoped delivery.\n- Portfolio: https://mohitlakhara.vercel.app\n\nNext step:\nWould you be open to a quick 10-minute chat this week about a faster B2B catalogue for Khatritex? Reach me here or at https://mohitlakhara.vercel.app/contact",
    outreachFollowUpDraft:
      "Hi Mukul and Heera,\n\nQuick follow-up on khatritex.in. I'm reaching out because that 15.8-second mobile load and the missing sample-request form on the homepage are easy fixes for B2B buyers. I've put together a 3-point improvement list for your team. Want me to send it over?\n\nBest,\nMohit",
    nextAction: 'Check /contact page or LinkedIn for Mukul Khatri before outreach.',
    notes: 'Established since 1989; strong B2B export fit.',
  },
  {
    businessName: 'Eduvoyager',
    officialWebsite: 'https://eduvoyagerimmigration.com',
    niche: 'Coaching',
    location: 'Jaipur',
    sourceUrl: 'https://eduvoyagerimmigration.com',
    evidenceDate: '2026-12-04',
    verifiedProblem: 'WordPress 6.9.12 site took 15.48s on mobile; 1 broken S3 partner logo image returning 404.',
    decisionMaker: 'Anand Singh (Founder)',
    publicContactRoute: 'WhatsApp: +91 7014278977 / +91 8529442366 (verified on site)',
    contactVerificationStatus: 'WhatsApp & Phone Verified on Site',
    serviceOffer: 'Speed optimization + IELTS/SAT lead-gen funnel & broken asset fix',
    leadScore: 71,
    scoreBreakdown: { fit: 16, problem: 13, timing: 10, pay: 12, dm: 7, feasibility: 9, repeat: 4 },
    estimatedBudget: 'INR 7,500 - 11,000',
    confidence: 'Medium',
    estimatedHours: '14-20 hrs',
    status: 'Qualified',
    outreachEmailDraft:
      "Subject: Mobile speed & broken partner logo on eduvoyagerimmigration.com\n\nHi Anand,\n\nI'm Mohit, a full-stack developer in Jaipur. I checked eduvoyagerimmigration.com on mobile today and noticed a couple of quick wins for IELTS and SAT student enquiries.\n\nWhat I spotted:\n1. The WordPress site took ~15.5 seconds to load on mobile.\n2. One partner logo hosted on S3 is returning a 404 broken image.\n\nWhy work with me?\n- I build fast Next.js landing pages (under 2s load) so students don't drop off before booking a counselling call.\n- Local Jaipur support with clear INR 7,500-11,000 pricing and 1-week turnaround.\n- Live work: https://mohitlakhara.vercel.app/projects\n\nNext step:\nWant me to send over the broken S3 image URL and a quick speed breakdown? Reply here or reach me at https://mohitlakhara.vercel.app/contact",
    outreachFollowUpDraft:
      "Hi Anand,\n\nJust checking if you saw my earlier note on eduvoyagerimmigration.com. I checked again today. That 15.5-second mobile load and the broken S3 partner logo returning a 404 are still showing up for IELTS students. I've got the exact broken URL ready if your team wants to fix it. Let me know!\n\nBest,\nMohit",
    nextAction: "Verify Anand Singh's LinkedIn/email on contact page before outreach.",
    notes: 'IELTS & SAT coaching + study abroad.',
  },
  {
    businessName: 'Jai Texart',
    officialWebsite: 'https://jaitexart.com',
    niche: 'Handicraft/Jewellery',
    location: 'Jaipur',
    sourceUrl: 'https://jaitexart.com',
    evidenceDate: '2026-12-04',
    verifiedProblem: '12.35s mobile load; 0 WhatsApp links, 0 forms on homepage; 0 H1 tags; 388px viewport width on 375px screen.',
    decisionMaker: 'Udit Kumar Sethia & Hemant Kumar Sethia (Designated Partners, Jai Texart LLP)',
    publicContactRoute: 'jaitexart@gmail.com | 3 tel: links on site',
    contactVerificationStatus: 'Verified on Official Site',
    serviceOffer: 'Wholesale block-print lookbook + WhatsApp/form B2B enquiry flow',
    leadScore: 70,
    scoreBreakdown: { fit: 16, problem: 14, timing: 10, pay: 11, dm: 7, feasibility: 8, repeat: 4 },
    estimatedBudget: 'INR 9,000 - 13,000',
    confidence: 'Medium',
    estimatedHours: '18-24 hrs',
    status: 'Qualified',
    outreachEmailDraft:
      "Subject: Mobile lookbook & WhatsApp RFQ for jaitexart.com\n\nHi Udit and Hemant,\n\nI'm Mohit, a full-stack developer based in Jaipur. I checked jaitexart.com on mobile today while looking at Jaipur block-print manufacturers.\n\nWhat I spotted:\n1. The homepage took ~12.3 seconds to load on mobile.\n2. There's no WhatsApp button or wholesale enquiry form on the front page.\n3. Missing main H1 heading and slight 388px horizontal scaling on a 375px screen.\n\nWhy work with me?\n- I build clean, fast Next.js textile lookbooks with one-tap WhatsApp wholesale enquiry flows.\n- Local Jaipur collaboration with transparent INR 9,000-13,000 pricing.\n- Portfolio: https://mohitlakhara.vercel.app\n\nNext step:\nOpen to a quick 10-minute chat about turning your homepage into a faster B2B enquiry funnel? Reach me here or at https://mohitlakhara.vercel.app/contact",
    outreachFollowUpDraft:
      "Hi Udit and Hemant,\n\nQuick follow-up on jaitexart.com. I checked again. Adding a one-tap WhatsApp wholesale button, an enquiry form, and fixing that 12.3-second mobile load can make B2B enquiries much smoother for Jaipur textile buyers. I've got a 3-point checklist ready for you. Want me to email it over?\n\nBest,\nMohit",
    nextAction: 'Draft B2B lookbook + WhatsApp enquiry pitch.',
    notes: 'LLP registered; wholesale block-printed textiles.',
  },
  {
    businessName: 'Parishkar Coaching Institute',
    officialWebsite: 'https://www.parishkarcoachinginstitute.org',
    niche: 'Coaching',
    location: 'Bapu Nagar, Jaipur',
    sourceUrl: 'https://www.parishkarcoachinginstitute.org',
    evidenceDate: '2026-12-04',
    verifiedProblem: 'WordPress 6.9.4 site took 14.48s on mobile; 0 WhatsApp links on homepage; 0 H1 tags.',
    decisionMaker: 'Dr. Raghav Prakash (Founder/Director) & Dr. Savita Paiwal',
    publicContactRoute: 'info@parishkarcoachinginstitute.org | 8875008871',
    contactVerificationStatus: 'Verified on Official Site',
    serviceOffer: 'Fast Next.js course & batch-enquiry landing pages with WhatsApp lead capture',
    leadScore: 68,
    scoreBreakdown: { fit: 15, problem: 13, timing: 10, pay: 13, dm: 5, feasibility: 8, repeat: 4 },
    estimatedBudget: 'INR 9,000 - 15,000',
    confidence: 'Low-Medium',
    estimatedHours: '20-26 hrs',
    status: 'Qualified',
    outreachEmailDraft:
      "Subject: Mobile speed & WhatsApp enquiry capture on parishkarcoachinginstitute.org\n\nHi Dr. Prakash and team,\n\nI'm Mohit, a full-stack developer based in Jaipur. I checked parishkarcoachinginstitute.org on mobile today and spotted a couple of quick improvements for student admissions.\n\nWhat I spotted:\n1. The homepage took ~14.5 seconds to finish loading on mobile.\n2. There's no one-tap WhatsApp link on the front page, and no main H1 heading.\n\nWhy work with me?\n- I build fast Next.js course landing pages that load in under 2 seconds on student phones and route enquiries straight to WhatsApp.\n- Direct local Jaipur developer with fixed INR 9,000-15,000 scope for batch landing pages.\n- Live work: https://mohitlakhara.vercel.app/projects\n\nNext step:\nIf you're planning any website updates for upcoming RAS batches, I'd be glad to share a quick 10-minute walkthrough: https://mohitlakhara.vercel.app/contact",
    outreachFollowUpDraft:
      "Hi team,\n\nJust following up on my note about parishkarcoachinginstitute.org. That 14-second mobile load and missing WhatsApp button on the homepage are quick fixes before the next admission cycle. I can send over a 3-point mobile audit if helpful. Let me know!\n\nBest,\nMohit",
    nextAction: 'Secondary outreach target; larger institution so longer sales cycle expected.',
    notes: 'Well-established RAS/competitive exam institute.',
  },
  {
    businessName: 'Shauryaaksh Homestay',
    officialWebsite: 'https://shauryaakshhomestay.com',
    niche: 'Hospitality',
    location: 'Bani Park, Jaipur',
    sourceUrl: 'https://shauryaakshhomestay.com',
    evidenceDate: '2026-12-04',
    verifiedProblem: '7.03s load, 3 console 404s, 0 forms, 0 H1; already has 3 WA & 5 tel links.',
    decisionMaker: 'Dr. Punit Lekhra & Dr. Banmala Dubey Lekhra',
    publicContactRoute: 'shauryaakshjaipur@gmail.com',
    contactVerificationStatus: 'Verified on Official Site',
    serviceOffer: 'Booking form & 404 cleanup',
    leadScore: 63,
    scoreBreakdown: { fit: 14, problem: 10, timing: 8, pay: 11, dm: 8, feasibility: 9, repeat: 3 },
    estimatedBudget: 'INR 6,000 - 9,000',
    confidence: 'Low',
    estimatedHours: '12-16 hrs',
    status: 'Deferred',
    nextAction: 'Tier C - revisit only if Tier B hospitality pipeline is exhausted.',
    notes: 'Already has functional WhatsApp and tel links.',
  },
  {
    businessName: 'Umaid Mahal',
    officialWebsite: 'https://www.umaidmahal.com',
    niche: 'Hospitality',
    location: 'Bani Park, Jaipur',
    sourceUrl: 'https://www.umaidmahal.com',
    evidenceDate: '2026-12-04',
    verifiedProblem: 'Already built on Next.js (2.45s), has WhatsApp and forms.',
    decisionMaker: 'Umaid Group',
    publicContactRoute: 'info@umaidmahal.com',
    contactVerificationStatus: 'Verified on Official Site',
    serviceOffer: 'None needed',
    leadScore: 32,
    scoreBreakdown: { fit: 8, problem: 2, timing: 4, pay: 10, dm: 3, feasibility: 3, repeat: 2 },
    estimatedBudget: 'N/A',
    confidence: 'High',
    estimatedHours: '0',
    status: 'Rejected',
    nextAction: 'None - already modernized on Next.js.',
    notes: 'Rejected: no meaningful website problem.',
  },
  {
    businessName: 'Cayetana Luxury Homestays',
    officialWebsite: 'https://cayetanaluxuryhomestays.com',
    niche: 'Hospitality',
    location: 'Bani Park, Jaipur',
    sourceUrl: 'https://cayetanaluxuryhomestays.com',
    evidenceDate: '2026-12-04',
    verifiedProblem: 'Already built on Next.js (0.79s), has WhatsApp and forms.',
    decisionMaker: 'UNKNOWN',
    publicContactRoute: 'info@cayetanaluxuryhomestays.com',
    contactVerificationStatus: 'Verified on Official Site',
    serviceOffer: 'None needed',
    leadScore: 30,
    scoreBreakdown: { fit: 8, problem: 2, timing: 4, pay: 9, dm: 2, feasibility: 3, repeat: 2 },
    estimatedBudget: 'N/A',
    confidence: 'High',
    estimatedHours: '0',
    status: 'Rejected',
    nextAction: 'None - already modernized on Next.js.',
    notes: 'Rejected: fast Next.js site with WA and forms.',
  },
  {
    businessName: 'Narayana Coaching Center (Jaipur)',
    officialWebsite: 'https://www.narayanajaipur.com',
    niche: 'Coaching',
    location: 'Gopalpura Bypass, Jaipur',
    sourceUrl: 'https://www.narayanajaipur.com',
    evidenceDate: '2026-12-04',
    verifiedProblem: 'National enterprise coaching chain with centralized IT.',
    decisionMaker: 'National Corporate',
    publicContactRoute: 'jaipur@narayanagroup.com',
    contactVerificationStatus: 'Verified',
    serviceOffer: 'N/A',
    leadScore: 25,
    scoreBreakdown: { fit: 5, problem: 2, timing: 2, pay: 12, dm: 1, feasibility: 2, repeat: 1 },
    estimatedBudget: 'N/A',
    confidence: 'High',
    estimatedHours: '0',
    status: 'Rejected',
    nextAction: 'None - enterprise chain.',
    notes: 'Rejected: centralized corporate IT, poor fit for solo freelancer.',
  },
];

async function main() {
  for (const item of INITIAL_PROSPECTS) {
    const normalizedDomain = normalizeDomain(item.officialWebsite);
    const slug = makeBrandSlug(normalizedDomain);
    const trackedPortfolioUrl = `https://mohitlakhara.vercel.app/go/${slug}`;
    const personalizeLinks = (text?: string | null) =>
      text
        ? text
            .replace(/https:\/\/mohitlakhara\.vercel\.app\/projects/g, trackedPortfolioUrl)
            .replace(/https:\/\/mohitlakhara\.vercel\.app(?![/\w])/g, trackedPortfolioUrl)
        : null;

    const existing = await prisma.prospect.findUnique({ where: { normalizedDomain } });
    if (existing) {
      const existingLink = await prisma.prospectLink.findUnique({ where: { slug } });
      if (!existingLink) {
        await prisma.prospectLink.create({
          data: {
            prospectId: existing.id,
            slug,
            targetPath: '/',
            channel: 'outreach',
          },
        });
      }
      await prisma.prospect.update({
        where: { id: existing.id },
        data: {
          estimatedBudget: item.estimatedBudget,
          publicContactRoute: item.publicContactRoute,
          contactVerificationStatus: item.contactVerificationStatus,
          outreachEmailDraft: personalizeLinks(item.outreachEmailDraft) ?? existing.outreachEmailDraft,
          outreachFollowUpDraft: personalizeLinks(item.outreachFollowUpDraft) ?? existing.outreachFollowUpDraft,
        },
      });
      console.log(`Updated drafts & link (/go/${slug}) for: ${item.businessName}`);
      continue;
    }
    const created = await prisma.prospect.create({
      data: {
        businessName: item.businessName,
        officialWebsite: item.officialWebsite,
        normalizedDomain,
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
        outreachEmailDraft: personalizeLinks(item.outreachEmailDraft),
        outreachFollowUpDraft: personalizeLinks(item.outreachFollowUpDraft),
        nextAction: item.nextAction,
        notes: item.notes,
        links: {
          create: {
            slug,
            targetPath: '/',
            channel: 'outreach',
          },
        },
        activities: {
          create: {
            type: 'created',
            summary: `Initial research & mobile audit (${item.leadScore}/100, ${item.status})`,
            channel: 'internal',
          },
        },
      },
    });
    console.log(`Seeded #${created.id}: ${created.businessName} (${created.leadScore}/100)`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
