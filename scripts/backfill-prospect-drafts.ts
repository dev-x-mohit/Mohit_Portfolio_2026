import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import {
  generateDefaultColdDm,
  generateDefaultColdEmail,
  generateDefaultFollowUp,
  makeBrandSlug,
} from '../lib/prospects/helpers';

const prisma = new PrismaClient();

async function main() {
  const prospects = await prisma.prospect.findMany({
    where: { status: { not: 'Rejected' } },
    include: { links: { take: 1 } },
  });

  let updatedCount = 0;
  for (const p of prospects) {
    const slug = p.links[0]?.slug || makeBrandSlug(p.normalizedDomain);
    const needsEmail = !p.outreachEmailDraft;
    const needsDm = !p.outreachDmDraft;
    const needsFu = !p.outreachFollowUpDraft;

    if (!needsEmail && !needsDm && !needsFu) continue;

    await prisma.prospect.update({
      where: { id: p.id },
      data: {
        ...(needsEmail
          ? {
              outreachEmailDraft: generateDefaultColdEmail({
                businessName: p.businessName,
                officialWebsite: p.officialWebsite,
                verifiedProblem: p.verifiedProblem,
                estimatedBudget: p.estimatedBudget,
                trackedSlug: slug,
              }),
            }
          : {}),
        ...(needsDm
          ? {
              outreachDmDraft: generateDefaultColdDm({
                businessName: p.businessName,
                verifiedProblem: p.verifiedProblem,
                trackedSlug: slug,
              }),
            }
          : {}),
        ...(needsFu
          ? {
              outreachFollowUpDraft: generateDefaultFollowUp({
                businessName: p.businessName,
                verifiedProblem: p.verifiedProblem,
              }),
            }
          : {}),
      },
    });
    updatedCount++;
    console.log(`Backfilled Cold DM/drafts for: ${p.businessName}`);
  }

  console.log(`Total prospects backfilled: ${updatedCount}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
