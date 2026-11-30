import type { Lead } from '@prisma/client';
import { prisma } from '@/lib/db';
import { sendEmail } from '@/lib/email/provider';
import { renderEmailTemplate } from '@/lib/email/templates';
import { redactEmail, validateWebhookUrl } from '@/lib/security/crypto';

export interface WorkflowCondition {
  field: 'projectType' | 'budgetRange' | 'campaignSource' | 'leadStatus';
  operator: 'equals' | 'contains' | 'not_equals';
  value: string;
}

export interface WorkflowAction {
  type:
    | 'send_acknowledgment_email'
    | 'notify_owner'
    | 'change_lead_status'
    | 'assign_priority'
    | 'add_tag'
    | 'send_webhook'
    | 'schedule_followup'
    | 'flag_manual_review';
  status?: string;
  priority?: string;
  tag?: string;
  webhookUrl?: string;
  hoursFromNow?: number;
}

export interface ActionExecutionResult {
  type: string;
  ok: boolean;
  detail?: string;
  transient?: boolean;
}

function parseJsonArray<T>(raw: string): T[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function evaluateConditions(
  conditions: WorkflowCondition[],
  lead: Lead
): boolean {
  if (conditions.length === 0) return true;
  return conditions.every((cond) => {
    let actual = '';
    if (cond.field === 'projectType') actual = lead.projectType;
    else if (cond.field === 'budgetRange') actual = lead.budgetRange || '';
    else if (cond.field === 'campaignSource') {
      actual = lead.lastTouchCampaign || lead.lastTouchSource || lead.firstTouchCampaign || '';
    } else if (cond.field === 'leadStatus') {
      actual = lead.status;
    }

    const expected = cond.value.toLowerCase();
    const actualLower = actual.toLowerCase();
    if (cond.operator === 'equals') return actualLower === expected;
    if (cond.operator === 'not_equals') return actualLower !== expected;
    if (cond.operator === 'contains') return actualLower.includes(expected);
    return false;
  });
}

function computeBackoffDate(attempt: number): Date {
  const minutes = Math.min(60, Math.pow(3, Math.max(0, attempt - 1)) * 1); // 1m, 3m, 9m...
  return new Date(Date.now() + minutes * 60 * 1000);
}

async function dispatchTemplateEmail(params: {
  lead: Lead;
  executionId: string;
  templateKey: string;
  recipientEmail: string;
  replyTo?: string;
  idempotencyKey: string;
}): Promise<ActionExecutionResult> {
  const existing = await prisma.emailDelivery.findUnique({
    where: { idempotencyKey: params.idempotencyKey },
  });

  if (existing && existing.status === 'sent') {
    return {
      type: params.templateKey,
      ok: true,
      detail: `Already sent (${existing.id})`,
    };
  }

  const template = await prisma.emailTemplate.findUnique({
    where: { key: params.templateKey },
  });

  if (!template || !template.enabled) {
    return {
      type: params.templateKey,
      ok: true,
      detail: `Template ${params.templateKey} disabled or missing (skipped)`,
    };
  }

  const rendered = renderEmailTemplate(template, {
    name: params.lead.name,
    email: params.lead.email,
    organization: params.lead.organization,
    projectType: params.lead.projectType,
    budgetRange: params.lead.budgetRange,
    timeline: params.lead.timeline,
    message: params.lead.message,
    submissionReference: params.lead.submissionReference,
    status: params.lead.status,
  });

  const delivery = existing
    ? await prisma.emailDelivery.update({
        where: { id: existing.id },
        data: { attempts: { increment: 1 }, status: 'pending' },
      })
    : await prisma.emailDelivery.create({
        data: {
          leadId: params.lead.id,
          executionId: params.executionId,
          templateKey: params.templateKey,
          recipientEmail: params.recipientEmail,
          subject: rendered.subject,
          provider: 'resend',
          idempotencyKey: params.idempotencyKey,
          status: 'pending',
          attempts: 1,
          maxAttempts: 3,
        },
      });

  const res = await sendEmail({
    to: params.recipientEmail,
    subject: rendered.subject,
    html: rendered.html,
    text: rendered.text,
    replyTo: params.replyTo,
  });

  if (res.ok) {
    await prisma.emailDelivery.update({
      where: { id: delivery.id },
      data: {
        status: 'sent',
        provider: res.provider,
        providerMessageId: res.messageId ?? null,
        sentAt: new Date(),
        errorMessage: null,
      },
    });
    await prisma.leadActivity.create({
      data: {
        leadId: params.lead.id,
        type: 'email_sent',
        summary: `Email sent (${params.templateKey}) to ${redactEmail(params.recipientEmail)}`,
      },
    });
    return { type: params.templateKey, ok: true, detail: `Sent via ${res.provider}` };
  }

  const canRetry = Boolean(res.transient && delivery.attempts < delivery.maxAttempts);
  const nextRetryAt = canRetry ? computeBackoffDate(delivery.attempts) : null;

  await prisma.emailDelivery.update({
    where: { id: delivery.id },
    data: {
      status: canRetry ? 'retrying' : 'failed',
      provider: res.provider,
      errorMessage: res.error ?? 'Unknown error',
      nextRetryAt,
    },
  });

  if (canRetry && nextRetryAt) {
    await prisma.outboxTask
      .create({
        data: {
          type: 'retry_email',
          payloadJson: JSON.stringify({ deliveryId: delivery.id }),
          idempotencyKey: `retry_email:${delivery.id}:attempt:${delivery.attempts + 1}`,
          status: 'pending',
          runAt: nextRetryAt,
          maxAttempts: delivery.maxAttempts,
        },
      })
      .catch(() => {});
  }

  await prisma.leadActivity.create({
    data: {
      leadId: params.lead.id,
      type: 'email_failed',
      summary: `Email delivery failed (${params.templateKey}): ${res.error || 'Unknown error'}`,
    },
  });

  return {
    type: params.templateKey,
    ok: false,
    detail: res.error,
    transient: res.transient,
  };
}

async function executeWorkflowAction(
  action: WorkflowAction,
  lead: Lead,
  executionId: string,
  workflowId: string
): Promise<ActionExecutionResult> {
  const settings = await prisma.siteSettings.findUnique({ where: { id: 'default' } });

  switch (action.type) {
    case 'send_acknowledgment_email':
      return dispatchTemplateEmail({
        lead,
        executionId,
        templateKey: 'visitor_acknowledgment',
        recipientEmail: lead.email,
        idempotencyKey: `email:ack:${workflowId}:${lead.id}`,
      });

    case 'notify_owner': {
      const ownerEmail =
        settings?.adminNotificationEmail?.trim() ||
        process.env.ADMIN_NOTIFICATION_EMAIL?.trim() ||
        '';
      if (!ownerEmail) {
        return {
          type: 'notify_owner',
          ok: false,
          detail: 'No ADMIN_NOTIFICATION_EMAIL configured',
          transient: false,
        };
      }
      return dispatchTemplateEmail({
        lead,
        executionId,
        templateKey: 'owner_notification',
        recipientEmail: ownerEmail,
        replyTo: lead.email,
        idempotencyKey: `email:owner:${workflowId}:${lead.id}`,
      });
    }

    case 'change_lead_status': {
      if (!action.status) {
        return { type: 'change_lead_status', ok: false, detail: 'Missing target status' };
      }
      await prisma.lead.update({
        where: { id: lead.id },
        data: { status: action.status },
      });
      await prisma.leadActivity.create({
        data: {
          leadId: lead.id,
          type: 'status_changed',
          summary: `Automation changed status to ${action.status}`,
        },
      });
      return { type: 'change_lead_status', ok: true, detail: `Status -> ${action.status}` };
    }

    case 'assign_priority': {
      if (!action.priority) {
        return { type: 'assign_priority', ok: false, detail: 'Missing target priority' };
      }
      await prisma.lead.update({
        where: { id: lead.id },
        data: { priority: action.priority },
      });
      await prisma.leadActivity.create({
        data: {
          leadId: lead.id,
          type: 'priority_changed',
          summary: `Automation set priority to ${action.priority}`,
        },
      });
      return { type: 'assign_priority', ok: true, detail: `Priority -> ${action.priority}` };
    }

    case 'add_tag': {
      if (!action.tag) {
        return { type: 'add_tag', ok: false, detail: 'Missing tag' };
      }
      const currentTags = parseJsonArray<string>(lead.tagsJson);
      if (!currentTags.includes(action.tag)) {
        const nextTags = [...currentTags, action.tag];
        await prisma.lead.update({
          where: { id: lead.id },
          data: { tagsJson: JSON.stringify(nextTags) },
        });
        await prisma.leadActivity.create({
          data: {
            leadId: lead.id,
            type: 'tag_added',
            summary: `Automation added tag "${action.tag}"`,
          },
        });
      }
      return { type: 'add_tag', ok: true, detail: `Tag: ${action.tag}` };
    }

    case 'schedule_followup': {
      const hours = action.hoursFromNow && action.hoursFromNow > 0 ? action.hoursFromNow : 48;
      const followUpAt = new Date(Date.now() + hours * 60 * 60 * 1000);
      await prisma.lead.update({
        where: { id: lead.id },
        data: { followUpAt },
      });
      await prisma.outboxTask
        .create({
          data: {
            type: 'followup_reminder',
            payloadJson: JSON.stringify({ leadId: lead.id }),
            idempotencyKey: `followup:${workflowId}:${lead.id}`,
            status: 'pending',
            runAt: followUpAt,
            maxAttempts: 2,
          },
        })
        .catch(() => {});
      await prisma.leadActivity.create({
        data: {
          leadId: lead.id,
          type: 'followup_scheduled',
          summary: `Follow-up scheduled for ${followUpAt.toISOString()}`,
        },
      });
      return { type: 'schedule_followup', ok: true, detail: `In ${hours}h` };
    }

    case 'flag_manual_review': {
      await prisma.lead.update({
        where: { id: lead.id },
        data: { needsManualReview: true },
      });
      return { type: 'flag_manual_review', ok: true, detail: 'Flagged for manual review' };
    }

    case 'send_webhook': {
      if (!action.webhookUrl) {
        return { type: 'send_webhook', ok: false, detail: 'Missing webhook URL' };
      }
      const check = validateWebhookUrl(action.webhookUrl);
      if (!check.valid) {
        return { type: 'send_webhook', ok: false, detail: check.reason || 'Unsafe URL' };
      }

      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);
        const res = await fetch(action.webhookUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Portfolio-Event': 'lead.automation',
            'X-Idempotency-Key': `${executionId}:webhook`,
          },
          body: JSON.stringify({
            event: 'lead.automation',
            submissionReference: lead.submissionReference,
            projectType: lead.projectType,
            budgetRange: lead.budgetRange,
            status: lead.status,
            priority: lead.priority,
            createdAt: lead.createdAt.toISOString(),
          }),
          signal: controller.signal,
        });
        clearTimeout(timer);

        if (!res.ok) {
          return {
            type: 'send_webhook',
            ok: false,
            detail: `Webhook HTTP ${res.status}`,
            transient: res.status >= 500 || res.status === 429,
          };
        }
        return { type: 'send_webhook', ok: true, detail: `HTTP ${res.status}` };
      } catch (err) {
        return {
          type: 'send_webhook',
          ok: false,
          detail: err instanceof Error ? err.message : 'Webhook request failed',
          transient: true,
        };
      }
    }

    default:
      return { type: String(action.type), ok: false, detail: 'Unknown action type' };
  }
}

export async function runSingleWorkflow(
  workflowId: string,
  lead: Lead,
  triggerEvent: string,
  idempotencyKey: string
) {
  const existingExec = await prisma.automationExecution.findUnique({
    where: { idempotencyKey },
  });
  if (existingExec && existingExec.status === 'succeeded') {
    return existingExec;
  }

  const workflow = await prisma.automationWorkflow.findUnique({
    where: { id: workflowId },
  });
  if (!workflow) return null;

  const execution = existingExec
    ? await prisma.automationExecution.update({
        where: { id: existingExec.id },
        data: {
          status: 'running',
          attempts: { increment: 1 },
          startedAt: new Date(),
        },
      })
    : await prisma.automationExecution.create({
        data: {
          workflowId: workflow.id,
          leadId: lead.id,
          triggerEvent,
          idempotencyKey,
          status: 'running',
          attempts: 1,
          maxAttempts: workflow.maxRetries,
          startedAt: new Date(),
        },
      });

  const actions = parseJsonArray<WorkflowAction>(workflow.actionsJson);
  const results: ActionExecutionResult[] = [];
  let hasFailure = false;
  let hasTransient = false;

  for (const action of actions) {
    const result = await executeWorkflowAction(action, lead, execution.id, workflow.id);
    results.push(result);
    if (!result.ok) {
      hasFailure = true;
      if (result.transient) hasTransient = true;
    }
  }

  const canRetry = hasFailure && hasTransient && execution.attempts < execution.maxAttempts;
  const finalStatus = !hasFailure ? 'succeeded' : canRetry ? 'retrying' : 'failed';
  const nextRetryAt = canRetry ? computeBackoffDate(execution.attempts) : null;
  const errorSummary = results
    .filter((r) => !r.ok)
    .map((r) => `${r.type}: ${r.detail || 'failed'}`)
    .join('; ');

  const updatedExecution = await prisma.automationExecution.update({
    where: { id: execution.id },
    data: {
      status: finalStatus,
      actionResultsJson: JSON.stringify(results),
      errorMessage: errorSummary || null,
      nextRetryAt,
      completedAt: new Date(),
    },
  });

  await prisma.automationWorkflow.update({
    where: { id: workflow.id },
    data: {
      lastRunAt: new Date(),
      lastStatus: finalStatus,
      ...(finalStatus === 'succeeded' ? { successCount: { increment: 1 } } : {}),
      ...(finalStatus === 'failed' ? { failureCount: { increment: 1 } } : {}),
    },
  });

  if (canRetry && nextRetryAt) {
    await prisma.outboxTask
      .create({
        data: {
          type: 'run_execution',
          payloadJson: JSON.stringify({ executionId: execution.id }),
          idempotencyKey: `retry_exec:${execution.id}:attempt:${execution.attempts + 1}`,
          status: 'pending',
          runAt: nextRetryAt,
          maxAttempts: execution.maxAttempts,
        },
      })
      .catch(() => {});
  }

  return updatedExecution;
}

export async function triggerAutomationsForLead(
  triggerEvent: 'contact_submitted' | 'lead_status_changed' | 'followup_due',
  lead: Lead,
  idempotencySuffix?: string
) {
  const settings = await prisma.siteSettings.findUnique({ where: { id: 'default' } });
  if (settings && !settings.automationEnabled) {
    return [];
  }

  const workflows = await prisma.automationWorkflow.findMany({
    where: { triggerEvent, enabled: true },
    orderBy: { createdAt: 'asc' },
  });

  const executions = [];
  for (const wf of workflows) {
    const conditions = parseJsonArray<WorkflowCondition>(wf.conditionsJson);
    if (!evaluateConditions(conditions, lead)) {
      continue;
    }

    const key = `exec:${wf.id}:${lead.id}:${triggerEvent}:${idempotencySuffix || 'once'}`;
    const exec = await runSingleWorkflow(wf.id, lead, triggerEvent, key);
    if (exec) executions.push(exec);
  }

  return executions;
}

export async function retryExecutionById(executionId: string) {
  const execution = await prisma.automationExecution.findUnique({
    where: { id: executionId },
    include: { lead: true },
  });
  if (!execution || !execution.lead) {
    throw new Error('Execution or associated lead not found');
  }
  return runSingleWorkflow(
    execution.workflowId,
    execution.lead,
    execution.triggerEvent,
    execution.idempotencyKey
  );
}

export async function processOutboxTasks(limit = 10): Promise<{ processed: number; failed: number }> {
  const now = new Date();
  const dueTasks = await prisma.outboxTask.findMany({
    where: {
      status: 'pending',
      runAt: { lte: now },
    },
    orderBy: { runAt: 'asc' },
    take: limit,
  });

  let processed = 0;
  let failed = 0;

  for (const task of dueTasks) {
    await prisma.outboxTask.update({
      where: { id: task.id },
      data: { status: 'processing', lockedAt: new Date(), attempts: { increment: 1 } },
    });

    try {
      const payload = JSON.parse(task.payloadJson) as Record<string, string>;

      if (task.type === 'run_execution' && payload.executionId) {
        await retryExecutionById(payload.executionId);
      } else if (task.type === 'retry_email' && payload.deliveryId) {
        const delivery = await prisma.emailDelivery.findUnique({
          where: { id: payload.deliveryId },
          include: { lead: true },
        });
        if (delivery && delivery.lead && delivery.status !== 'sent') {
          await dispatchTemplateEmail({
            lead: delivery.lead,
            executionId: delivery.executionId || 'retry',
            templateKey: delivery.templateKey,
            recipientEmail: delivery.recipientEmail,
            idempotencyKey: delivery.idempotencyKey,
          });
        }
      } else if (task.type === 'followup_reminder' && payload.leadId) {
        const lead = await prisma.lead.findUnique({ where: { id: payload.leadId } });
        if (lead && !lead.archivedAt && !['Converted', 'Lost', 'Archived'].includes(lead.status)) {
          const settings = await prisma.siteSettings.findUnique({ where: { id: 'default' } });
          const ownerEmail =
            settings?.adminNotificationEmail?.trim() ||
            process.env.ADMIN_NOTIFICATION_EMAIL?.trim();
          if (ownerEmail) {
            await dispatchTemplateEmail({
              lead,
              executionId: `followup_${task.id}`,
              templateKey: 'followup_reminder',
              recipientEmail: ownerEmail,
              idempotencyKey: `email:followup:${lead.id}:${task.id}`,
            });
          }
        }
      }

      await prisma.outboxTask.update({
        where: { id: task.id },
        data: { status: 'completed', completedAt: new Date(), lastError: null },
      });
      processed += 1;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Task failed';
      await prisma.outboxTask.update({
        where: { id: task.id },
        data: { status: 'failed', lastError: msg },
      });
      failed += 1;
    }
  }

  return { processed, failed };
}
