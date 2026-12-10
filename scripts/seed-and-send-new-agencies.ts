import 'dotenv/config';
import crypto from 'crypto';
import { prisma } from '../lib/db';
import { getEmailProviderStatus, sendEmail } from '../lib/email/provider';
import { renderColdOutreachHtml } from '../lib/email/coldTemplate';
import { verifyEmailDomain } from '../lib/email/verify';

interface NewAgency {
  businessName: string;
  officialWebsite: string;
  normalizedDomain: string;
  location: string;
  recipientEmail: string;
  slug: string;
  leadScore: number;
  verifiedProblem: string;
  angle: string;
}

const NEW_AGENCIES: NewAgency[] = [
  {
    businessName: 'Brandsthan',
    officialWebsite: 'https://www.brandsthan.in',
    normalizedDomain: 'brandsthan.in',
    location: 'Jaipur',
    recipientEmail: 'design@brandsthan.in',
    slug: 'brandsthan',
    leadScore: 86,
    verifiedProblem: 'Award-winning Jaipur branding & packaging studio; strong partner for turning brand identities into fast Next.js sites.',
    angle: "I've been admiring Brandsthan's branding and packaging work here in Jaipur. Turning a thoughtful brand identity into a crisp, fast-loading web experience without losing visual craft is something I genuinely enjoy doing.",
  },
  {
    businessName: 'Apnaaapan',
    officialWebsite: 'https://www.apnaaapan.com',
    normalizedDomain: 'apnaaapan.com',
    location: 'Jaipur',
    recipientEmail: 'grow@apnaaapan.com',
    slug: 'apnaaapan',
    leadScore: 85,
    verifiedProblem: 'Jaipur branding & identity agency; natural fit for white-label Next.js builds after brand style guides wrap.',
    angle: "I came across Apnaaapan's brand positioning and identity work in Jaipur. When your team wraps up a style guide, having a reliable local Next.js partner ready to ship the live site in 4–7 days keeps client momentum high.",
  },
  {
    businessName: 'Branding Point',
    officialWebsite: 'https://www.brandingpoint.in',
    normalizedDomain: 'brandingpoint.in',
    location: 'Jaipur',
    recipientEmail: 'info@brandingpoint.in',
    slug: 'brandingpoint',
    leadScore: 82,
    verifiedProblem: 'Jaipur digital product & branding agency; overflow React/Next.js frontend & SaaS build partner.',
    angle: "I noticed Branding Point's digital and branding work out of Jaipur. Whenever your team has overflow React, Next.js, or custom web app sprints, I'd love to be on your shortlist as a local white-label partner.",
  },
  {
    businessName: 'Digital Jaipur',
    officialWebsite: 'https://www.digitaljaipur.com',
    normalizedDomain: 'digitaljaipur.com',
    location: 'Jaipur',
    recipientEmail: 'contact@digitaljaipur.com',
    slug: 'digitaljaipur',
    leadScore: 80,
    verifiedProblem: 'Jaipur performance marketing & SEO agency; sub-second Next.js landing pages improve ROAS & Core Web Vitals.',
    angle: "I've been following Digital Jaipur's SEO and performance marketing work. Paid and organic campaigns convert noticeably better when backed by sub-second Next.js landing pages with clean schema and WhatsApp/form tracking.",
  },
  {
    businessName: 'Alpha Branding Studio',
    officialWebsite: 'https://www.alphabrandingstudio.com',
    normalizedDomain: 'alphabrandingstudio.com',
    location: 'Udaipur',
    recipientEmail: 'hello@alphabrandingstudio.com',
    slug: 'alphabranding',
    leadScore: 79,
    verifiedProblem: 'Udaipur branding & ad studio; Rajasthan partner for fast conversion landing pages & brand sites.',
    angle: "I came across Alpha Branding Studio's work in Udaipur. Whenever your clients need fast campaign microsites or custom Next.js sites alongside their brand and ad retainers, I can help ship them in 4 to 7 days.",
  },
  {
    businessName: 'Brucira',
    officialWebsite: 'https://www.brucira.com',
    normalizedDomain: 'brucira.com',
    location: 'Mumbai',
    recipientEmail: 'hello@brucira.com',
    slug: 'brucira',
    leadScore: 88,
    verifiedProblem: 'Mumbai product design & SaaS/Fintech UI/UX studio; high-craft React/Next.js & TypeScript implementation partner.',
    angle: "I've been following Brucira's UI/UX and motion work for SaaS and fintech teams. Design-led studios often need a frontend engineer who respects spacing, typography, and 60fps micro-interactions when turning Figma systems into production Next.js.",
  },
  {
    businessName: 'Onething Design',
    officialWebsite: 'https://www.onething.design',
    normalizedDomain: 'onething.design',
    location: 'Gurugram / Bengaluru',
    recipientEmail: 'sayhello@onething.design',
    slug: 'onething',
    leadScore: 87,
    verifiedProblem: 'Leading UI/UX & design systems studio; overflow Next.js/React/Tailwind engineering partner.',
    angle: "Loved seeing Onething Design's product UX and design system work. If your engineering or delivery sprints ever need extra React 19, Next.js, and TypeScript bandwidth for client handoffs, I work seamlessly as a white-label partner.",
  },
  {
    businessName: 'ProCreator',
    officialWebsite: 'https://procreator.design',
    normalizedDomain: 'procreator.design',
    location: 'Mumbai',
    recipientEmail: 'hello@procreator.in',
    slug: 'procreator',
    leadScore: 86,
    verifiedProblem: 'SaaS, fintech & Web3 product design studio; ideal fit for Next.js + AI SaaS frontend builds.',
    angle: "I saw ProCreator's product design work for SaaS and fintech startups. When design sprints finish, having an engineer who can turn Figma components into clean, type-safe Next.js and Tailwind code keeps launches on schedule.",
  },
  {
    businessName: 'NetBramha Studios',
    officialWebsite: 'https://netbramha.com',
    normalizedDomain: 'netbramha.com',
    location: 'Bengaluru',
    recipientEmail: 'hello@netbramha.com',
    slug: 'netbramha',
    leadScore: 86,
    verifiedProblem: 'Research-led UX & enterprise design systems studio; React/Next.js component library & web build partner.',
    angle: "I've been admiring NetBramha Studios' UX strategy and enterprise design systems. If your team ever needs extra React, Next.js, or accessible component engineering support for client projects, I'd love to connect.",
  },
  {
    businessName: 'Studio Huncho',
    officialWebsite: 'https://studiohuncho.com',
    normalizedDomain: 'studiohuncho.com',
    location: 'Bengaluru',
    recipientEmail: 'hello@studiohuncho.com',
    slug: 'studiohuncho',
    leadScore: 84,
    verifiedProblem: 'Boutique Bengaluru startup studio; fast MVP Next.js + AI engineering partner.',
    angle: "I came across Studio Huncho's sharp brand and UI/UX work for early-stage startups. When founders need their new brand and Figma screens shipped as a fast Next.js MVP, I can plug in as a reliable engineering partner.",
  },
  {
    businessName: 'NH1 Design',
    officialWebsite: 'https://nh1design.com',
    normalizedDomain: 'nh1design.com',
    location: 'Gurugram / Delhi NCR',
    recipientEmail: 'info@nh1design.com',
    slug: 'nh1design',
    leadScore: 85,
    verifiedProblem: 'Award-winning brand consulting & identity studio; white-label web implementation partner.',
    angle: "I've been following NH1 Design's brand identity and consulting work. Turning distinctive visual identities into fast, responsive Next.js websites without compromising design detail is where I can add value for your team.",
  },
  {
    businessName: 'DesignerPeople',
    officialWebsite: 'https://www.designerpeople.com',
    normalizedDomain: 'designerpeople.com',
    location: 'Delhi NCR',
    recipientEmail: 'hi@designerpeople.com',
    slug: 'designerpeople',
    leadScore: 81,
    verifiedProblem: 'Brand strategy & packaging studio in Delhi NCR; web & D2C storefront engineering partner.',
    angle: "I saw DesignerPeople's brand and packaging work across Delhi NCR. Whenever your D2C or corporate clients need a custom, fast-loading Next.js site to match their new brand identity, I can help ship it cleanly.",
  },
  {
    businessName: 'OH! Design Studio',
    officialWebsite: 'https://ohdesignstudio.com',
    normalizedDomain: 'ohdesignstudio.com',
    location: 'Mumbai',
    recipientEmail: 'letstalk@ohdesignstudio.com',
    slug: 'ohdesign',
    leadScore: 84,
    verifiedProblem: 'Mumbai branding, UI/UX & digital marketing studio; overflow Figma-to-Next.js partner.',
    angle: "I came across OH! Design Studio's branding and UI/UX work in Mumbai. If your team ever needs extra Next.js, React, or interactive frontend capacity during busy client sprints, I work cleanly under white-label NDAs.",
  },
  {
    businessName: 'VGC (Vyas Giannetti Creative)',
    officialWebsite: 'https://www.vgc.in',
    normalizedDomain: 'vgc.in',
    location: 'Mumbai',
    recipientEmail: 'creative@vgc.in',
    slug: 'vgc',
    leadScore: 82,
    verifiedProblem: 'Enterprise brand strategy & identity studio; bespoke digital experience & Next.js build partner.',
    angle: "I've been admiring VGC's design-led brand systems. Whenever a brand rollout includes a bespoke interactive website or campaign microsite in Next.js/React, I'd be glad to support your team as a reliable dev partner.",
  },
  {
    businessName: 'TTDigitals',
    officialWebsite: 'https://ttdigitals.com',
    normalizedDomain: 'ttdigitals.com',
    location: 'Pune',
    recipientEmail: 'info@ttdigitals.com',
    slug: 'ttdigitals',
    leadScore: 78,
    verifiedProblem: 'Pune branding & web agency; overflow React/Next.js & landing page engineering support.',
    angle: "I noticed TTDigitals' branding and web work in Pune. When client timelines overlap, having a dependable Next.js and TypeScript engineer for white-label builds or conversion landing pages can save a lot of sprint stress.",
  },
  {
    businessName: 'Buttercup Advertising Studio',
    officialWebsite: 'https://buttercup.in',
    normalizedDomain: 'buttercup.in',
    location: 'Ahmedabad',
    recipientEmail: 'info@buttercup.in',
    slug: 'buttercup',
    leadScore: 80,
    verifiedProblem: 'Ahmedabad creative & advertising studio; fast Next.js campaign microsites & brand sites.',
    angle: "I came across Buttercup Advertising Studio's creative campaigns in Ahmedabad. When your clients need custom interactive websites or fast ad landing pages to back up your campaigns, I can ship them in 4 to 7 days.",
  },
  {
    businessName: 'Kreate Ads',
    officialWebsite: 'https://kreateads.com',
    normalizedDomain: 'kreateads.com',
    location: 'Hyderabad',
    recipientEmail: 'info@kreateads.com',
    slug: 'kreateads',
    leadScore: 79,
    verifiedProblem: 'Hyderabad branding & visual identity agency; white-label Next.js & frontend build partner.',
    angle: "I saw Kreate Ads' branding and digital presentation work in Hyderabad. Whenever your team needs a white-label Next.js or React engineer to turn brand designs into fast production sites, feel free to keep me handy.",
  },
  {
    businessName: 'Cubicdesignz',
    officialWebsite: 'https://cubicdesignz.in',
    normalizedDomain: 'cubicdesignz.in',
    location: 'Chennai',
    recipientEmail: 'info@cubicdesignz.com',
    slug: 'cubicdesignz',
    leadScore: 78,
    verifiedProblem: 'Chennai corporate web & performance creative agency; Next.js Core Web Vitals & frontend partner.',
    angle: "I noticed Cubicdesignz's branding and corporate web work in Chennai. If you ever need extra Next.js, React, or Tailwind CSS bandwidth for custom client builds, I'd love to be on your freelance partner roster.",
  },
  {
    businessName: 'Myndroot',
    officialWebsite: 'https://myndroot.com',
    normalizedDomain: 'myndroot.com',
    location: 'Kolkata',
    recipientEmail: 'info@myndroot.com',
    slug: 'myndroot',
    leadScore: 78,
    verifiedProblem: 'Kolkata creative & digital brand agency; overflow frontend & Next.js microsite partner.',
    angle: "I came across Myndroot's creative and brand work in Kolkata. Whenever your team has overflow web development or needs a fast campaign microsite built in Next.js, I can step in cleanly as a white-label partner.",
  },
  {
    businessName: 'Kolkata Designer',
    officialWebsite: 'https://kolkatadesigner.com',
    normalizedDomain: 'kolkatadesigner.com',
    location: 'Kolkata',
    recipientEmail: 'info@kolkatadesigner.com',
    slug: 'kolkatadesigner',
    leadScore: 77,
    verifiedProblem: 'Kolkata creative design studio; white-label React/Next.js implementation partner.',
    angle: "I saw Kolkata Designer's visual and web design work. When your studio wants to offload custom React/Next.js builds or responsive frontend work with clean code and fast turnaround, I'm happy to collaborate.",
  },
  {
    businessName: 'Lollypop Design Studio',
    officialWebsite: 'https://lollypop.design',
    normalizedDomain: 'lollypop.design',
    location: 'Bengaluru',
    recipientEmail: 'hello@lollypop.design',
    slug: 'lollypop',
    leadScore: 85,
    verifiedProblem: 'Major Bengaluru/Mumbai UI/UX studio; freelance React/Next.js & TypeScript frontend partner.',
    angle: "I've been following Lollypop Design Studio's product design work across SaaS and enterprise apps. If your delivery teams ever need reliable freelance React, Next.js, or UI engineering bandwidth, I'd love to connect.",
  },
  {
    businessName: 'YUJ Designs',
    officialWebsite: 'https://www.yujdesigns.com',
    normalizedDomain: 'yujdesigns.com',
    location: 'Pune',
    recipientEmail: 'sales@yujdesigns.com',
    slug: 'yujdesigns',
    leadScore: 83,
    verifiedProblem: 'Pune/Bengaluru UX & usability engineering studio; React/Next.js & accessible UI build partner.',
    angle: "I admired YUJ Designs' research-driven UX and enterprise B2B work. Whenever your clients need Figma prototypes translated into accessible, high-performance Next.js and TypeScript interfaces, I can help ship them.",
  },
  {
    businessName: 'Silverscoop',
    officialWebsite: 'https://silverscoop.co',
    normalizedDomain: 'silverscoop.co',
    location: 'Mumbai',
    recipientEmail: 'hello@silverscoop.co',
    slug: 'silverscoop',
    leadScore: 86,
    verifiedProblem: 'Mumbai AI & fintech product design studio; strong synergy with Next.js + AI SaaS builds.',
    angle: "I saw Silverscoop's focus on fintech and AI-driven product design. Because I build production Next.js, TypeScript, and AI-integrated SaaS apps (OpenAI/Gemini + MCP), I'd be a natural frontend/full-stack partner for overflow builds.",
  },
];

async function main() {
  const providerStatus = getEmailProviderStatus();
  if (!providerStatus.configured) {
    throw new Error('Email provider is not configured in .env');
  }
  console.log('Provider configured:', providerStatus.provider, 'from:', providerStatus.fromAddress);

  const fromDomain = providerStatus.fromAddress?.match(/@([^\s>]+)/)?.[1]?.toLowerCase();
  const replyDomain = providerStatus.adminNotificationEmail?.match(/@([^\s>]+)/)?.[1]?.toLowerCase();
  const safeReplyTo =
    providerStatus.adminNotificationEmail && fromDomain && replyDomain === fromDomain
      ? providerStatus.adminNotificationEmail
      : undefined;

  let seededCount = 0;
  let sentCount = 0;
  let skippedCount = 0;
  let failedCount = 0;

  for (const item of NEW_AGENCIES) {
    const existing = await prisma.prospect.findUnique({
      where: { normalizedDomain: item.normalizedDomain },
      include: { links: { take: 1 } },
    });

    let agency = existing;
    if (!agency) {
      agency = await prisma.prospect.create({
        data: {
          businessName: item.businessName,
          officialWebsite: item.officialWebsite,
          normalizedDomain: item.normalizedDomain,
          niche: 'Agency Partner',
          location: item.location,
          sourceUrl: item.officialWebsite,
          evidenceDate: '2026-12-07',
          verifiedProblem: item.verifiedProblem,
          decisionMaker: `Creative / Partnerships Team (${item.recipientEmail})`,
          publicContactRoute: item.recipientEmail,
          contactVerificationStatus: 'Verified via Official Agency Site + DNS MX',
          serviceOffer: 'White-label Next.js builds, Figma-to-React, & AI SaaS / landing pages',
          leadScore: item.leadScore,
          scoreBreakdownJson: JSON.stringify({ fit: 20, problem: 16, timing: 14, pay: 18, dm: 8, feasibility: 10 }),
          estimatedBudget: 'INR 15,000 - 40,000',
          confidence: 'High',
          estimatedHours: '15-30 hrs',
          status: 'Ready for Approval',
          recipientEmail: item.recipientEmail,
          notes: 'New Agency Partner batch (2026-12-07).',
          links: {
            create: {
              slug: item.slug,
              targetPath: '/projects',
              channel: 'outreach',
            },
          },
        },
        include: { links: { take: 1 } },
      });
      seededCount++;
    }

    const alreadySent = await prisma.prospectEmail.findFirst({
      where: { prospectId: agency.id, type: 'initial', status: 'sent' },
    });
    if (alreadySent) {
      console.log(`SKIP ${agency.businessName}: already emailed`);
      skippedCount++;
      continue;
    }

    const to = item.recipientEmail;
    const mxCheck = await verifyEmailDomain(to);
    if (!mxCheck.hasMx) {
      console.log(`MX FAIL ${agency.businessName} (${to}): ${mxCheck.reason}`);
      failedCount++;
      continue;
    }

    const slug = agency.links[0]?.slug || item.slug;
    const trackedPortfolioUrl = `https://mohitlakhara.vercel.app/go/${slug}`;
    const subject = `White-label Next.js & frontend dev partner (${agency.businessName})`;
    const body = [
      `Hi ${agency.businessName} team,`,
      '',
      `I'm Mohit Lakhara, a Full-Stack & Next.js developer based in Jaipur. ${item.angle}`,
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
      const followUpBody = `Hi ${agency.businessName} team,\n\nJust floating this back up in case your team has any upcoming Figma-to-Next.js builds or landing pages where extra dev bandwidth would help. Feel free to ping me anytime on +91 7850056228.\n\nBest,\nMohit Lakhara`;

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
          nextFollowUpAt: followUpDate,
          outreachEmailDraft: `Subject: ${subject}\n\n${body}`,
        },
      });

      await prisma.prospectActivity.createMany({
        data: [
          {
            prospectId: agency.id,
            type: 'email_sent',
            channel: 'email',
            summary: `Sent agency partner email to ${to} (${result.provider})`,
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

  console.log(`\nDONE: seeded=${seededCount}, sent=${sentCount}, skipped=${skippedCount}, failed=${failedCount}`);
  await prisma.$disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
