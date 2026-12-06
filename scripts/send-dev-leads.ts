import 'dotenv/config';
import crypto from 'crypto';
import { prisma } from '../lib/db';
import { getEmailProviderStatus, sendEmail } from '../lib/email/provider';
import { renderColdOutreachHtml } from '../lib/email/coldTemplate';

interface DevLeadTarget {
  businessName: string;
  officialWebsite: string;
  normalizedDomain: string;
  slug: string;
  niche: string;
  location: string;
  sourceUrl: string;
  recipientEmail: string;
  leadScore: number;
  estimatedBudget: string;
  verifiedProblem: string;
  serviceOffer: string;
  subject: string;
  buildBody: (trackedUrl: string) => string;
  followUpBody: string;
}

const TARGETS: DevLeadTarget[] = [
  {
    businessName: 'DocsDocs Technologies',
    officialWebsite: 'https://docs-docs.com',
    normalizedDomain: 'docs-docs.com',
    slug: 'docsdocs',
    niche: 'Remote FT (AI / Automation)',
    location: 'Remote (US or India)',
    sourceUrl: 'https://news.ycombinator.com/item?id=50769237',
    recipientEmail: 'careers@docs-docs.com',
    leadScore: 92,
    estimatedBudget: 'USD 1,500/month',
    verifiedProblem:
      'Hiring Software Engineer (AI / Automation) for US dental insurance eligibility, claims, and payment posting using TypeScript, Node, PostgreSQL, and AI coding tools.',
    serviceOffer: 'Full-Stack TypeScript, Node.js, PostgreSQL & Playwright/AI automation',
    subject: 'Software Engineer (AI / Automation) — TypeScript, Node, PostgreSQL | India',
    buildBody: (trackedUrl) =>
      [
        'Hi DocsDocs team,',
        '',
        'I saw your Hacker News post (#50769237) for the Software Engineer (AI / Automation) role and wanted to apply directly.',
        '',
        "I'm Mohit Lakhara (@dev-x-mohit), a Full-Stack Developer based in Jaipur, India (IST). My daily stack is TypeScript, Node.js, Next.js, and PostgreSQL (with Prisma), and I use AI coding tools and Playwright browser automation to build and verify end-to-end workflows.",
        '',
        'A few relevant highlights:',
        '- Architected full-stack web applications at Fudode and as a freelance engineer across TypeScript, Node.js, PostgreSQL, and automated testing (Playwright/Jest).',
        '- Built and published @dev_x_mohit/opti-kit on NPM along with AI/MCP-integrated developer tooling.',
        '- Comfortable with daily calls with US founders in clear spoken English and communicating plainly about what is shipped vs. blocked.',
        '',
        `Portfolio & Case Studies: ${trackedUrl}`,
        'GitHub: https://github.com/dev-x-mohit',
        'LinkedIn: https://linkedin.com/in/dev-x-mohit',
        '',
        'I am based in Jaipur, India and available immediately. Happy to hop on a quick call whenever works for your team.',
        '',
        'Best regards,',
        'Mohit Lakhara',
        'Full-Stack & AI Engineer | Jaipur, India',
        'Phone / WhatsApp: +91 7850056228',
        'Email: dev@mohitlakhara.pro',
      ].join('\n'),
    followUpBody:
      'Hi DocsDocs team,\n\nJust floating my application back up for the Software Engineer (AI / Automation) role. I work daily in TypeScript, Node.js, PostgreSQL, and Playwright automation and would love to chat with the founders.\n\nBest,\nMohit Lakhara',
  },
  {
    businessName: 'Taskade',
    officialWebsite: 'https://www.taskade.com',
    normalizedDomain: 'taskade.com',
    slug: 'taskade',
    niche: 'Remote FT (AI / Full-Stack)',
    location: 'San Francisco / Singapore / Remote',
    sourceUrl: 'https://news.ycombinator.com/item?id=50746187',
    recipientEmail: 'jobs@taskade.com',
    leadScore: 90,
    estimatedBudget: 'Full-time Remote',
    verifiedProblem:
      'Hiring Full Stack Engineer, Front-end Engineer, and AI Forward Deployed Engineer for Taskade Genesis (AI app builder, custom AI agents, MCP, and workflow automations).',
    serviceOffer: 'Full-Stack Next.js, React, TypeScript & AI Agent / MCP engineering',
    subject: 'Full Stack / Front-end / AI Engineer Application — Mohit Lakhara (@dev-x-mohit)',
    buildBody: (trackedUrl) =>
      [
        'Hi Taskade team,',
        '',
        'I saw your Hacker News post (#50746187) and updated December 2026 listings for Full Stack Engineer, Front-end Engineer, and AI Forward Deployed Engineer.',
        '',
        "I'm Mohit Lakhara, a Full-Stack & UI/UX Engineer based in Jaipur, India (close to Singapore timezones) who builds production Next.js, React 19, TypeScript, Node.js, and AI/MCP-powered applications.",
        '',
        'Why Taskade Genesis resonates with my work:',
        '- I build fast, interactive React/Next.js interfaces (Tailwind, Framer Motion, Three.js) paired with LLM tool-calling, LangChain, and MCP workflows.',
        '- I shipped @dev_x_mohit/opti-kit on NPM and full-stack SaaS/AI tools at Fudode and as a freelance engineer.',
        '- I care deeply about both visual craft (sub-100ms interactions, clean UI) and shipping reliable full-stack code every week.',
        '',
        `Portfolio: ${trackedUrl}`,
        'GitHub: https://github.com/dev-x-mohit',
        'LinkedIn: https://linkedin.com/in/dev-x-mohit',
        '',
        'Would love to connect and share more about how I can contribute to Taskade Genesis.',
        '',
        'Best regards,',
        'Mohit Lakhara',
        '+91 7850056228 | dev@mohitlakhara.pro',
      ].join('\n'),
    followUpBody:
      'Hi Taskade team,\n\nFollowing up on my note for the Full Stack / Front-end Engineer roles. Happy to share a quick walkthrough of my Next.js, React, and AI/MCP builds anytime.\n\nBest,\nMohit Lakhara',
  },
  {
    businessName: 'Microcom',
    officialWebsite: 'https://www.microcom.ca',
    normalizedDomain: 'microcom.ca',
    slug: 'microcom',
    niche: 'Remote India (Generative AI)',
    location: 'Remote (India)',
    sourceUrl: 'https://news.ycombinator.com/item?id=50723810',
    recipientEmail: 'careers@microcom.ca',
    leadScore: 88,
    estimatedBudget: 'INR 12-22 LPA',
    verifiedProblem:
      'Hiring Generative AI Engineer (LLM, RAG, Python) in India (9 AM-6 PM IST + Tuesday evening Montreal sync) for SME AI agent workflows, PostgreSQL + pgvector, and test benches. Quote A01-IN.',
    serviceOffer: 'LLM / Agent debugging, PostgreSQL + pgvector, RAG & AI evals',
    subject: 'Application for Generative AI Engineer (A01-IN) — Mohit Lakhara',
    buildBody: (trackedUrl) =>
      [
        'Hi Microcom team,',
        '',
        'I am applying for the Generative AI Engineer role (Ref: A01-IN) from your December 2026 Hacker News listing.',
        '',
        "I'm Mohit Lakhara, based in Jaipur, India (IST), with hands-on experience building full-stack applications, PostgreSQL/SQL schemas, LLM API integrations (OpenAI/Gemini), LangChain, vector databases, and agentic tool-calling workflows.",
        '',
        'How I match A01-IN:',
        '- Experienced in debugging LLM/agent pipelines—diagnosing stuck tool calls, tightening prompts/guardrails, and building automated test benches.',
        '- Strong SQL & PostgreSQL background alongside Python and TypeScript.',
        '- Fully available for 9 AM-6 PM IST daytime hours, team rotations, and weekly Tuesday evening Montreal syncs, with fiber + 4G/5G backup and UPS.',
        '',
        `Portfolio: ${trackedUrl}`,
        'GitHub: https://github.com/dev-x-mohit',
        'LinkedIn: https://linkedin.com/in/dev-x-mohit',
        '',
        'Happy to discuss my experience and walk through my recent AI/agent work.',
        '',
        'Best regards,',
        'Mohit Lakhara',
        '+91 7850056228 | dev@mohitlakhara.pro',
      ].join('\n'),
    followUpBody:
      'Hi Microcom team,\n\nFollowing up on my application for Generative AI Engineer (A01-IN). I am available immediately in IST with reliable backup power/internet and would welcome a technical chat.\n\nBest,\nMohit Lakhara',
  },
  {
    businessName: 'Evenstamp',
    officialWebsite: 'https://evenstamp.com',
    normalizedDomain: 'evenstamp.com',
    slug: 'evenstamp',
    niche: 'Remote FT (Systems / TS / Next.js)',
    location: 'Remote',
    sourceUrl: 'https://news.ycombinator.com/item?id=50743521',
    recipientEmail: 'jobs@evenstamp.com',
    leadScore: 84,
    estimatedBudget: 'Full-time Remote',
    verifiedProblem:
      'Hiring Systems / Security Engineer for device identity & anti-fraud software (Rust Axum + SQLite backend, TypeScript/WASM collector, Next.js dashboard, browser/VM contradiction checks).',
    serviceOffer: 'TypeScript/WASM browser probes & Next.js security dashboard engineering',
    subject: 'Evenstamp Engineering — TypeScript, Browser Internals & Next.js Dashboard',
    buildBody: (trackedUrl) =>
      [
        'Hi Evenstamp team,',
        '',
        'I saw your Hacker News post (#50743521) and checked out the live probe at m.evenstamp.com—correlating server-side TCP/TLS wire telemetry with client-side WebGPU/WASM probes is a super clean approach to catching anti-detect browsers.',
        '',
        "I'm Mohit Lakhara (@dev-x-mohit), a Full-Stack Engineer experienced in TypeScript, Next.js, Node.js, and Playwright/browser internals. While my primary production stack is TypeScript/Next.js/Node (with MCA coursework in Cloud Computing), I'd love to contribute across your TypeScript/WASM collector, browser contradiction checks, and Next.js dashboard.",
        '',
        `Portfolio & Code: ${trackedUrl}`,
        'GitHub: https://github.com/dev-x-mohit',
        'NPM Package (@dev_x_mohit/opti-kit): https://www.npmjs.com/package/@dev_x_mohit/opti-kit',
        '',
        'Happy to share more about what I have built and debugged.',
        '',
        'Best,',
        'Mohit Lakhara',
        'dev@mohitlakhara.pro | +91 7850056228',
      ].join('\n'),
    followUpBody:
      'Hi Evenstamp team,\n\nJust following up on my note regarding your TypeScript/WASM collector and Next.js dashboard work. Let me know if you would like to chat!\n\nBest,\nMohit Lakhara',
  },
  {
    businessName: 'FAVSTAR TECH',
    officialWebsite: 'https://news.ycombinator.com/item?id=50753656',
    normalizedDomain: 'favstar-tech.hn.local',
    slug: 'favstartech',
    niche: 'Remote India/Japan (Full Stack / FDE)',
    location: 'Remote (India / Japan)',
    sourceUrl: 'https://news.ycombinator.com/item?id=50753656',
    recipientEmail: 'contactrajbasu@gmail.com',
    leadScore: 82,
    estimatedBudget: 'Full-time Remote',
    verifiedProblem:
      'Hiring Full Stack, FDE, ML Eng, DevOps (Remote India/Japan). Asks for 3 URLs (GitHub, HackerRank, Kaggle) or portfolio/code links.',
    serviceOffer: 'Full-Stack Next.js, TypeScript, Node.js & AI Engineering',
    subject: 'Full Stack / FDE Application — Mohit Lakhara (3 Links Included)',
    buildBody: (trackedUrl) =>
      [
        'Hi Raj / FAVSTAR TECH team,',
        '',
        'I saw your Hacker News post (#50753656) for Full Stack / Forward Deployed Engineer roles (Remote India/Japan) and wanted to share my profile and links.',
        '',
        'Here are my 3 engineering links:',
        '1. GitHub: https://github.com/dev-x-mohit',
        `2. Portfolio & Live Case Studies: ${trackedUrl}`,
        '3. Published NPM Package (@dev_x_mohit/opti-kit): https://www.npmjs.com/package/@dev_x_mohit/opti-kit',
        '',
        "I'm Mohit Lakhara, a Full-Stack & UI/UX Engineer based in Jaipur, India, building production SaaS, AI-powered tools (LangChain, OpenAI/Gemini, MCP), and Next.js/TypeScript/Node.js applications.",
        '',
        'Would love to connect for an interview.',
        '',
        'Best regards,',
        'Mohit Lakhara',
        '+91 7850056228 | dev@mohitlakhara.pro',
      ].join('\n'),
    followUpBody:
      'Hi FAVSTAR TECH team,\n\nFollowing up on my Full Stack / FDE application with my GitHub and portfolio links. Available anytime for an online interview.\n\nBest,\nMohit Lakhara',
  },
];

async function main() {
  const status = getEmailProviderStatus();
  console.log('Email Provider:', status.provider, 'Configured:', status.configured);
  if (!status.configured) {
    throw new Error('Email provider is not configured.');
  }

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
        sourceUrl: t.sourceUrl,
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
        sourceUrl: t.sourceUrl,
        evidenceDate: '2026-12-06',
        verifiedProblem: t.verifiedProblem,
        decisionMaker: 'Hiring Team',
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
            summary: `Sent unique dev application email to ${t.recipientEmail} (${result.provider})`,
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
      console.log(`SENT -> ${t.businessName} <${t.recipientEmail}> via ${result.provider} (${result.messageId})`);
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
