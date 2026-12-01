import { prisma } from '@/lib/db';

interface BrandedEmailOptions {
  eyebrow: string;
  accentColor?: string;
  headline: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaHref?: string;
  footerNote?: string;
}

/**
 * Wraps email body HTML in a table-based Cosmic Luxury branded layout
 * compatible with Gmail, Apple Mail, and Outlook.
 */
function wrapBrandedEmail({
  eyebrow,
  accentColor = '#FFAA91',
  headline,
  bodyHtml,
  ctaLabel = 'Explore Portfolio',
  ctaHref = 'https://mohitlakhara.vercel.app',
  footerNote = 'Sent from Mohit Lakhara Portfolio · Jaipur, India',
}: BrandedEmailOptions): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /></head>
<body style="margin:0; padding:0; background-color:#090D22; color:#EAE9FF; font-family:'Hanken Grotesk',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#090D22; padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px; background-color:#151B3B; border:1px solid #2A3264; border-radius:16px; overflow:hidden;">
          <!-- Top Gradient Accent Bar -->
          <tr>
            <td style="height:4px; background:linear-gradient(90deg,#FFAA91 0%,#7279F7 55%,#91C9FF 100%); font-size:0; line-height:0;">&nbsp;</td>
          </tr>

          <!-- Brand Header -->
          <tr>
            <td style="padding:28px 32px 20px; border-bottom:1px solid #252C59;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="left" style="vertical-align:middle;">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td style="vertical-align:middle; padding-right:10px;">
                          <a href="https://mohitlakhara.vercel.app" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">
                            <img src="https://res.cloudinary.com/dhjkbcdfm/image/upload/f_png,q_auto,w_128/portfolio_2026/Logo-transparent" alt="DEV × MOHIT" width="32" height="32" style="display:block; width:32px; height:32px; border:0; outline:none;" />
                          </a>
                        </td>
                        <td style="vertical-align:middle;">
                          <span style="display:inline-block; padding:6px 12px; border-radius:999px; background-color:#090D22; border:1px solid #353F7E; font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace; font-size:11px; font-weight:700; letter-spacing:0.14em; color:#FFAA91; text-transform:uppercase;">
                            DEV &times; MOHIT
                          </span>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td align="right" style="vertical-align:middle; font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace; font-size:11px; letter-spacing:0.1em; color:#A0A8C8; text-transform:uppercase;">
                    Full Stack &amp; UI/UX
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td style="padding:32px;">
              <p style="margin:0 0 10px; font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace; font-size:11px; font-weight:600; letter-spacing:0.16em; text-transform:uppercase; color:${accentColor};">
                ${eyebrow}
              </p>
              <h1 style="margin:0 0 18px; font-size:24px; line-height:1.25; font-weight:700; color:#FFFFFF;">
                ${headline}
              </h1>

              ${bodyHtml}

              ${
                ctaHref
                  ? `<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-top:28px;">
                <tr>
                  <td style="border-radius:999px; background-color:#FFAA91;">
                    <a href="${ctaHref}" target="_blank" rel="noopener noreferrer" style="display:inline-block; padding:12px 24px; font-size:14px; font-weight:700; color:#090D22; text-decoration:none; letter-spacing:0.02em;">
                      ${ctaLabel} &rarr;
                    </a>
                  </td>
                </tr>
              </table>`
                  : ''
              }
            </td>
          </tr>

          <!-- Branded Footer -->
          <tr>
            <td style="padding:22px 32px; background-color:#0D122C; border-top:1px solid #252C59;">
              <p style="margin:0 0 8px; font-size:13px; font-weight:600; color:#EAE9FF;">
                Mohit Lakhara &middot; Full Stack &amp; UI/UX Engineer
              </p>
              <p style="margin:0 0 10px; font-size:12px; color:#A0A8C8;">
                <a href="mailto:dev@mohitlakhara.pro" style="color:#91C9FF; text-decoration:none;">dev@mohitlakhara.pro</a>
                &nbsp;&middot;&nbsp;
                <a href="https://mohitlakhara.vercel.app" style="color:#91C9FF; text-decoration:none;">mohitlakhara.vercel.app</a>
                &nbsp;&middot;&nbsp;
                <a href="https://github.com/dev-x-mohit" style="color:#C9B9FF; text-decoration:none;">GitHub</a>
                &nbsp;&middot;&nbsp;
                <a href="https://linkedin.com/in/dev-x-mohit" style="color:#C9B9FF; text-decoration:none;">LinkedIn</a>
              </p>
              <p style="margin:0; font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace; font-size:11px; color:#6E779C;">
                ${footerNote}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export const DEFAULT_EMAIL_TEMPLATES = [
  {
    key: 'visitor_acknowledgment',
    name: 'Visitor Inquiry Acknowledgment',
    subject: 'Inquiry received ({{submissionReference}}) — Mohit Lakhara',
    bodyHtml: wrapBrandedEmail({
      eyebrow: 'INQUIRY RECEIVED · {{submissionReference}}',
      accentColor: '#FFAA91',
      headline: 'Thanks for reaching out, {{name}}.',
      bodyHtml: `<p style="margin:0 0 18px; font-size:15px; line-height:1.65; color:#C8CEE8;">
  I&rsquo;ve received your inquiry regarding <strong style="color:#FFFFFF;">{{projectType}}</strong> and will review the details personally. You can expect a reply within <strong style="color:#91C9FF;">24 hours</strong>.
</p>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:20px 0; background-color:#090D22; border:1px solid #2A3264; border-left:3px solid #7279F7; border-radius:10px;">
  <tr>
    <td style="padding:18px 20px;">
      <p style="margin:0 0 8px; font-family:'JetBrains Mono',ui-monospace,monospace; font-size:11px; letter-spacing:0.12em; text-transform:uppercase; color:#91C9FF;">
        Your Submitted Brief
      </p>
      <p style="margin:0; font-size:14px; line-height:1.6; color:#EAE9FF; white-space:pre-wrap;">{{message}}</p>
    </td>
  </tr>
</table>
<p style="margin:0; font-size:13px; color:#A0A8C8;">
  Need to add more context? Simply reply directly to this email.
</p>`,
      ctaLabel: 'View Selected Work',
      ctaHref: 'https://mohitlakhara.vercel.app/projects',
      footerNote: 'Reference {{submissionReference}} · Replies within 24 hours',
    }),
    bodyText: `Reference: {{submissionReference}}

Thanks for reaching out, {{name}}.

I've received your inquiry regarding {{projectType}} and will review the details personally. You can expect a reply within 24 hours.

Your message:
{{message}}

Best regards,
Mohit Lakhara
Full Stack & UI/UX Engineer
dev@mohitlakhara.pro · https://mohitlakhara.vercel.app`,
    enabled: true,
  },
  {
    key: 'owner_notification',
    name: 'New Lead Owner Notification',
    subject: '[New Lead] {{name}} — {{projectType}} ({{submissionReference}})',
    bodyHtml: wrapBrandedEmail({
      eyebrow: 'NEW PORTFOLIO LEAD · {{submissionReference}}',
      accentColor: '#91C9FF',
      headline: '{{name}} ({{email}})',
      bodyHtml: `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px; background-color:#090D22; border:1px solid #2A3264; border-radius:10px;">
  <tr>
    <td style="padding:16px 20px;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size:14px; color:#EAE9FF;">
        <tr><td style="padding:6px 0; color:#A0A8C8; width:130px;">Project Type</td><td style="padding:6px 0; font-weight:600; color:#FFAA91;">{{projectType}}</td></tr>
        <tr><td style="padding:6px 0; color:#A0A8C8;">Organization</td><td style="padding:6px 0;">{{organization}}</td></tr>
        <tr><td style="padding:6px 0; color:#A0A8C8;">Budget</td><td style="padding:6px 0;">{{budgetRange}}</td></tr>
        <tr><td style="padding:6px 0; color:#A0A8C8;">Timeline</td><td style="padding:6px 0;">{{timeline}}</td></tr>
      </table>
    </td>
  </tr>
</table>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#090D22; border:1px solid #2A3264; border-left:3px solid #FFAA91; border-radius:10px;">
  <tr>
    <td style="padding:18px 20px;">
      <p style="margin:0 0 8px; font-family:'JetBrains Mono',ui-monospace,monospace; font-size:11px; letter-spacing:0.12em; text-transform:uppercase; color:#FFAA91;">
        Inquiry Message
      </p>
      <p style="margin:0; font-size:14px; line-height:1.6; color:#EAE9FF; white-space:pre-wrap;">{{message}}</p>
    </td>
  </tr>
</table>`,
      ctaLabel: 'Open Leads CRM',
      ctaHref: 'https://mohitlakhara.vercel.app/admin/leads',
      footerNote: 'Portfolio Intelligence · Lead Alert',
    }),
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
    bodyHtml: wrapBrandedEmail({
      eyebrow: 'FOLLOW-UP REMINDER · {{submissionReference}}',
      accentColor: '#C9B9FF',
      headline: 'Time to follow up with {{name}}',
      bodyHtml: `<p style="margin:0 0 16px; font-size:15px; line-height:1.65; color:#C8CEE8;">
  Scheduled 48-hour follow-up reminder for <strong style="color:#FFFFFF;">{{name}}</strong> regarding <strong style="color:#91C9FF;">{{projectType}}</strong>.
</p>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#090D22; border:1px solid #2A3264; border-left:3px solid #C9B9FF; border-radius:10px;">
  <tr>
    <td style="padding:16px 20px; font-size:14px; color:#EAE9FF;">
      <p style="margin:0 0 6px;"><span style="color:#A0A8C8;">Reference:</span> <strong>{{submissionReference}}</strong></p>
      <p style="margin:0;"><span style="color:#A0A8C8;">Email:</span> <a href="mailto:{{email}}" style="color:#91C9FF; text-decoration:none;">{{email}}</a></p>
    </td>
  </tr>
</table>`,
      ctaLabel: 'Review Lead in CRM',
      ctaHref: 'https://mohitlakhara.vercel.app/admin/leads',
      footerNote: 'Portfolio Intelligence · Automated Follow-Up',
    }),
    bodyText: `Follow-up reminder for {{name}} ({{email}})
Reference: {{submissionReference}}
Project Type: {{projectType}}`,
    enabled: true,
  },
  {
    key: 'lead_status_update',
    name: 'Lead Status Update',
    subject: 'Update on your inquiry ({{submissionReference}})',
    bodyHtml: wrapBrandedEmail({
      eyebrow: 'STATUS UPDATE · {{submissionReference}}',
      accentColor: '#91C9FF',
      headline: 'Hi {{name}},',
      bodyHtml: `<p style="margin:0 0 18px; font-size:15px; line-height:1.65; color:#C8CEE8;">
  Your inquiry for <strong style="color:#FFFFFF;">{{projectType}}</strong> has been updated to:
</p>
<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 18px;">
  <tr>
    <td style="padding:10px 18px; border-radius:10px; background-color:#090D22; border:1px solid #7279F7; font-family:'JetBrains Mono',ui-monospace,monospace; font-size:13px; font-weight:700; color:#FFAA91; text-transform:uppercase; letter-spacing:0.08em;">
      {{status}}
    </td>
  </tr>
</table>
<p style="margin:0; font-size:14px; line-height:1.6; color:#A0A8C8;">
  If you have any questions or updates on your timeline, feel free to reply directly to this email.
</p>`,
      ctaLabel: 'Visit Portfolio',
      ctaHref: 'https://mohitlakhara.vercel.app',
      footerNote: 'Reference {{submissionReference}} · Mohit Lakhara',
    }),
    bodyText: `Hi {{name}},
Your inquiry ({{submissionReference}}) for {{projectType}} is now in status: {{status}}.

Best regards,
Mohit Lakhara
dev@mohitlakhara.pro`,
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
