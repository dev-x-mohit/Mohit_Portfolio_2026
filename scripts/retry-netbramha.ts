import 'dotenv/config';
import crypto from 'crypto';
import { prisma } from '../lib/db';
import { sendEmail } from '../lib/email/provider';
import { renderColdOutreachHtml } from '../lib/email/coldTemplate';

async function main() {
  const agency = await prisma.prospect.findUnique({
    where: { normalizedDomain: 'netbramha.com' },
    include: { links: { take: 1 } },
  });
  if (!agency) throw new Error('NetBramha Studios not found');

  // Mark hello@netbramha.com initial as failed and cancel its scheduled followup
  await prisma.prospectEmail.updateMany({
    where: { prospectId: agency.id, toEmail: 'hello@netbramha.com', status: 'sent' },
    data: { status: 'failed', errorMessage: '550 Address not found (bounce)' },
  });
  await prisma.prospectEmail.updateMany({
    where: { prospectId: agency.id, toEmail: 'hello@netbramha.com', status: 'scheduled' },
    data: { status: 'cancelled', errorMessage: 'Cancelled due to hello@ bounce' },
  });
  await prisma.prospectActivity.create({
    data: {
      prospectId: agency.id,
      type: 'email_bounced',
      channel: 'email',
      summary: 'hello@netbramha.com bounced (Address not found). Switching to business@netbramha.com.',
    },
  });

  const to = 'business@netbramha.com';
  const slug = agency.links[0]?.slug || 'netbramha';
  const trackedPortfolioUrl = `https://mohitlakhara.vercel.app/go/${slug}`;
  const subject = `White-label Next.js & frontend dev partner (${agency.businessName})`;
  const body = [
    `Hi ${agency.businessName} team,`,
    '',
    `I'm Mohit Lakhara, a Full-Stack & Next.js developer based in Jaipur. I've been admiring NetBramha Studios' UX strategy and enterprise design systems. If your team ever needs extra React, Next.js, or accessible component engineering support for client projects, I'd love to connect.`,
    '',
    'Here is a quick look at my work and 4 live builds I shipped recently:',
    `- Portfolio & Case Studies: ${trackedPortfolioUrl}`,
    '- OptiKit (TypeScript Utility Engine + MCP Server, 100/100 Socket Security): https://opti-kit-showcase.vercel.app',
    '- Soloflow (AI Client Portal & Billing SaaS — Next.js 15, Prisma, OpenAI): https://soloflow-invoice.vercel.app',
    '- Nexus (Real-Time Collaborative Canvas + Gemini AI): https://nexus-visuals.vercel.app',
    '- Splitwiser (Cross-Platform Expense Splitter — React 19 + Android): https://splitwiser-expense.vercel.app',
    '',
    'How we can work together:',
    '- Figma-to-Next.js / React sites and fast landing pages in 4 to 7 days',
    '- 100% white-label delivery under your agency brand (or as your tech partner)',
    '- Clear per-project pricing (INR 15,000 - 40,000 depending on scope)',
    '',
    'Even if your current sprint is full, feel free to keep my details handy for upcoming client work. Happy to jump on a quick 10-minute chat or WhatsApp whenever you need extra hands.',
    '',
    'Warm regards,',
    'Mohit Lakhara',
    'Full-Stack & Next.js Engineer | Jaipur',
    'WhatsApp / Call: +91 7850056228',
    `Portfolio: ${trackedPortfolioUrl}`,
  ].join('\n');

  const trackingToken = crypto.randomBytes(16).toString('hex');
  const pixelUrl = `https://mohitlakhara.vercel.app/api/track/open/${trackingToken}`;

  const result = await sendEmail({
    to,
    subject,
    text: body,
    html: renderColdOutreachHtml({ bodyText: body, trackingPixelUrl: pixelUrl }),
  });

  const now = new Date();
  await prisma.prospectEmail.create({
    data: {
      prospectId: agency.id,
      type: 'initial',
      toEmail: to,
      subject,
      bodyText: body,
      status: result.ok ? 'sent' : 'failed',
      provider: result.provider,
      messageId: result.messageId ?? null,
      errorMessage: result.error ?? null,
      trackingToken,
      sentAt: result.ok ? now : null,
    },
  });

  if (result.ok) {
    const followUpDate = new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000);
    await prisma.prospectEmail.create({
      data: {
        prospectId: agency.id,
        type: 'followup',
        toEmail: to,
        subject: `Re: ${subject}`,
        bodyText: `Hi ${agency.businessName} team,\n\nJust floating this back up in case your team has any upcoming Figma-to-Next.js builds or landing pages where extra dev bandwidth would help. Feel free to ping me anytime on +91 7850056228.\n\nBest,\nMohit Lakhara`,
        status: 'scheduled',
        scheduledFor: followUpDate,
        trackingToken: crypto.randomBytes(16).toString('hex'),
      },
    });
    await prisma.prospect.update({
      where: { id: agency.id },
      data: {
        recipientEmail: to,
        publicContactRoute: to,
        lastContactedAt: now,
        nextFollowUpAt: followUpDate,
      },
    });
    await prisma.prospectActivity.create({
      data: {
        prospectId: agency.id,
        type: 'email_sent',
        channel: 'email',
        summary: `Re-sent agency partner email to ${to} (${result.provider})`,
      },
    });
    console.log('SENT ->', to, result.messageId);
  } else {
    console.log('FAILED ->', to, result.error);
  }

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
