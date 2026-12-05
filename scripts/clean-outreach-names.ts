import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { cleanBusinessNameForOutreach } from '../lib/prospects/helpers';

const prisma = new PrismaClient();

async function main() {
  const rows = await prisma.prospect.findMany();
  let fixed = 0;
  for (const r of rows) {
    const cleanName = cleanBusinessNameForOutreach(r.businessName);
    const cleanEmail = r.outreachEmailDraft ? cleanBusinessNameForOutreach(r.outreachEmailDraft) : null;
    const cleanDm = r.outreachDmDraft ? cleanBusinessNameForOutreach(r.outreachDmDraft) : null;
    const cleanFu = r.outreachFollowUpDraft ? cleanBusinessNameForOutreach(r.outreachFollowUpDraft) : null;

    if (
      cleanName !== r.businessName ||
      cleanEmail !== r.outreachEmailDraft ||
      cleanDm !== r.outreachDmDraft ||
      cleanFu !== r.outreachFollowUpDraft
    ) {
      await prisma.prospect.update({
        where: { id: r.id },
        data: {
          businessName: cleanName,
          outreachEmailDraft: cleanEmail,
          outreachDmDraft: cleanDm,
          outreachFollowUpDraft: cleanFu,
        },
      });
      fixed++;
      console.log(`Cleaned CRM/outreach text for: ${cleanName}`);
    }
  }
  console.log(`Total cleaned: ${fixed}`);
}

main().finally(() => prisma.$disconnect());
