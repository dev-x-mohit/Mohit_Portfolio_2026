import 'dotenv/config';
import crypto from 'crypto';
import { prisma } from '../lib/db';
import { getEmailProviderStatus, sendEmail } from '../lib/email/provider';
import { renderColdOutreachHtml } from '../lib/email/coldTemplate';

interface ForeignClientTarget {
  businessName: string;
  officialWebsite: string;
  normalizedDomain: string;
  slug: string;
  niche: string;
  location: string;
  recipientEmail: string;
  leadScore: number;
  estimatedBudget: string;
  verifiedProblem: string;
  serviceOffer: string;
  subject: string;
  buildBody: (trackedUrl: string) => string;
  followUpBody: string;
}

const TARGETS: ForeignClientTarget[] = [
  {
    businessName: 'Ave Design Studio',
    officialWebsite: 'https://avedesign.studio',
    normalizedDomain: 'avedesign.studio',
    slug: 'avedesign',
    niche: 'Foreign Studio Partner (UK)',
    location: 'London, UK',
    recipientEmail: 'hello@avedesign.studio',
    leadScore: 86,
    estimatedBudget: 'GBP 800 - 2,500 / project',
    verifiedProblem:
      'London charity, NHS & public-sector branding agency (since 2013) needing WCAG-accessible, fast React/Next.js frontend builds.',
    serviceOffer: 'Freelance WCAG-accessible Next.js & React frontend contractor',
    subject: 'Freelance Next.js & WCAG-accessible frontend partner for Ave Design Studio',
    buildBody: (trackedUrl) =>
      [
        'Hi Ave Design Studio team,',
        '',
        "I've been admiring Ave's branding and web work for UK charities, the NHS, and public-sector teams—accessibility and clean performance really matter in that space.",
        '',
        "I'm Mohit Lakhara (@dev-x-mohit), an independent freelance Full-Stack & UI/UX Engineer (Next.js, React 19, TypeScript, Tailwind CSS). I partner with design studios strictly on a freelance / per-project basis (not looking for full-time employment) to turn Figma designs into fast, WCAG-compliant production sites.",
        '',
        'What I can take off your plate during busy sprints:',
        '- Pixel-accurate Figma-to-Next.js / React builds with strict semantic HTML, keyboard navigation, and Core Web Vitals tuning',
        '- Clean, white-label delivery under your studio brand on fixed project or sprint rates',
        '- Reliable async communication with UK timezone overlap',
        '',
        `Portfolio & Live Builds: ${trackedUrl}`,
        'GitHub: https://github.com/dev-x-mohit',
        '',
        'Even if your current roster is covered, feel free to keep my details on file for upcoming charity/public-sector web builds.',
        '',
        'Warm regards,',
        'Mohit Lakhara',
        'Freelance Next.js & UI/UX Engineer',
        'WhatsApp: +91 7850056228 | dev@mohitlakhara.pro',
      ].join('\n'),
    followUpBody:
      'Hi Ave Design Studio team,\n\nJust floating this back up in case you need a freelance Next.js / WCAG-accessible frontend contractor for any upcoming charity or public-sector builds.\n\nBest,\nMohit Lakhara',
  },
  {
    businessName: 'Mojo Media',
    officialWebsite: 'https://www.mojomedia.co.uk',
    normalizedDomain: 'mojomedia.co.uk',
    slug: 'mojomedia',
    niche: 'Foreign Studio Partner (UK)',
    location: 'London, UK',
    recipientEmail: 'hello@mojomedia.co.uk',
    leadScore: 85,
    estimatedBudget: 'GBP 800 - 2,500 / project',
    verifiedProblem:
      'South East London bespoke web & software studio ("no templates") needing overflow freelance TypeScript/Next.js/Node engineering.',
    serviceOffer: 'Freelance bespoke Next.js, TypeScript & Node.js contractor',
    subject: 'Freelance bespoke Next.js / TypeScript dev overflow for Mojo Media',
    buildBody: (trackedUrl) =>
      [
        'Hi Mojo Media team,',
        '',
        'I came across Mojo Media and loved your ethos—building bespoke websites, platforms, and software with zero templates.',
        '',
        "I'm Mohit Lakhara, a freelance Full-Stack & UI/UX Engineer specializing in custom Next.js, React, TypeScript, Node.js, and PostgreSQL builds. I work exclusively on freelance/contract projects (not seeking full-time roles) as an extra pair of hands for small, craft-focused studios.",
        '',
        'Where I help most:',
        '- Custom React / Next.js frontends and interactive UI (Framer Motion, Three.js, Tailwind)',
        '- Full-stack platforms with Node.js, PostgreSQL/Prisma, and clean API integrations',
        '- Flexible per-project or weekly freelance sprints with UK afternoon overlap',
        '',
        `Portfolio & Case Studies: ${trackedUrl}`,
        'GitHub: https://github.com/dev-x-mohit',
        '',
        'Would love to be on your freelance shortlist whenever client builds stack up.',
        '',
        'Best,',
        'Mohit Lakhara',
        'Freelance Full-Stack & Next.js Engineer | dev@mohitlakhara.pro',
      ].join('\n'),
    followUpBody:
      'Hi Mojo Media team,\n\nChecking back in—happy to jump in on a freelance sprint whenever you have overflow custom Next.js or full-stack platform work.\n\nBest,\nMohit Lakhara',
  },
  {
    businessName: 'Applied Works',
    officialWebsite: 'https://applied.works',
    normalizedDomain: 'applied.works',
    slug: 'appliedworks',
    niche: 'Foreign Studio Partner (UK)',
    location: 'London, UK',
    recipientEmail: 'hello@applied.works',
    leadScore: 88,
    estimatedBudget: 'GBP 1,200 - 3,500 / project',
    verifiedProblem:
      'London data-storytelling & digital product studio building interactive tools and data-driven products.',
    serviceOffer: 'Freelance React, Next.js, Three.js & interactive data-UI contractor',
    subject: 'Freelance React / Next.js / Interactive UI Contractor — Applied Works',
    buildBody: (trackedUrl) =>
      [
        'Hi Applied Works team,',
        '',
        "I've been following Applied Works' data-storytelling and digital product work out of Somerset House—combining data, storytelling, and user-centred tools is rare to see executed that well.",
        '',
        "I'm Mohit Lakhara (@dev-x-mohit), a freelance Frontend & Full-Stack Engineer focused on interactive React/Next.js applications, TypeScript, WebGL/Three.js, and 60fps data-rich UIs. I work strictly on freelance / contract engagements (not full-time).",
        '',
        'If your team ever needs freelance engineering bandwidth for interactive prototypes, React/Next.js product builds, or performance tuning, I would love to collaborate.',
        '',
        `Portfolio & Interactive Builds: ${trackedUrl}`,
        'GitHub: https://github.com/dev-x-mohit',
        '',
        'Best regards,',
        'Mohit Lakhara',
        'Freelance Frontend & Full-Stack Engineer | dev@mohitlakhara.pro',
      ].join('\n'),
    followUpBody:
      'Hi Applied Works team,\n\nJust floating this back up in case you need a freelance React/Next.js/Three.js engineer for upcoming interactive product sprints.\n\nBest,\nMohit Lakhara',
  },
  {
    businessName: 'Lustre',
    officialWebsite: 'https://www.lustre.nyc',
    normalizedDomain: 'lustre.nyc',
    slug: 'lustrenyc',
    niche: 'Foreign Studio Partner (US)',
    location: 'New York, USA',
    recipientEmail: 'hello@lustre.nyc',
    leadScore: 86,
    estimatedBudget: 'USD 1,200 - 3,500 / project',
    verifiedProblem:
      'NYC branding & elevated website design agency needing headless Next.js & interactive frontend engineering.',
    serviceOffer: 'Freelance headless Next.js, React & micro-interaction contractor',
    subject: 'Freelance Next.js & interactive frontend partner for Lustre NYC',
    buildBody: (trackedUrl) =>
      [
        'Hi Lustre team,',
        '',
        "Loved seeing Lustre's branding and elevated website design work in New York.",
        '',
        "I'm Mohit Lakhara, a freelance Full-Stack & UI/UX Engineer (Next.js, React, TypeScript, Framer Motion, Tailwind) partnering with brand agencies strictly on freelance/per-project builds—no full-time commitments, just fast white-label engineering.",
        '',
        'How I support branding studios:',
        '- Translating Figma brand systems into sub-second, 60fps Next.js / headless Shopify frontends',
        '- Preserving exact typography, spacing, and subtle micro-interactions',
        '- Clear per-project pricing and fast 5–10 day turnaround',
        '',
        `Portfolio: ${trackedUrl}`,
        'GitHub: https://github.com/dev-x-mohit',
        '',
        'Feel free to keep me on your freelance bench for upcoming client launches.',
        '',
        'Best,',
        'Mohit Lakhara',
        'Freelance Next.js & UI/UX Engineer | dev@mohitlakhara.pro',
      ].join('\n'),
    followUpBody:
      'Hi Lustre team,\n\nQuick follow-up—if you ever need a freelance Next.js / headless frontend developer for an upcoming brand launch, I am happy to help.\n\nBest,\nMohit Lakhara',
  },
  {
    businessName: 'Design Studio UI/UX',
    officialWebsite: 'https://www.designstudiouiux.com',
    normalizedDomain: 'designstudiouiux.com',
    slug: 'designstudiouiux',
    niche: 'Foreign Studio Partner (US)',
    location: 'New York, USA',
    recipientEmail: 'hello@designstudiouiux.com',
    leadScore: 87,
    estimatedBudget: 'USD 1,200 - 4,000 / project',
    verifiedProblem:
      'NYC research-led UI/UX agency (350+ SaaS, fintech, healthcare projects) needing freelance React/Next.js implementation partners.',
    serviceOffer: 'Freelance Figma-to-Next.js / React SaaS engineering partner',
    subject: 'Freelance Figma-to-Next.js / React partner for Design Studio UI/UX',
    buildBody: (trackedUrl) =>
      [
        'Hi Design Studio UI/UX team,',
        '',
        'Impressive track record across 350+ SaaS, fintech, and healthcare UI/UX projects.',
        '',
        "I'm Mohit Lakhara (@dev-x-mohit), a freelance Full-Stack & UI/UX Engineer specializing in turning complex SaaS Figma systems into production Next.js, React 19, TypeScript, and Node/PostgreSQL apps. I work purely on a freelance / contract basis (not looking for full-time) to help UI/UX agencies deliver live code when clients ask for build-out.",
        '',
        'What I bring to client handoffs:',
        '- Clean component architecture (React, TypeScript, Tailwind, shadcn/ui)',
        '- Full-stack SaaS wiring (auth, Postgres/Prisma, APIs, AI/LLM integrations)',
        '- Automated Playwright E2E checks before handoff',
        '',
        `Portfolio: ${trackedUrl}`,
        'GitHub: https://github.com/dev-x-mohit',
        '',
        'Happy to connect for a quick 10-minute intro or keep in touch for overflow SaaS builds.',
        '',
        'Best regards,',
        'Mohit Lakhara',
        'Freelance Full-Stack & UI/UX Engineer | dev@mohitlakhara.pro',
      ].join('\n'),
    followUpBody:
      'Hi Design Studio UI/UX team,\n\nJust floating this back up—if any of your SaaS or fintech clients need freelance Next.js/React build-out after UI handoff, I would love to collaborate.\n\nBest,\nMohit Lakhara',
  },
  {
    businessName: 'Made by Underscore',
    officialWebsite: 'https://www.madebyunderscore.com',
    normalizedDomain: 'madebyunderscore.com',
    slug: 'madebyunderscore',
    niche: 'Foreign Studio Partner (SG)',
    location: 'Singapore',
    recipientEmail: 'hello@madebyunderscore.com',
    leadScore: 85,
    estimatedBudget: 'SGD 1,500 - 4,000 / project',
    verifiedProblem:
      'Singapore web design & development agency needing freelance custom React/Next.js & interactive frontend overflow.',
    serviceOffer: 'Freelance Next.js, React & interactive frontend contractor (APAC timezone)',
    subject: 'Freelance Next.js & interactive frontend contractor (APAC) — Made by Underscore',
    buildBody: (trackedUrl) =>
      [
        'Hi Made by Underscore team,',
        '',
        'I came across Made by Underscore in Singapore and loved the clarity and craft across your web projects.',
        '',
        "I'm Mohit Lakhara, a freelance Full-Stack & UI/UX Engineer (Next.js, React, TypeScript, Tailwind, Three.js) working in IST (just 2.5 hours behind Singapore, so real-time Slack/call overlap is effortless). I only take on freelance/contract projects—not full-time roles.",
        '',
        'Whenever your studio needs extra freelance engineering hands for custom React/Next.js sites, interactive animations, or backend/CMS integrations, I can jump in quickly on a white-label project basis.',
        '',
        `Portfolio: ${trackedUrl}`,
        'GitHub: https://github.com/dev-x-mohit',
        '',
        'Best regards,',
        'Mohit Lakhara',
        'Freelance Next.js & UI/UX Engineer | +91 7850056228',
      ].join('\n'),
    followUpBody:
      'Hi Made by Underscore team,\n\nJust following up—happy to support on a freelance basis whenever you have custom Next.js/React or interactive frontend overflow.\n\nBest,\nMohit Lakhara',
  },
  {
    businessName: 'Coherent Agency',
    officialWebsite: 'https://coherent.agency',
    normalizedDomain: 'coherent.agency',
    slug: 'coherentagency',
    niche: 'Foreign Studio Partner (CA)',
    location: 'Toronto, Canada',
    recipientEmail: 'info@coherent.agency',
    leadScore: 84,
    estimatedBudget: 'CAD 1,500 - 4,000 / project',
    verifiedProblem:
      'Toronto web design & development agency needing freelance React/Next.js & custom web engineering overflow.',
    serviceOffer: 'Freelance Next.js, React & TypeScript white-label contractor',
    subject: 'Freelance Next.js / React white-label dev partner — Coherent Agency',
    buildBody: (trackedUrl) =>
      [
        'Hi Coherent Agency team,',
        '',
        "I've been checking out Coherent Agency's web design and development work in Toronto.",
        '',
        "I'm Mohit Lakhara (@dev-x-mohit), an independent freelance Full-Stack & UI/UX Engineer (Next.js, React, TypeScript, Node.js, Tailwind). I work strictly on freelance / per-project engagements (not seeking full-time employment) to help agencies ship custom web apps and interactive frontends fast.",
        '',
        `Portfolio & Live Projects: ${trackedUrl}`,
        'GitHub: https://github.com/dev-x-mohit',
        '',
        'If you ever need reliable freelance overflow for custom React/Next.js builds or API integrations, I would love to be on your shortlist.',
        '',
        'Best,',
        'Mohit Lakhara',
        'Freelance Full-Stack & UI/UX Engineer | dev@mohitlakhara.pro',
      ].join('\n'),
    followUpBody:
      'Hi Coherent Agency team,\n\nQuick follow-up—feel free to keep my portfolio handy if you ever need freelance Next.js/React overflow for client sprints.\n\nBest,\nMohit Lakhara',
  },
];

async function main() {
  const status = getEmailProviderStatus();
  console.log('Email Provider:', status.provider, 'Configured:', status.configured);
  if (!status.configured) throw new Error('Email provider not configured');

  const safeReplyTo = process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || 'mohitlakhara78500@gmail.com';
  let sentCount = 0;
  let failedCount = 0;

  for (const t of TARGETS) {
    const now = new Date();
    const prospect = await prisma.prospect.upsert({
      where: { normalizedDomain: t.normalizedDomain },
      update: {
        businessName: t.businessName,
        officialWebsite: t.officialWebsite,
        niche: t.niche,
        location: t.location,
        sourceUrl: t.officialWebsite,
        evidenceDate: '2026-12-06',
        verifiedProblem: t.verifiedProblem,
        publicContactRoute: t.recipientEmail,
        contactVerificationStatus: 'Verified',
        serviceOffer: t.serviceOffer,
        leadScore: t.leadScore,
        estimatedBudget: t.estimatedBudget,
        confidence: 'High',
        recipientEmail: t.recipientEmail,
      },
      create: {
        businessName: t.businessName,
        officialWebsite: t.officialWebsite,
        normalizedDomain: t.normalizedDomain,
        niche: t.niche,
        location: t.location,
        sourceUrl: t.officialWebsite,
        evidenceDate: '2026-12-06',
        verifiedProblem: t.verifiedProblem,
        decisionMaker: 'Studio Team',
        publicContactRoute: t.recipientEmail,
        contactVerificationStatus: 'Verified',
        serviceOffer: t.serviceOffer,
        leadScore: t.leadScore,
        estimatedBudget: t.estimatedBudget,
        confidence: 'High',
        status: 'Qualified',
        recipientEmail: t.recipientEmail,
      },
    });

    await prisma.prospectLink.upsert({
      where: { slug: t.slug },
      update: { prospectId: prospect.id },
      create: {
        prospectId: prospect.id,
        slug: t.slug,
        targetPath: '/projects',
        channel: 'outreach',
      },
    });

    const trackedPortfolioUrl = `https://mohitlakhara.vercel.app/go/${t.slug}`;
    const body = t.buildBody(trackedPortfolioUrl);
    const trackingToken = crypto.randomBytes(16).toString('hex');
    const pixelUrl = `https://mohitlakhara.vercel.app/api/track/open/${trackingToken}`;

    const result = await sendEmail({
      to: t.recipientEmail,
      subject: t.subject,
      text: body,
      html: renderColdOutreachHtml({ bodyText: body, trackingPixelUrl: pixelUrl }),
      replyTo: safeReplyTo,
    });

    await prisma.prospectEmail.create({
      data: {
        prospectId: prospect.id,
        type: 'initial',
        toEmail: t.recipientEmail,
        subject: t.subject,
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
          prospectId: prospect.id,
          type: 'followup',
          toEmail: t.recipientEmail,
          subject: `Re: ${t.subject}`,
          bodyText: t.followUpBody,
          status: 'scheduled',
          scheduledFor: followUpDate,
          trackingToken: crypto.randomBytes(16).toString('hex'),
        },
      });

      await prisma.prospect.update({
        where: { id: prospect.id },
        data: {
          status: 'Contacted',
          lastContactedAt: now,
          nextFollowUpAt: followUpDate,
          outreachEmailDraft: `Subject: ${t.subject}\n\n${body}`,
        },
      });

      await prisma.prospectActivity.createMany({
        data: [
          {
            prospectId: prospect.id,
            type: 'email_sent',
            channel: 'email',
            summary: `Sent freelance-only partner email to ${t.recipientEmail} (${result.provider})`,
          },
          {
            prospectId: prospect.id,
            type: 'followup_scheduled',
            channel: 'email',
            summary: `Scheduled Day-4 follow-up for ${followUpDate.toISOString().slice(0, 10)}`,
          },
        ],
      });

      sentCount++;
      console.log(`SENT -> ${t.businessName} (${t.location}) <${t.recipientEmail}> via ${result.provider}`);
    } else {
      await prisma.prospectActivity.create({
        data: {
          prospectId: prospect.id,
          type: 'email_failed',
          channel: 'email',
          summary: `Failed to send email to ${t.recipientEmail}: ${result.error || 'Unknown error'}`,
        },
      });
      failedCount++;
      console.log(`FAILED -> ${t.businessName} <${t.recipientEmail}>: ${result.error}`);
    }
  }

  console.log(`\nDONE: sent=${sentCount}, failed=${failedCount}`);
  await prisma.$disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
