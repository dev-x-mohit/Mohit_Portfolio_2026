import { prisma } from '@/lib/db';
import {
  generateRandomToken,
  generateSubmissionReference,
  sanitizeTextInput,
} from '@/lib/security/crypto';
import { ensureSystemDefaults } from '@/lib/seed/defaults';
import { triggerAutomationsForLead } from '@/lib/automation/engine';
import type { ContactSubmissionInput } from './schema';

export interface LeadCreationResult {
  lead: {
    id: string;
    submissionReference: string;
    status: string;
    createdAt: Date;
  };
  deduplicated: boolean;
  automationSummary: {
    triggered: number;
    succeeded: number;
    failedOrPending: number;
  };
}

export async function createLeadFromSubmission(
  input: ContactSubmissionInput
): Promise<LeadCreationResult> {
  await ensureSystemDefaults();

  const idempotencyKey =
    input.idempotencyKey || `sub_${generateRandomToken(12)}`;

  // 1. Exact idempotency key check
  const existingByKey = await prisma.lead.findUnique({
    where: { idempotencyKey },
    select: {
      id: true,
      submissionReference: true,
      status: true,
      createdAt: true,
    },
  });

  if (existingByKey) {
    return {
      lead: existingByKey,
      deduplicated: true,
      automationSummary: { triggered: 0, succeeded: 0, failedOrPending: 0 },
    };
  }

  const normalizedEmail = input.email.trim().toLowerCase();
  const cleanName = sanitizeTextInput(input.name, 120);
  const cleanMessage = sanitizeTextInput(input.message, 5000);
  const cleanOrg = input.organization ? sanitizeTextInput(input.organization, 160) : null;

  // 2. Recent duplicate submission policy (same email + identical message within 10 minutes)
  const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
  const recentDuplicate = await prisma.lead.findFirst({
    where: {
      email: normalizedEmail,
      message: cleanMessage,
      createdAt: { gte: tenMinutesAgo },
      archivedAt: null,
    },
    select: {
      id: true,
      submissionReference: true,
      status: true,
      createdAt: true,
    },
  });

  if (recentDuplicate) {
    return {
      lead: recentDuplicate,
      deduplicated: true,
      automationSummary: { triggered: 0, succeeded: 0, failedOrPending: 0 },
    };
  }

  // 3. Resolve optional first-party analytics session link
  let validSessionId: string | null = null;
  let sessionMeta: {
    landingPage?: string;
    referrerCategory?: string;
    utmSource?: string | null;
    utmCampaign?: string | null;
  } = {};

  if (input.attribution?.sessionId) {
    const session = await prisma.analyticsSession.findUnique({
      where: { id: input.attribution.sessionId },
      select: {
        id: true,
        landingPage: true,
        referrerCategory: true,
        utmSource: true,
        utmCampaign: true,
      },
    });
    if (session) {
      validSessionId = session.id;
      sessionMeta = session;
    }
  }

  const submissionReference = generateSubmissionReference();

  // 4. Transactional lead + initial activity creation
  const createdLead = await prisma.$transaction(async (tx) => {
    const lead = await tx.lead.create({
      data: {
        submissionReference,
        idempotencyKey,
        name: cleanName,
        email: normalizedEmail,
        organization: cleanOrg,
        projectType: sanitizeTextInput(input.projectType, 80),
        budgetRange: input.budgetRange ? sanitizeTextInput(input.budgetRange, 80) : null,
        timeline: input.timeline ? sanitizeTextInput(input.timeline, 80) : null,
        message: cleanMessage,
        preferredContactMethod: input.preferredContactMethod
          ? sanitizeTextInput(input.preferredContactMethod, 60)
          : null,
        privacyAcknowledged: true,
        privacyAcknowledgedAt: new Date(),
        status: 'New',
        priority: 'Medium',
        tagsJson: '[]',
        analyticsSessionId: validSessionId,
        firstTouchSource: input.attribution?.firstTouchSource ?? sessionMeta.utmSource ?? null,
        firstTouchCampaign: input.attribution?.firstTouchCampaign ?? sessionMeta.utmCampaign ?? null,
        lastTouchSource: input.attribution?.lastTouchSource ?? sessionMeta.utmSource ?? null,
        lastTouchCampaign: input.attribution?.lastTouchCampaign ?? sessionMeta.utmCampaign ?? null,
        landingPage: input.attribution?.landingPage ?? sessionMeta.landingPage ?? null,
        referrerCategory: sessionMeta.referrerCategory ?? null,
        sourcePage: input.attribution?.sourcePage ?? '/contact',
      },
    });

    await tx.leadActivity.create({
      data: {
        leadId: lead.id,
        type: 'submitted',
        summary: `Inquiry submitted (${submissionReference}) for ${lead.projectType}`,
        actorType: 'visitor',
      },
    });

    return lead;
  });

  // 5. Execute automation workflows (failures are recorded without rolling back lead)
  const executions = await triggerAutomationsForLead(
    'contact_submitted',
    createdLead,
    createdLead.id
  );

  const succeeded = executions.filter((e) => e.status === 'succeeded').length;
  const failedOrPending = executions.length - succeeded;

  return {
    lead: {
      id: createdLead.id,
      submissionReference: createdLead.submissionReference,
      status: createdLead.status,
      createdAt: createdLead.createdAt,
    },
    deduplicated: false,
    automationSummary: {
      triggered: executions.length,
      succeeded,
      failedOrPending,
    },
  };
}
