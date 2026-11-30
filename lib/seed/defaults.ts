import { prisma } from '@/lib/db';

export const DEFAULT_EMAIL_TEMPLATES = [
  {
    key: 'visitor_acknowledgment',
    name: 'Visitor Inquiry Acknowledgment',
    subject: 'Inquiry received ({{submissionReference}}) — Mohit Lakhara',
    bodyHtml: `<div style="font-family: 'Hanken Grotesk', system-ui, sans-serif; background:#090D22; color:#EAE9FF; padding:32px; border-radius:12px;">
  <p style="font-family: monospace; font-size:12px; color:#FFAA91; text-transform:uppercase; letter-spacing:0.15em;">[ {{submissionReference}} ]</p>
  <h2 style="margin:8px 0 16px; color:#FFFFFF;">Thanks for reaching out, {{name}}.</h2>
  <p style="color:#A0A8C8; line-height:1.6;">I've received your inquiry regarding <strong style="color:#EAE9FF;">{{projectType}}</strong> and will review the details shortly. You can expect a personal response within 24 hours.</p>
  <div style="margin:24px 0; padding:16px; background:#151B3B; border-left:3px solid #7279F7; border-radius:6px;">
    <p style="margin:0 0 6px; font-size:12px; color:#91C9FF; text-transform:uppercase;">Your message</p>
    <p style="margin:0; color:#EAE9FF; white-space:pre-wrap;">{{message}}</p>
  </div>
  <p style="color:#A0A8C8; font-size:13px;">Best regards,<br/>Mohit Lakhara<br/>Full Stack &amp; UI/UX Engineer</p>
</div>`,
    bodyText: `Reference: {{submissionReference}}

Thanks for reaching out, {{name}}.

I've received your inquiry regarding {{projectType}} and will review the details shortly. You can expect a personal response within 24 hours.

Your message:
{{message}}

Best regards,
Mohit Lakhara
Full Stack & UI/UX Engineer`,
    enabled: true,
  },
  {
    key: 'owner_notification',
    name: 'New Lead Owner Notification',
    subject: '[New Lead] {{name}} — {{projectType}} ({{submissionReference}})',
    bodyHtml: `<div style="font-family: 'Hanken Grotesk', system-ui, sans-serif; background:#090D22; color:#EAE9FF; padding:32px; border-radius:12px;">
  <p style="font-family: monospace; font-size:12px; color:#91C9FF; text-transform:uppercase; letter-spacing:0.15em;">NEW PORTFOLIO LEAD · {{submissionReference}}</p>
  <h2 style="margin:8px 0 16px; color:#FFFFFF;">{{name}} ({{email}})</h2>
  <table style="width:100%; border-collapse:collapse; margin-bottom:20px; color:#EAE9FF; font-size:14px;">
    <tr><td style="padding:6px 0; color:#A0A8C8;">Project Type</td><td>{{projectType}}</td></tr>
    <tr><td style="padding:6px 0; color:#A0A8C8;">Organization</td><td>{{organization}}</td></tr>
    <tr><td style="padding:6px 0; color:#A0A8C8;">Budget</td><td>{{budgetRange}}</td></tr>
    <tr><td style="padding:6px 0; color:#A0A8C8;">Timeline</td><td>{{timeline}}</td></tr>
  </table>
  <div style="padding:16px; background:#151B3B; border-left:3px solid #FFAA91; border-radius:6px;">
    <p style="margin:0; color:#EAE9FF; white-space:pre-wrap;">{{message}}</p>
  </div>
</div>`,
    bodyText: `New Portfolio Lead ({{submissionReference}})
Name: {{name}}
Email: {{email}}
Project Type: {{projectType}}
Organization: {{organization}}
Budget: {{budgetRange}}
Timeline: {{timeline}}

Message:
{{message}}`,
    enabled: true,
  },
  {
    key: 'followup_reminder',
    name: 'Follow-Up Reminder',
    subject: 'Follow-up reminder: {{name}} ({{submissionReference}})',
    bodyHtml: `<div style="font-family: 'Hanken Grotesk', system-ui, sans-serif; background:#090D22; color:#EAE9FF; padding:32px; border-radius:12px;">
  <p style="font-family: monospace; font-size:12px; color:#C9B9FF; text-transform:uppercase;">FOLLOW-UP REMINDER</p>
  <h2 style="margin:8px 0 16px; color:#FFFFFF;">Time to follow up with {{name}}</h2>
  <p style="color:#A0A8C8;">Lead reference: <strong style="color:#EAE9FF;">{{submissionReference}}</strong> · Project: {{projectType}}</p>
  <p style="color:#A0A8C8;">Email: {{email}}</p>
</div>`,
    bodyText: `Follow-up reminder for {{name}} ({{email}})
Reference: {{submissionReference}}
Project Type: {{projectType}}`,
    enabled: true,
  },
  {
    key: 'lead_status_update',
    name: 'Lead Status Update',
    subject: 'Update on your inquiry ({{submissionReference}})',
    bodyHtml: `<div style="font-family: 'Hanken Grotesk', system-ui, sans-serif; background:#090D22; color:#EAE9FF; padding:32px; border-radius:12px;">
  <p style="font-family: monospace; font-size:12px; color:#91C9FF; text-transform:uppercase;">STATUS UPDATE · {{submissionReference}}</p>
  <h2 style="margin:8px 0 16px; color:#FFFFFF;">Hi {{name}},</h2>
  <p style="color:#A0A8C8;">Your inquiry for <strong style="color:#EAE9FF;">{{projectType}}</strong> has been updated to status: <strong style="color:#FFAA91;">{{status}}</strong>.</p>
</div>`,
    bodyText: `Hi {{name}},
Your inquiry ({{submissionReference}}) for {{projectType}} is now in status: {{status}}.`,
    enabled: false,
  },
];

export async function ensureSystemDefaults(): Promise<void> {
  await prisma.siteSettings.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      adminNotificationEmail: process.env.ADMIN_NOTIFICATION_EMAIL || '',
      ownerName: 'Mohit Lakhara',
      analyticsRetentionDays: 180,
      consentMode: 'implied',
      respectDnt: true,
      excludeAdminTraffic: true,
      excludedPathsJson: JSON.stringify(['/admin']),
      automationEnabled: true,
      timezone: 'Asia/Kolkata',
    },
  });

  for (const tpl of DEFAULT_EMAIL_TEMPLATES) {
    await prisma.emailTemplate.upsert({
      where: { key: tpl.key },
      update: {},
      create: tpl,
    });
  }

  const existingDefaultWorkflow = await prisma.automationWorkflow.findFirst({
    where: { isSystemDefault: true },
  });

  if (!existingDefaultWorkflow) {
    await prisma.automationWorkflow.create({
      data: {
        name: 'Default Contact Intake & Notification',
        description:
          'Sends visitor acknowledgment email, notifies portfolio owner, and schedules a 48h follow-up reminder.',
        triggerEvent: 'contact_submitted',
        conditionsJson: JSON.stringify([]),
        actionsJson: JSON.stringify([
          { type: 'send_acknowledgment_email' },
          { type: 'notify_owner' },
          { type: 'schedule_followup', hoursFromNow: 48 },
        ]),
        enabled: true,
        maxRetries: 3,
        isSystemDefault: true,
      },
    });
  }
}
