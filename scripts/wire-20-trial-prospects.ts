import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const LEADS = [
  { slug: 'coffee-break-jaipur', name: 'Coffee Break', niche: 'Hospitality / Cafe', city: 'Jaipur, Rajasthan', phone: '916376615428', website: 'https://coffee-break-jaipur-trial.vercel.app', status: 'NO_WEBSITE', score: 85, conf: 35 },
  { slug: 'atithiya-jaipur', name: 'Atithiya', niche: 'Hospitality / Restaurant', city: 'Jaipur, Rajasthan', phone: '918290405434', website: 'https://atithiya-jaipur-trial.vercel.app', status: 'NO_WEBSITE', score: 85, conf: 35 },
  { slug: '4th-street-cafe-delhi', name: '4th Street Cafe', niche: 'Hospitality / Cafe', city: 'Delhi, Delhi', phone: '919990243628', website: 'https://fourth-street-cafe-trial.vercel.app', status: 'SOCIAL_ONLY', score: 83, conf: 50 },
  { slug: 'ssongchee-cafe-delhi', name: 'Ssongchee - Korea Bings Cafe', niche: 'Hospitality / Cafe', city: 'New Delhi, Delhi', phone: '919958474381', website: 'https://ssongchee-cafe-trial.vercel.app', status: 'SOCIAL_ONLY', score: 83, conf: 50 },
  { slug: 'rasodu-kitchen-mumbai', name: 'Rasodu - The Ethnic Kitchen', niche: 'Hospitality / Restaurant', city: 'Mumbai, Maharashtra', phone: '919167916783', website: 'https://rasodu-kitchen-trial.vercel.app', status: 'SOCIAL_ONLY', score: 83, conf: 50 },
  { slug: 'kamakhya-dental-delhi', name: 'Kamakhya Dental And Implant Centre', niche: 'Healthcare / Dental', city: 'Delhi, Delhi', phone: '917217797563', website: 'https://kamakhya-dental-trial.vercel.app', status: 'NO_WEBSITE', score: 83, conf: 35 },
  { slug: 'dr-cafe-delhi', name: 'DR Cafe', niche: 'Hospitality / Cafe', city: 'Delhi, Delhi', phone: '918882800166', website: 'https://dr-cafe-delhi-trial.vercel.app', status: 'NO_WEBSITE', score: 83, conf: 35 },
  { slug: 'india-coffee-house-delhi', name: 'India Coffee House', niche: 'Hospitality / Cafe', city: 'Delhi, Delhi', phone: '919013828749', website: 'https://india-coffee-house-trial.vercel.app', status: 'NO_WEBSITE', score: 83, conf: 35 },
  { slug: 'dhawan-corner-delhi', name: 'Dhawan Corner', niche: 'Hospitality / Cafe', city: 'Delhi, Delhi', phone: '918800686870', website: 'https://dhawan-corner-trial.vercel.app', status: 'NO_WEBSITE', score: 83, conf: 35 },
  { slug: 'hyderabad-biryani-delhi', name: 'Hyderabad Spl Chicken Biryani Point', niche: 'Hospitality / Restaurant', city: 'Delhi, Delhi', phone: '919312800032', website: 'https://hyderabad-biryani-trial.vercel.app', status: 'NO_WEBSITE', score: 83, conf: 35 },
  { slug: 'gonzo-new-delhi', name: 'Gonzo', niche: 'Hospitality / Restaurant', city: 'New Delhi, Delhi', phone: '919811926307', website: 'https://gonzo-new-delhi-trial.vercel.app', status: 'NO_WEBSITE', score: 83, conf: 35 },
  { slug: 'al-dijaaj-delhi', name: 'Al-Dijaaj', niche: 'Hospitality / Restaurant', city: 'Delhi Cantonment, Delhi', phone: '919667878145', website: 'https://al-dijaaj-delhi-trial.vercel.app', status: 'NO_WEBSITE', score: 83, conf: 35 },
  { slug: 'brew-berry-cafe-delhi', name: 'Brew Berry Cafe', niche: 'Hospitality / Restaurant', city: 'Delhi, Delhi', phone: '918920870912', website: 'https://brew-berry-cafe-trial.vercel.app', status: 'NO_WEBSITE', score: 83, conf: 35 },
  { slug: 'hira-sweets-delhi', name: 'Hira Sweets', niche: 'Hospitality / Restaurant', city: 'New Delhi, Delhi', phone: '919773613336', website: 'https://hira-sweets-delhi-trial.vercel.app', status: 'NO_WEBSITE', score: 83, conf: 35 },
  { slug: 'tirumala-new-delhi', name: 'Tirumala', niche: 'Hospitality / Restaurant', city: 'New Delhi, Delhi', phone: '919354095653', website: 'https://tirumala-new-delhi-trial.vercel.app', status: 'NO_WEBSITE', score: 83, conf: 35 },
  { slug: 'rohini-jewellers-delhi', name: 'Rohini Jewellers', niche: 'Jewellery', city: 'Delhi, Delhi', phone: '918851987586', website: 'https://rohini-jewellers-trial.vercel.app', status: 'NO_WEBSITE', score: 83, conf: 35 },
  { slug: 'cash-for-gold-delhi', name: 'Cash for Gold', niche: 'Jewellery', city: 'Delhi, Delhi', phone: '919953477847', website: 'https://cash-for-gold-trial.vercel.app', status: 'NO_WEBSITE', score: 83, conf: 35 },
  { slug: 'sugandh-jems-delhi', name: 'Sugandh Jems And Jewelers', niche: 'Jewellery', city: 'Delhi Cantonment, Delhi', phone: '919717969879', website: 'https://sugandh-jems-trial.vercel.app', status: 'NO_WEBSITE', score: 83, conf: 35 },
  { slug: 'glow-dent-mumbai', name: 'Glow Dent', niche: 'Healthcare / Dental', city: 'Mumbai, Maharashtra', phone: '919820088784', website: 'https://glow-dent-mumbai-trial.vercel.app', status: 'NO_WEBSITE', score: 83, conf: 35 },
  { slug: 'belle-32-mumbai', name: 'Belle 32', niche: 'Healthcare / Dental', city: 'Mumbai, Maharashtra', phone: '919819188371', website: 'https://belle-32-mumbai-trial.vercel.app', status: 'NO_WEBSITE', score: 83, conf: 35 },
];

async function main() {
  const deployedPath = path.resolve('..', 'Client_Previews', 'deployed-20-urls.json');
  const deployedMap: Record<string, string> = fs.existsSync(deployedPath)
    ? JSON.parse(fs.readFileSync(deployedPath, 'utf8').replace(/^\uFEFF/, ''))
    : {};

  for (let i = 0; i < LEADS.length; i += 1) {
    const l = LEADS[i];
    const liveUrl = deployedMap[l.slug] || l.website;
    const trackedPreviewUrl = `https://mohitlakhara.vercel.app/preview/${l.slug}`;
    const normalizedDomain = `trial-${l.slug}.vercel.app`;

    const totalMinutes = 10 * 60 + i * 20;
    const hh = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
    const mm = String(totalMinutes % 60).padStart(2, '0');
    const slotDate = new Date(`2026-12-11T${hh}:${mm}:00+05:30`);

    const dmDraft = `Hi ${l.name} team, I'm Mohit, a web developer from Jaipur. I noticed ${l.name} (${l.city}) doesn't have a dedicated mobile booking/enquiry site linked on your listing, so I built a 28-day free trial site for you: ${trackedPreviewUrl}\n\nYou can test it live for 28 days at zero cost. If you ever want to customize it or connect your own domain, we only charge for the expansion. Open to a quick 5-min call today?`;

    const existing = await prisma.prospect.findFirst({
      where: {
        OR: [
          { normalizedDomain },
          { businessName: { equals: l.name, mode: 'insensitive' } },
          { publicContactRoute: { contains: l.phone } },
        ],
      },
    });

    let prospectId: string;
    if (existing) {
      const updated = await prisma.prospect.update({
        where: { id: existing.id },
        data: {
          status: 'Contact planned',
          websiteCategory: 'no_website_requires_verification',
          researchStatus: 'in_progress',
          leadScore: l.score,
          confidenceScore: l.conf,
          serviceOffer: '28-Day Free Trial Website + Paid Expansion',
          publicContactRoute: `+${l.phone}`,
          outreachDmDraft: dmDraft,
          draftReviewStatus: 'pending_review',
          nextFollowUpAt: slotDate,
          nextAction: `Call & WhatsApp 28-day trial pitch at ${hh}:${mm} IST (+${l.phone})`,
        },
      });
      prospectId = updated.id;
    } else {
      const created = await prisma.prospect.create({
        data: {
          businessName: l.name,
          officialWebsite: liveUrl,
          normalizedDomain,
          niche: l.niche,
          location: l.city,
          evidenceDate: '2026-12-10',
          verifiedProblem: `Source listing (${l.status}) has no dedicated mobile site; built 28-day free trial demo (${liveUrl}).`,
          publicContactRoute: `+${l.phone}`,
          contactVerificationStatus: 'Mobile Format Verified',
          serviceOffer: '28-Day Free Trial Website + Paid Expansion',
          leadScore: l.score,
          confidenceScore: l.conf,
          websiteCategory: 'no_website_requires_verification',
          researchStatus: 'in_progress',
          confidence: l.conf >= 50 ? 'Medium' : 'Low',
          estimatedBudget: 'INR 8,000 - 18,000 (on expansion)',
          status: 'Contact planned',
          outreachDmDraft: dmDraft,
          draftReviewStatus: 'pending_review',
          nextFollowUpAt: slotDate,
          nextAction: `Call & WhatsApp 28-day trial pitch at ${hh}:${mm} IST (+${l.phone})`,
        },
      });
      prospectId = created.id;
    }

    await prisma.prospectLink.upsert({
      where: { slug: l.slug },
      update: { targetPath: liveUrl, prospectId },
      create: { slug: l.slug, targetPath: liveUrl, prospectId, channel: 'outreach' },
    });

    console.log(`WIRED [${i + 1}/20]: ${l.name} | 2026-12-11 ${hh}:${mm} IST | /preview/${l.slug} -> ${liveUrl}`);
  }

  await prisma.$disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
