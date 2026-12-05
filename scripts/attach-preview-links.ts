import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { cleanBusinessNameForOutreach, makeBrandSlug } from '../lib/prospects/helpers';

const prisma = new PrismaClient();

async function main() {
  const targets = await prisma.prospect.findMany({
    where: {
      OR: [
        { status: { in: ['Discovered', 'Researching', 'Qualified', 'Ready for Approval'] } },
        { evidenceDate: '2026-12-05', status: { not: 'Rejected' } },
      ],
    },
    include: { links: { take: 1 } },
  });

  for (const p of targets) {
    let slug = p.links[0]?.slug;
    if (!slug) {
      slug = makeBrandSlug(p.normalizedDomain);
      await prisma.prospectLink.create({
        data: {
          prospectId: p.id,
          slug,
          targetPath: '/',
          channel: 'outreach',
        },
      });
    }

    const previewUrl = `https://mohitlakhara.vercel.app/preview/${slug}`;
    const cleanName = cleanBusinessNameForOutreach(p.businessName);

    let emailDraft = p.outreachEmailDraft || '';
    if (!emailDraft.includes(`/preview/${slug}`)) {
      if (emailDraft.includes('Next step:')) {
        emailDraft = emailDraft.replace(
          'Next step:',
          `Sample preview built for ${cleanName}: ${previewUrl}\n\nNext step:`
        );
      } else {
        emailDraft = `${emailDraft}\n\nSample preview for ${cleanName}: ${previewUrl}`.trim();
      }
    }

    let dmDraft = p.outreachDmDraft || '';
    if (!dmDraft.includes(`/preview/${slug}`)) {
      dmDraft = `Hi ${cleanName} team, I'm Mohit, a web developer here in Jaipur. I mocked up a quick responsive mobile preview for ${cleanName} here: ${previewUrl} — happy to walk you through it if you're open to it!`;
    }

    await prisma.prospect.update({
      where: { id: p.id },
      data: {
        outreachEmailDraft: emailDraft,
        outreachDmDraft: dmDraft,
      },
    });
    console.log(`Attached /preview/${slug} to non-contacted lead: ${cleanName}`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
