import 'dotenv/config';
import crypto from 'crypto';
import { prisma } from '../lib/db';
import { getEmailProviderStatus, sendEmail } from '../lib/email/provider';
import { renderColdOutreachHtml } from '../lib/email/coldTemplate';
import { verifyEmailDomain } from '../lib/email/verify';

interface AgencyCopy {
  greeting: string;
  angle: string;
}

const AGENCY_COPY: Record<string, AgencyCopy> = {
  'confetti.design': {
    greeting: 'Hi Rishabh,',
    angle:
      "I've been admiring Confetti Design Studio's UI/UX design systems and brand work. Design-led studios often need a reliable frontend engineer who respects spacing, typography, and micro-interactions when turning Figma files into live production code.",
  },
  'allsoll.com': {
    greeting: 'Hi Tanishka,',
    angle:
      "I came across AllSoll's branding and creative work here in Jaipur. When your team wraps up a strong brand identity, having a fast white-label Next.js developer ready to ship the live site in a few days keeps client momentum high.",
  },
  'adsgrip.com': {
    greeting: 'Hi Rajat,',
    angle:
      "I noticed AdsGrip's performance marketing and growth campaigns out of Jaipur. When clients send paid Meta or Google traffic to slow WordPress pages, ROAS drops fast. I build sub-second Next.js landing pages specifically tuned for ad conversions.",
  },
  'pixelomedia.com': {
    greeting: 'Hi PixelOMedia team,',
    angle:
      "I've been following PixelOMedia's branding and digital work in Jaipur. Whenever your team has overflow web builds or wants a silent white-label Next.js partner to ship custom client sites fast, I'd love to be on your shortlist.",
  },
  'technotus.com': {
    greeting: 'Hi Technotus Global team,',
    angle:
      "I came across Technotus Global's PPC and performance marketing work. Paid campaigns convert noticeably better when backed by fast, distraction-free Next.js landing pages with 1-tap WhatsApp and form tracking.",
  },
  'aadharshila.com': {
    greeting: 'Hi Aadharshila team,',
    angle:
      "I've seen Aadharshila Brand Solutions' identity work in Jaipur. Turning a thoughtful brand system into a crisp, fast-loading web experience without losing visual craft is something I genuinely enjoy doing.",
  },
  'brandzaha.com': {
    greeting: 'Hi BrandZaha team,',
    angle:
      "Loved seeing BrandZaha's creative and UI-focused projects in Jaipur. If your studio ever needs extra Next.js, React, or interactive frontend bandwidth for client sprints, I work seamlessly as a local white-label partner.",
  },
  'brandnbusiness.co.in': {
    greeting: 'Hi BrandnBusiness team,',
    angle:
      "I saw BrandnBusiness's digital marketing work here in Jaipur. Whenever your clients need campaign microsites, fast lead-capture pages, or custom web refreshes alongside your marketing retainers, I can help ship them in 4 to 7 days.",
  },
  'gdigitalindia.com': {
    greeting: 'Hi G Digital India team,',
    angle:
      "I've been following G Digital India's SEO and digital marketing work in Jaipur. Clean semantic HTML, proper H1/schema hierarchy, and fast Core Web Vitals on Next.js make SEO wins much easier to achieve.",
  },
  'techavinya.com': {
    greeting: 'Hi Techavinya team,',
    angle:
      "I saw Techavinya's UI/UX and web application work in Jaipur. When project timelines overlap, having a dependable local Next.js and TypeScript engineer for white-label overflow sprints can save a lot of delivery stress.",
  },
};

async function main() {
  const providerStatus = getEmailProviderStatus();
  if (!providerStatus.configured) {
    throw new Error('Email provider is not configured in .env');
  }
  console.log('Provider configured:', providerStatus.provider, 'from:', providerStatus.fromAddress);

  const agencies = await prisma.prospect.findMany({
    where: { niche: 'Agency Partner' },
    include: { links: { take: 1 } },
    orderBy: { leadScore: 'desc' },
  });

  const fromDomain = providerStatus.fromAddress?.match(/@([^\s>]+)/)?.[1]?.toLowerCase();
  const replyDomain = providerStatus.adminNotificationEmail?.match(/@([^\s>]+)/)?.[1]?.toLowerCase();
  const safeReplyTo =
    providerStatus.adminNotificationEmail && fromDomain && replyDomain === fromDomain
      ? providerStatus.adminNotificationEmail
      : undefined;

  let sentCount = 0;
  let failedCount = 0;

  for (const agency of agencies) {
    const to = agency.recipientEmail?.trim();
    if (!to) {
      console.log(`SKIP ${agency.businessName}: no recipientEmail`);
      continue;
    }

    const alreadySent = await prisma.prospectEmail.findFirst({
      where: { prospectId: agency.id, type: 'initial', status: 'sent' },
    });
    if (alreadySent) {
      console.log(`SKIP ${agency.businessName}: initial email already sent to ${to}`);
      continue;
    }

    const mxCheck = await verifyEmailDomain(to);
    if (!mxCheck.hasMx) {
      console.log(`MX FAIL ${agency.businessName} (${to}): ${mxCheck.reason}`);
      await prisma.prospectActivity.create({
        data: {
          prospectId: agency.id,
          type: 'email_failed',
          channel: 'email',
          summary: `Skipped ${to}: ${mxCheck.reason}`,
        },
      });
      failedCount++;
      continue;
    }

    const slug = agency.links[0]?.slug || 'projects';
    const trackedPortfolioUrl = `https://mohitlakhara.vercel.app/go/${slug}`;
    const copy = AGENCY_COPY[agency.normalizedDomain] || {
      greeting: `Hi ${agency.businessName} team,`,
      angle: `I've been following ${agency.businessName}'s work in Jaipur and wanted to introduce myself as a local Next.js and frontend engineering partner for overflow client builds.`,
    };

    const subject = `White-label Next.js & frontend dev partner in Jaipur (${agency.businessName})`;
    const body = [
      copy.greeting,
      '',
      `I'm Mohit Lakhara, a Full-Stack & Next.js developer based here in Jaipur. ${copy.angle}`,
      '',
      'Here is a quick look at my work and 4 distinct niche builds I shipped recently:',
      `- Portfolio & Case Studies: ${trackedPortfolioUrl}`,
      '- Chayug Tea Bistro (Botanical UI + Interactive Flight Builder): https://chayug-tea-bistro-demo.vercel.app',
      '- Holy Guacamole! (Multi-Branch Cantina + Custom Box Builder): https://holy-guacamole-demo.vercel.app',
      '- Aunties Cafe (Warm Editorial Menu + Direct WhatsApp Order): https://aunties-cafe-demo.vercel.app',
      '- Shree Om Motors (Dark Workshop + Live Estimate Calculator): https://shree-om-motors-demo.vercel.app',
      '',
      'How we can work together:',
      '- Figma-to-Next.js / React sites and fast ad landing pages in 4 to 7 days',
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
      replyTo: safeReplyTo,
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
      const followUpBody = `${copy.greeting}\n\nJust floating this back up in case your team has any upcoming Figma-to-Next.js builds or ad landing pages where extra dev bandwidth would help. Feel free to ping me anytime on +91 7850056228.\n\nBest,\nMohit Lakhara`;

      await prisma.prospectEmail.create({
        data: {
          prospectId: agency.id,
          type: 'followup',
          toEmail: to,
          subject: `Re: ${subject}`,
          bodyText: followUpBody,
          status: 'scheduled',
          scheduledFor: followUpDate,
          trackingToken: crypto.randomBytes(16).toString('hex'),
        },
      });

      await prisma.prospect.update({
        where: { id: agency.id },
        data: {
          status: 'Contacted',
          lastContactedAt: now,
          outreachEmailDraft: `Subject: ${subject}\n\n${body}`,
        },
      });

      await prisma.prospectActivity.createMany({
        data: [
          {
            prospectId: agency.id,
            type: 'email_sent',
            channel: 'email',
            summary: `Sent humanized agency partner email to ${to} (${result.provider})`,
          },
          {
            prospectId: agency.id,
            type: 'followup_scheduled',
            channel: 'email',
            summary: `Scheduled Day-4 follow-up for ${followUpDate.toISOString().slice(0, 10)}`,
          },
        ],
      });

      sentCount++;
      console.log(`SENT -> ${agency.businessName} <${to}> (${result.messageId})`);
    } else {
      await prisma.prospectActivity.create({
        data: {
          prospectId: agency.id,
          type: 'email_failed',
          channel: 'email',
          summary: `Failed to send email to ${to}: ${result.error || 'Unknown error'}`,
        },
      });
      failedCount++;
      console.log(`FAILED -> ${agency.businessName} <${to}>: ${result.error}`);
    }
  }

  console.log(`\nDONE: sent=${sentCount}, failed=${failedCount}`);
  await prisma.$disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
