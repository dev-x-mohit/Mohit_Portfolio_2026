import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { normalizeDomain } from '../lib/prospects/schema';
import { makeBrandSlug } from '../lib/prospects/helpers';

const prisma = new PrismaClient();

const REMOTE_LEADS = [
  {
    businessName: 'Fluence International, Inc.',
    officialWebsite: 'https://www.fluencetraining.com',
    sourceUrl: 'https://remotive.com/remote-jobs/software-development/full-stack-developer-2091165',
    niche: 'Remote Contract (US/Worldwide)',
    location: 'Worldwide (Remote)',
    evidenceDate: '2026-12-05',
    verifiedProblem:
      'Hiring a security-minded Full-Stack Developer (React, Next.js, AWS, Convex, n8n) for a 6-month renewable B2B contract ($3.5k-$5k/mo).',
    decisionMaker: 'Senior AI & Design Lead',
    publicContactRoute: 'techjobs@fluencetraining.com',
    contactVerificationStatus: 'Verified via Remotive Job Listing',
    serviceOffer: 'Full-Stack Next.js + AWS + n8n Contract Engineering (LendLoop take-home submitted)',
    leadScore: 95,
    scoreBreakdown: { fit: 20, problem: 20, timing: 15, pay: 15, dm: 8, feasibility: 10, repeat: 7 },
    estimatedBudget: 'USD 3,500 - 5,000 / mo (6-month contract)',
    confidence: 'High',
    estimatedHours: '160 hrs/mo',
    status: 'Contacted',
    outreachEmailDraft:
      'Sent application with LendLoop GitHub repo (https://github.com/dev-x-mohit/lendloop), portfolio, OptiKit, healthcare security note, and pineapple keyword.',
    outreachFollowUpDraft:
      'Hi Fluence Team,\n\nFollowing up on my Full-Stack Developer application and LendLoop take-home submission (https://github.com/dev-x-mohit/lendloop). Happy to walk through the Convex RBAC + HMAC-signed n8n architecture on a quick call anytime.\n\nBest,\nMohit Lakhara',
    nextAction: 'Wait for reply from techjobs@fluencetraining.com; follow up in 4-5 days if no response.',
    notes: 'Initial email + LendLoop take-home already sent on 2026-12-05.',
  },
  {
    businessName: 'Immersive Gamebox',
    officialWebsite: 'https://www.immersivegamebox.com',
    sourceUrl: 'https://news.ycombinator.com/item?id=50731465',
    niche: 'Remote Contract (3+ days/wk)',
    location: 'Remote (UK/Overlap)',
    evidenceDate: '2026-12-05',
    verifiedProblem:
      'Hiring Full Stack Developer – Growth on a Contract basis (3+ days/week, Remote considered) for web/growth engineering.',
    decisionMaker: 'Kit Angelscott',
    publicContactRoute: 'kit.angelscott@immersivegamebox.com',
    contactVerificationStatus: 'Verified via Hacker News (Dec 2026)',
    serviceOffer: 'Part-Time / Contract Full-Stack Growth Engineering (Next.js, TypeScript)',
    leadScore: 88,
    scoreBreakdown: { fit: 19, problem: 18, timing: 14, pay: 14, dm: 8, feasibility: 9, repeat: 6 },
    estimatedBudget: 'Contract (3+ days/week)',
    confidence: 'Medium-High',
    estimatedHours: '24-32 hrs/wk',
    status: 'Ready for Approval',
    outreachEmailDraft:
      'Subject: Full Stack Developer – Growth (Contract, HN) — Mohit Lakhara\n\nHi Kit,\n\nI saw your HN post for a Full Stack Developer – Growth (Contract, 3+ days/week). I specialize in Next.js, React, TypeScript, and conversion-focused web engineering (30% LCP reduction on client builds, 100/100 Socket Security on OptiKit), with 4+ hours of daily UK timezone overlap.\n\nPortfolio: https://mohitlakhara.vercel.app/go/immersivegamebox\nResume: https://mohitlakhara.vercel.app/resume.pdf\nGitHub: https://github.com/dev-x-mohit\n\nAvailable immediately for a 3+ days/week contract.\n\nBest,\nMohit Lakhara | dev@mohitlakhara.pro',
    outreachFollowUpDraft:
      'Hi Kit,\n\nFollowing up on my note for the 3+ days/week Full Stack Growth contract. Happy to jump on a quick intro call anytime.\n\nBest,\nMohit',
    nextAction: 'Approve & send email to kit.angelscott@immersivegamebox.com.',
    notes: 'Explicitly Contract, 3+ days/week on HN Dec 2026.',
  },
  {
    businessName: 'Springshare',
    officialWebsite: 'https://springshare.com',
    sourceUrl: 'https://news.ycombinator.com/item?id=50737649',
    niche: 'Remote Contract / FT (SaaS)',
    location: 'Remote (US/Global)',
    evidenceDate: '2026-12-05',
    verifiedProblem:
      'Hiring AI/ML Developer (Full-time or Contract, Remote) to add AI functionality across SaaS tools used by 7,500+ institutions.',
    decisionMaker: 'Engineering Hiring Team',
    publicContactRoute: 'jobs@springshare.com',
    contactVerificationStatus: 'Verified via Hacker News (Dec 2026)',
    serviceOffer: 'AI/LLM Feature Integration + Full-Stack SaaS Engineering',
    leadScore: 86,
    scoreBreakdown: { fit: 18, problem: 18, timing: 14, pay: 14, dm: 6, feasibility: 9, repeat: 7 },
    estimatedBudget: 'Contract / Full-Time Global Remote',
    confidence: 'Medium-High',
    estimatedHours: 'Contract / FT',
    status: 'Ready for Approval',
    outreachEmailDraft:
      'Subject: AI/ML & Full-Stack Developer (Remote Contract/FT) — Mohit Lakhara\n\nHi Springshare Team,\n\nSaw your AI/ML Developer post on HN. I specialize in integrating production LLM/AI features (OpenAI/Gemini APIs, RAG, MCP, Python, TypeScript/Next.js) into existing B2B SaaS products with strict guardrails and low latency.\n\nPortfolio: https://mohitlakhara.vercel.app/go/springshare\nResume: https://mohitlakhara.vercel.app/resume.pdf\nGitHub: https://github.com/dev-x-mohit\n\nWould love to discuss how I can help ship AI features for your 7,500+ institutional customers.\n\nBest,\nMohit Lakhara | dev@mohitlakhara.pro',
    outreachFollowUpDraft:
      'Hi Springshare Team,\n\nFollowing up on my AI/ML Developer application from HN. Available for contract or full-time remote.\n\nBest,\nMohit',
    nextAction: 'Approve & send email to jobs@springshare.com.',
    notes: 'Explicitly lists Full-time/Contract Remote on HN Dec 2026.',
  },
  {
    businessName: 'Thinkwell AI',
    officialWebsite: 'https://thinkwell-ai.online',
    sourceUrl: 'https://news.ycombinator.com/item?id=50717205',
    niche: 'AI Consulting / Full-Stack',
    location: 'Remote',
    evidenceDate: '2026-12-05',
    verifiedProblem:
      'Early-stage AI consulting company hiring AI Engineers & Full-Stack Developers for Generative AI, LLMs, autonomous agents, and custom software.',
    decisionMaker: 'Founder / Hiring Lead',
    publicContactRoute: 'terawhale@thinkwell-ai.online',
    contactVerificationStatus: 'Verified via Hacker News (Dec 2026)',
    serviceOffer: 'Full-Stack + Autonomous AI Agent Consulting',
    leadScore: 84,
    scoreBreakdown: { fit: 19, problem: 17, timing: 14, pay: 12, dm: 7, feasibility: 9, repeat: 6 },
    estimatedBudget: 'Remote Contract / Project-Based',
    confidence: 'Medium-High',
    estimatedHours: 'Flexible / Project',
    status: 'Ready for Approval',
    outreachEmailDraft:
      'Subject: AI & Full-Stack Developer (HN) — Mohit Lakhara\n\nHi Thinkwell Team,\n\nI saw your HN post looking for AI Engineers & Full-Stack Developers. I build production Generative AI tools, autonomous workflows (OpenAI/Gemini, LangChain, MCP, n8n), and Next.js/TypeScript web apps end-to-end.\n\nPortfolio: https://mohitlakhara.vercel.app/go/thinkwell\nResume: https://mohitlakhara.vercel.app/resume.pdf\nGitHub: https://github.com/dev-x-mohit\n\nHappy to collaborate on client builds or overflow engineering sprints.\n\nBest,\nMohit Lakhara | dev@mohitlakhara.pro',
    outreachFollowUpDraft:
      'Hi Thinkwell Team,\n\nChecking in on my AI & Full-Stack Developer email—available immediately for client or internal AI builds.\n\nBest,\nMohit',
    nextAction: 'Approve & send email to terawhale@thinkwell-ai.online.',
    notes: 'Direct founder/team email on HN Dec 2026.',
  },

  {
    businessName: 'Intrinio',
    officialWebsite: 'https://intrinio.com',
    sourceUrl: 'https://news.ycombinator.com/item?id=50761026',
    niche: 'FinTech SaaS (Contract/FT)',
    location: 'Remote',
    evidenceDate: '2026-12-05',
    verifiedProblem:
      'Hiring Full-Stack Engineer (Full-Time or Contract) for real-time financial data APIs, WebSockets, and analytics apps.',
    decisionMaker: 'R. Carpenter',
    publicContactRoute: 'rcarpenter@Intrinio.com',
    contactVerificationStatus: 'Verified via Hacker News (Dec 2026)',
    serviceOffer: 'Full-Stack Next.js / TypeScript / WebSockets Engineering',
    leadScore: 81,
    scoreBreakdown: { fit: 18, problem: 16, timing: 13, pay: 14, dm: 7, feasibility: 8, repeat: 5 },
    estimatedBudget: 'Remote Contract / Full-Time',
    confidence: 'Medium',
    estimatedHours: 'Contract / FT',
    status: 'Ready for Approval',
    outreachEmailDraft:
      'Subject: Full-Stack Engineer (Contract/FT via HN) — Mohit Lakhara\n\nHi Intrinio Team,\n\nSaw your Full-Stack Engineer post on HN. I build low-latency TypeScript/Next.js applications and real-time WebSocket interfaces (sub-50ms sync on Nexus, 100/100 Socket Security on OptiKit).\n\nPortfolio: https://mohitlakhara.vercel.app/go/intrinio\nResume: https://mohitlakhara.vercel.app/resume.pdf\nGitHub: https://github.com/dev-x-mohit\n\nOpen to contract or full-time remote—happy to chat.\n\nBest,\nMohit Lakhara | dev@mohitlakhara.pro',
    outreachFollowUpDraft:
      'Hi Intrinio Team,\n\nFollowing up on my Full-Stack Engineer application from HN.\n\nBest,\nMohit',
    nextAction: 'Approve & send email to rcarpenter@Intrinio.com.',
    notes: 'Lists Full-Time or Contract on HN Dec 2026.',
  },
];

async function main() {
  const removed = await prisma.prospect.deleteMany({
    where: { normalizedDomain: { in: ['microcom.ca', 'proofline.sh'] } },
  });
  if (removed.count > 0) {
    console.log(`Removed ${removed.count} full-time-only lead(s) from CRM.`);
  }

  for (const item of REMOTE_LEADS) {
    const normalizedDomain = normalizeDomain(item.officialWebsite);
    const slug = makeBrandSlug(item.businessName);

    const existing = await prisma.prospect.findUnique({
      where: { normalizedDomain },
    });

    if (existing) {
      console.log(`SKIP (already in CRM): ${item.businessName} (${normalizedDomain})`);
      continue;
    }

    const slugConflict = await prisma.prospectLink.findUnique({ where: { slug } });
    const finalSlug = slugConflict ? `${slug}2` : slug;

    const created = await prisma.prospect.create({
      data: {
        businessName: item.businessName,
        officialWebsite: item.officialWebsite,
        normalizedDomain,
        niche: item.niche,
        location: item.location,
        sourceUrl: item.sourceUrl,
        evidenceDate: item.evidenceDate,
        verifiedProblem: item.verifiedProblem,
        decisionMaker: item.decisionMaker,
        publicContactRoute: item.publicContactRoute,
        contactVerificationStatus: item.contactVerificationStatus,
        serviceOffer: item.serviceOffer,
        leadScore: item.leadScore,
        scoreBreakdownJson: JSON.stringify(item.scoreBreakdown),
        estimatedBudget: item.estimatedBudget,
        confidence: item.confidence,
        estimatedHours: item.estimatedHours,
        status: item.status,
        outreachEmailDraft: item.outreachEmailDraft,
        outreachFollowUpDraft: item.outreachFollowUpDraft,
        nextAction: item.nextAction,
        notes: item.notes,
        links: {
          create: {
            slug: finalSlug,
            targetPath: '/',
            channel: 'outreach',
          },
        },
        activities: {
          create: {
            type: 'created',
            summary: `Remote lead imported from ${item.contactVerificationStatus} (${item.leadScore}/100, ${item.status})`,
            channel: 'internal',
          },
        },
      },
    });
    console.log(`SEEDED #${created.id}: ${created.businessName} -> ${created.publicContactRoute} [/go/${finalSlug}]`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
