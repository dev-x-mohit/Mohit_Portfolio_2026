import 'dotenv/config';
import fs from 'node:fs';
import { PrismaClient } from '@prisma/client';
import { validateAndNormalizePhone } from '../lib/acquisition/phone';
import { qualifyLead } from '../lib/acquisition/qualify';
import { scoreQualifiedLead } from '../lib/acquisition/score';
import { generatePersonalizedOutreach } from '../lib/acquisition/outreach';
import { makeBrandSlug } from '../lib/prospects/helpers';

const prisma = new PrismaClient();
const sentLog = fs.existsSync('crm/whatsapp-sent-log.json')
  ? JSON.parse(fs.readFileSync('crm/whatsapp-sent-log.json', 'utf8'))
  : { sent: {}, invalid: {} };
const sentPhones = new Set([
  ...Object.keys(sentLog.sent || {}),
  ...Object.keys(sentLog.invalid || {}),
]);

function parseArgs(argv: string[]) {
  const dryRun = argv.includes('--dry-run');
  const limitIdx = argv.indexOf('--limit');
  const limit = limitIdx !== -1 && argv[limitIdx + 1] ? Number(argv[limitIdx + 1]) : 8;
  const dateIdx = argv.indexOf('--date');
  const targetDate = dateIdx !== -1 && argv[dateIdx + 1] ? argv[dateIdx + 1] : '2026-12-10';
  return { dryRun, limit, targetDate };
}

async function main() {
  const { dryRun, limit, targetDate } = parseArgs(process.argv.slice(2));

  const prospects = await prisma.prospect.findMany({
    where: {
      status: {
        notIn: ['Won', 'Lost', 'Rejected', 'Do Not Contact', 'Do not contact', 'Contacted', 'Replied'],
      },
      communicationPermission: { notIn: ['opted_out', 'channel_restricted'] },
    },
    include: { links: true },
    orderBy: [{ leadScore: 'desc' }, { createdAt: 'desc' }],
    take: 100,
  });

  const candidates: Array<{
    prospect: (typeof prospects)[number];
    phoneDisplay: string | null;
    qualification: ReturnType<typeof qualifyLead>;
    score: ReturnType<typeof scoreQualifiedLead>;
  }> = [];

  for (const p of prospects) {
    const phone = validateAndNormalizePhone(p.publicContactRoute);
    if (phone.normalizedE164Digits && sentPhones.has(phone.normalizedE164Digits)) continue;

    const q = qualifyLead({
      businessName: p.businessName,
      categoryRaw: p.niche,
      city: p.location,
      websiteUrl: p.officialWebsite,
      phoneRaw: p.publicContactRoute,
      email: p.recipientEmail,
      contactSource: p.leadSource,
      decisionMaker: p.decisionMaker,
      verifiedOpportunity: p.verifiedProblem || undefined,
    });

    if (q.isUnsuitableEntity || q.websiteCategory === 'duplicate_invalid_unsuitable') continue;
    if (q.websiteCategory === 'website_adequate_deprioritize') continue;
    if (!phone.valid && !p.recipientEmail) continue;

    const s = scoreQualifiedLead(q);
    candidates.push({
      prospect: p,
      phoneDisplay: phone.display,
      qualification: q,
      score: s,
    });
  }

  candidates.sort(
    (a, b) =>
      b.score.commercialScore - a.score.commercialScore ||
      b.score.confidenceScore - a.score.confidenceScore
  );

  const selected = candidates.slice(0, limit);
  console.log(
    `Found ${candidates.length} qualified unsent prospects in Prisma. Selected top ${selected.length} for ${targetDate}${dryRun ? ' [DRY RUN]' : ''}:`
  );

  // Schedule slots starting 10:00 AM IST (+05:30), 30 minutes apart
  for (let i = 0; i < selected.length; i += 1) {
    const { prospect, phoneDisplay, qualification, score } = selected[i];
    const totalMinutes = 10 * 60 + i * 30;
    const hh = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
    const mm = String(totalMinutes % 60).padStart(2, '0');
    const slotIso = `${targetDate}T${hh}:${mm}:00+05:30`;
    const slotDate = new Date(slotIso);

    const slug = prospect.links[0]?.slug || makeBrandSlug(prospect.normalizedDomain);
    const previewUrl = `https://mohitlakhara.vercel.app/preview/${slug}`;
    const drafts = generatePersonalizedOutreach({
      businessName: prospect.businessName,
      niche: prospect.niche,
      city: prospect.location,
      websiteCategory: qualification.websiteCategory,
      verifiedOpportunity: qualification.verifiedOpportunity,
      websiteVerified: qualification.researchStatus === 'verified',
      previewUrl,
      communicationPermission: prospect.communicationPermission,
      stage: prospect.status,
      estimatedBudget: prospect.estimatedBudget,
    });

    const nextAction = qualification.requiresVerification
      ? `Verify website & review draft for ${targetDate} ${hh}:${mm} IST (${phoneDisplay || prospect.recipientEmail})`
      : `Review & send approved draft at ${hh}:${mm} IST (${phoneDisplay || prospect.recipientEmail})`;

    console.log(
      `  ${i + 1}. [${score.commercialScore}/100 comm | ${score.confidenceScore}/100 conf] ${prospect.businessName} (${prospect.niche}, ${prospect.location}) -> ${slotIso} | ${phoneDisplay || prospect.recipientEmail}`
    );

    if (!dryRun) {
      await prisma.prospect.update({
        where: { id: prospect.id },
        data: {
          websiteCategory: qualification.websiteCategory,
          researchStatus: qualification.researchStatus,
          leadScore: score.commercialScore,
          confidenceScore: score.confidenceScore,
          confidence: qualification.confidence,
          status: 'Contact planned',
          nextFollowUpAt: slotDate,
          nextAction,
          ...(drafts && !drafts.blocked
            ? {
                outreachDmDraft: drafts.primaryMessage,
                outreachShortDraft: drafts.shortAlternative,
                outreachEmailDraft: drafts.emailDraft,
                outreachObjectionReplyDraft: drafts.objectionReply,
                draftReviewStatus: 'pending_review',
              }
            : {}),
          activities: {
            create: {
              type: 'calendar_scheduled',
              channel: 'internal',
              summary: `Scheduled for ${targetDate} ${hh}:${mm} IST (Commercial ${score.commercialScore}/100, Confidence ${score.confidenceScore}/100). Draft pending human review.`,
            },
          },
        },
      });
    }
  }

  await prisma.$disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
