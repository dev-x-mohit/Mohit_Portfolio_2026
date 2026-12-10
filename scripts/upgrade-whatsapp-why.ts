import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const BANNED_BUZZWORDS = [
  'delve',
  'elevate',
  'leverage',
  'synergy',
  'tapestry',
  'robust',
  'seamless',
  'cutting-edge',
  'tailored solutions',
  'digital presence',
  'unlock',
  'streamline',
  'comprehensive',
  'testament',
  'landscape',
  'game-changer',
  'i hope this finds you well',
];

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function validateHumanized(name: string, text: string) {
  const wc = wordCount(text);
  if (wc >= 80) {
    throw new Error(`Message for "${name}" is ${wc} words (must be < 80).`);
  }
  if (text.includes('—') || text.includes('--')) {
    throw new Error(`Message for "${name}" contains em-dash.`);
  }
  const lower = text.toLowerCase();
  for (const buzz of BANNED_BUZZWORDS) {
    if (lower.includes(buzz)) {
      throw new Error(`Message for "${name}" contains banned buzzword "${buzz}".`);
    }
  }
}

function csvEscape(val: string): string {
  const s = val.replace(/\r?\n/g, ' ');
  return `"${s.replace(/"/g, '""')}"`;
}

function buildWhyMessage(
  name: string,
  niche: string,
  area: string,
  url: string,
  idx: number
): string {
  const cleanArea = area.replace(/,\s*Jaipur$/i, '');
  const lowerNiche = niche.toLowerCase();

  if (lowerNiche.includes('bakery') || lowerNiche.includes('patisserie') || lowerNiche.includes('cafe') || lowerNiche.includes('coffee')) {
    const variants = [
      `Hi, I'm Mohit from Jaipur. I've actually visited ${name} in ${cleanArea} and love the vibe, which is why I'm reaching out. Repeat customers still end up on Zomato/Swiggy. I build fast mobile sites in 4 days with direct WhatsApp ordering and a free live preview first (${url}). Want to see one?`,
      `Hey ${name} team, Mohit here from Jaipur. I've been to your ${cleanArea} spot before, so I know how good the place is. You shouldn't lose 20-30% to dining apps on direct orders. I ship 1-second mobile menus with WhatsApp booking in 4 days, free preview first (${url}). Interested?`,
    ];
    return variants[idx % variants.length];
  }

  if (lowerNiche.includes('cater')) {
    return `Namaste, I'm Mohit from Jaipur. Checked ${name} in ${cleanArea}. Families shortlisting caterers convert faster on a clean mobile menu than directory listings. I build fast sites in 4 days with direct WhatsApp tasting booking, and show a free preview first (${url}). Interested?`;
  }

  if (lowerNiche.includes('dental') || lowerNiche.includes('skin') || lowerNiche.includes('dermatology') || lowerNiche.includes('physio') || lowerNiche.includes('diagnostic') || lowerNiche.includes('eye')) {
    const variants = [
      `Hello Doctor, I'm Mohit from Jaipur. Checked ${name} in ${cleanArea}. Patients searching on Maps book way faster when they don't have to hunt through Practo or Justdial. I build fast clinic booking pages in 4 days and create a free live preview first (${url}). Worth a quick look?`,
      `Hi ${name} team, Mohit here in Jaipur. Noticed ${cleanArea} patients mostly find you via directories instead of a direct 1-tap WhatsApp booking site. I'm a solo Jaipur engineer, so you work directly with me and see a free demo before committing (${url}). Open to a 5-min chat?`,
    ];
    return variants[idx % variants.length];
  }

  if (lowerNiche.includes('interior') || lowerNiche.includes('kitchen') || lowerNiche.includes('real estate') || lowerNiche.includes('vastu') || lowerNiche.includes('jewel')) {
    const variants = [
      `Hi, I'm Mohit, a full-stack engineer in Jaipur. Looked at ${name} in ${cleanArea}. High-ticket buyers judge quality by mobile speed and clean galleries, not slow agency templates. I ship custom sites in 5 days and build a free 1-page preview first so you see the quality upfront (${url}). Interested?`,
      `Namaste, Mohit here from Jaipur. Checked ${name} in ${cleanArea}. Instead of slow WordPress sites or directory listings, I build fast mobile showcases with direct WhatsApp quote booking in under a week, with a free live mockup first (${url}). Can I send one over?`,
    ];
    return variants[idx % variants.length];
  }

  // Salons, Gyms, Yoga, Dance, Detailing, Opticals, Florist, Tattoo, Coaching
  const variants = [
    `Hi ${name} team, I'm Mohit from Jaipur. Checked your ${cleanArea} listing. Instead of losing leads on Justdial or slow sites, I build fast mobile pages with 1-tap WhatsApp booking in 4 days. I also make a free live preview first so there's zero risk (${url}). Want to see one?`,
    `Hey, I'm Mohit, a Jaipur developer. Looked up ${name} in ${cleanArea}. Locals book way faster when your services and WhatsApp slot button load in 1 second on phones. You work directly with me, no agency delays, and I show a free demo before you pay (${url}). Open to a quick chat?`,
  ];
  return variants[idx % variants.length];
}

async function main() {
  const prospects = await prisma.prospect.findMany({
    where: {
      notes: 'Batch 50+ Jaipur local WhatsApp outreach (2026-12-07).',
    },
    include: {
      links: { select: { slug: true }, take: 1 },
    },
    orderBy: { id: 'asc' },
  });

  const csvRows: string[] = [
    'Index,Business Name,Niche,Area,Phone,Word Count,Status,Tracked Link,WhatsApp Message,Click-to-Chat URL',
  ];

  let updated = 0;
  for (let i = 0; i < prospects.length; i++) {
    const p = prospects[i];
    const slug = p.links[0]?.slug || '';
    const trackUrl = slug ? `https://mohitlakhara.vercel.app/go/${slug}` : 'https://mohitlakhara.vercel.app';
    const msg = buildWhyMessage(p.businessName, p.niche, p.location, trackUrl, i);

    validateHumanized(p.businessName, msg);

    await prisma.prospect.update({
      where: { id: p.id },
      data: { outreachDmDraft: msg },
    });
    updated++;

    const digits = p.publicContactRoute.replace(/\D/g, '');
    const waUrl = `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
    const wc = wordCount(msg);

    csvRows.push(
      [
        i + 1,
        csvEscape(p.businessName),
        csvEscape(p.niche.replace(/\s*\(Jaipur\)$/i, '')),
        csvEscape(p.location.replace(/,\s*Jaipur$/i, '')),
        `+${digits}`,
        wc,
        p.status,
        trackUrl,
        csvEscape(msg),
        csvEscape(waUrl),
      ].join(',')
    );
  }

  const outPath = path.join(process.cwd(), 'crm', 'whatsapp-outreach-50plus.csv');
  fs.writeFileSync(outPath, csvRows.join('\n'), 'utf8');

  console.log(`Updated ${updated} prospects with 'why build with me' WhatsApp drafts and regenerated ${outPath}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
