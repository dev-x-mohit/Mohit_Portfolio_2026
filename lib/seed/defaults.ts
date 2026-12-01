import { prisma } from '@/lib/db';

interface BrandedEmailOptions {
  title: string;
  preheader: string;
  headlineHtml: string;
  leadHtml: string;
  sectionsHtml?: string;
  ctaNoteHtml?: string;
  ctaLabel?: string;
  ctaHref?: string;
  footerRef?: string;
}

/**
 * Wraps email content in a responsive, table-based Cosmic Luxury layout
 * compatible with Gmail, Apple Mail, and Outlook (including MSO).
 */
function wrapBrandedEmail({
  title,
  preheader,
  headlineHtml,
  leadHtml,
  sectionsHtml = '',
  ctaNoteHtml,
  ctaLabel = 'Explore Portfolio',
  ctaHref = 'https://mohitlakhara.vercel.app',
  footerRef = 'Reference: {{submissionReference}}',
}: BrandedEmailOptions): string {
  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <meta name="x-apple-disable-message-reformatting" />
  <meta name="format-detection" content="telephone=no, date=no, address=no, email=no" />
  <meta name="color-scheme" content="dark light" />
  <meta name="supported-color-schemes" content="dark light" />
  <title>${title}</title>
  <!--[if mso]>
  <noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript>
  <style>table,td,a{font-family:Arial,Helvetica,sans-serif !important;}</style>
  <![endif]-->
  <style>
    html, body { margin:0 !important; padding:0 !important; width:100% !important; }
    * { -ms-text-size-adjust:100%; -webkit-text-size-adjust:100%; }
    table, td { mso-table-lspace:0pt; mso-table-rspace:0pt; border-collapse:collapse; }
    img { -ms-interpolation-mode:bicubic; border:0; outline:none; text-decoration:none; display:block; }
    a { text-decoration:none; }
    a[x-apple-data-detectors] { color:inherit !important; text-decoration:none !important; }
    u + #body a { color:inherit; text-decoration:none; }

    /* Desktop / large screens: wide card, tight side padding */
    .container { width:680px; max-width:680px; }
    .px { padding-left:28px !important; padding-right:28px !important; }
    .btn a:hover { opacity:.88; }

    @media only screen and (min-width:1100px) {
      .container { width:720px !important; max-width:720px !important; }
      .h1 { font-size:34px !important; }
      .lead { font-size:18px !important; }
    }

    /* Phones: card fills the screen edge to edge */
    @media only screen and (max-width:700px) {
      .container { width:100% !important; max-width:100% !important; border-radius:0 !important; border-left:0 !important; border-right:0 !important; }
      .outer-pad { padding:0 !important; }
      .px { padding-left:16px !important; padding-right:16px !important; }
      .h1 { font-size:26px !important; }
      .btn-full { width:100% !important; }
      .btn-full a { display:block !important; text-align:center !important; }
    }
  </style>
</head>
<body id="body" style="margin:0; padding:0; background-color:#070A1C; color:#EAE9FF; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif; -webkit-font-smoothing:antialiased;">

  <!-- Preheader -->
  <div style="display:none; font-size:1px; line-height:1px; max-height:0; max-width:0; opacity:0; overflow:hidden; mso-hide:all;">
    ${preheader}
    &#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;
  </div>

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#070A1C" style="background-color:#070A1C;">
    <tr>
      <td align="center" class="outer-pad" style="padding:24px 8px;">

        <table role="presentation" class="container" cellspacing="0" cellpadding="0" border="0" width="680" bgcolor="#121734" style="width:680px; max-width:680px; background-color:#121734; border:1px solid #2A3264; border-radius:16px; overflow:hidden;">

          <!-- Accent bar -->
          <tr>
            <td height="4" bgcolor="#7279F7" style="height:4px; line-height:4px; font-size:0; background-color:#7279F7; background-image:linear-gradient(90deg,#FFAA91 0%,#7279F7 55%,#91C9FF 100%);">&nbsp;</td>
          </tr>

          <!-- Logo -->
          <tr>
            <td class="px" align="left" style="padding:24px 28px 8px;">
              <a href="https://mohitlakhara.vercel.app" target="_blank" rel="noopener noreferrer">
                <img src="https://res.cloudinary.com/dhjkbcdfm/image/upload/f_png,q_auto,w_256/portfolio_2026/Logo-transparent" alt="DEV &times; MOHIT" width="56" height="56" style="width:56px; height:56px;" />
              </a>
            </td>
          </tr>

          <!-- Heading + intro -->
          <tr>
            <td class="px" style="padding:12px 28px 4px;">
              <h1 class="h1" style="margin:0 0 14px; font-size:30px; line-height:1.25; font-weight:800; color:#FFFFFF;">
                ${headlineHtml}
              </h1>
              <p class="lead" style="margin:0; font-size:17px; line-height:1.7; color:#D5DAF0;">
                ${leadHtml}
              </p>
            </td>
          </tr>

          ${sectionsHtml}

          <!-- Reply note + CTA -->
          <tr>
            <td class="px" style="padding:22px 28px 28px;">
              ${
                ctaNoteHtml
                  ? `<p style="margin:0 0 18px; font-size:16px; line-height:1.65; color:#D5DAF0;">
                ${ctaNoteHtml}
              </p>`
                  : ''
              }
              ${
                ctaHref
                  ? `<table role="presentation" class="btn-full" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td class="btn" bgcolor="#FFAA91" style="border-radius:999px; background-color:#FFAA91;">
                    <a href="${ctaHref}" target="_blank" rel="noopener noreferrer" style="display:inline-block; padding:14px 28px; font-size:15px; font-weight:800; color:#070A1C; text-decoration:none; border-radius:999px;">${ctaLabel} &rarr;</a>
                  </td>
                </tr>
              </table>`
                  : ''
              }
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td class="px" bgcolor="#0B1030" style="padding:20px 28px; background-color:#0B1030; border-top:1px solid #252C59;">
              <p style="margin:0 0 4px; font-size:15px; font-weight:700; color:#EAE9FF;">Mohit Lakhara</p>
              <p style="margin:0 0 10px; font-size:13px; color:#A0A8C8;">Full Stack &amp; UI/UX Engineer</p>
              <p style="margin:0 0 10px; font-size:14px; line-height:2; color:#A0A8C8;">
                <a href="mailto:dev@mohitlakhara.pro" style="color:#91C9FF;">dev@mohitlakhara.pro</a><br />
                <a href="https://mohitlakhara.vercel.app" style="color:#91C9FF;">Portfolio</a>
                &nbsp;&middot;&nbsp;
                <a href="https://github.com/dev-x-mohit" style="color:#C9B9FF;">GitHub</a>
                &nbsp;&middot;&nbsp;
                <a href="https://linkedin.com/in/dev-x-mohit" style="color:#C9B9FF;">LinkedIn</a>
              </p>
              <p style="margin:0; font-size:12px; color:#7D86AB;">${footerRef}</p>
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
      title: 'Inquiry received &middot; {{submissionReference}}',
      preheader:
        'Got it, {{name}}. I&rsquo;ll reply within 24 hours. Ref {{submissionReference}}.',
      headlineHtml:
        'Thanks for reaching out, <span style="color:#FFAA91;">{{name}}.</span>',
      leadHtml:
        'I&rsquo;ve received your inquiry about <strong style="color:#FFFFFF;">{{projectType}}</strong>. I&rsquo;ll read it personally and reply within <strong style="color:#91C9FF;">24 hours</strong>.',
      sectionsHtml: `
          <!-- Brief -->
          <tr>
            <td class="px" style="padding:22px 28px 4px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#0B1030" style="background-color:#0B1030; border:1px solid #2A3264; border-left:3px solid #7279F7; border-radius:10px;">
                <tr>
                  <td style="padding:16px 18px;">
                    <p style="margin:0 0 8px; font-size:12px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; color:#91C9FF;">Your message</p>
                    <p style="margin:0; font-size:16px; line-height:1.65; color:#EAE9FF; white-space:pre-wrap; word-break:break-word;">{{message}}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>`,
      ctaNoteHtml:
        'Want to add something? Just <strong style="color:#FFFFFF;">reply to this email</strong>.',
      ctaLabel: 'View selected work',
      ctaHref: 'https://mohitlakhara.vercel.app/projects',
      footerRef: 'Reference: {{submissionReference}}',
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
      title: 'New lead &middot; {{name}} ({{submissionReference}})',
      preheader:
        'New {{projectType}} inquiry from {{name}} ({{email}}). Ref {{submissionReference}}.',
      headlineHtml:
        'New inquiry from <span style="color:#FFAA91;">{{name}}.</span>',
      leadHtml:
        '<a href="mailto:{{email}}" style="color:#91C9FF;">{{email}}</a> reached out about <strong style="color:#FFFFFF;">{{projectType}}</strong>.',
      sectionsHtml: `
          <!-- Lead Details -->
          <tr>
            <td class="px" style="padding:22px 28px 4px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#0B1030" style="background-color:#0B1030; border:1px solid #2A3264; border-left:3px solid #91C9FF; border-radius:10px;">
                <tr>
                  <td style="padding:16px 18px;">
                    <p style="margin:0 0 10px; font-size:12px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; color:#91C9FF;">Lead details</p>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size:15px; line-height:1.5; color:#EAE9FF;">
                      <tr><td style="padding:5px 12px 5px 0; color:#A0A8C8; width:120px;">Project Type</td><td style="padding:5px 0; font-weight:700; color:#FFAA91;">{{projectType}}</td></tr>
                      <tr><td style="padding:5px 12px 5px 0; color:#A0A8C8;">Organization</td><td style="padding:5px 0;">{{organization}}</td></tr>
                      <tr><td style="padding:5px 12px 5px 0; color:#A0A8C8;">Budget</td><td style="padding:5px 0;">{{budgetRange}}</td></tr>
                      <tr><td style="padding:5px 12px 5px 0; color:#A0A8C8;">Timeline</td><td style="padding:5px 0;">{{timeline}}</td></tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Message -->
          <tr>
            <td class="px" style="padding:14px 28px 4px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#0B1030" style="background-color:#0B1030; border:1px solid #2A3264; border-left:3px solid #FFAA91; border-radius:10px;">
                <tr>
                  <td style="padding:16px 18px;">
                    <p style="margin:0 0 8px; font-size:12px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; color:#FFAA91;">Inquiry message</p>
                    <p style="margin:0; font-size:16px; line-height:1.65; color:#EAE9FF; white-space:pre-wrap; word-break:break-word;">{{message}}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>`,
      ctaLabel: 'Open Leads CRM',
      ctaHref: 'https://mohitlakhara.vercel.app/admin/leads',
      footerRef: 'Reference: {{submissionReference}} &middot; Lead Alert',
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
      title: 'Follow-up reminder &middot; {{submissionReference}}',
      preheader:
        '48-hour follow-up reminder for {{name}} ({{projectType}}). Ref {{submissionReference}}.',
      headlineHtml:
        'Time to follow up with <span style="color:#FFAA91;">{{name}}.</span>',
      leadHtml:
        'Scheduled 48-hour follow-up reminder regarding <strong style="color:#FFFFFF;">{{projectType}}</strong>.',
      sectionsHtml: `
          <!-- Lead Contact -->
          <tr>
            <td class="px" style="padding:22px 28px 4px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#0B1030" style="background-color:#0B1030; border:1px solid #2A3264; border-left:3px solid #C9B9FF; border-radius:10px;">
                <tr>
                  <td style="padding:16px 18px;">
                    <p style="margin:0 0 8px; font-size:12px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; color:#C9B9FF;">Lead contact</p>
                    <p style="margin:0 0 6px; font-size:15px; line-height:1.6; color:#EAE9FF;"><span style="color:#A0A8C8;">Reference:</span> <strong>{{submissionReference}}</strong></p>
                    <p style="margin:0; font-size:15px; line-height:1.6; color:#EAE9FF;"><span style="color:#A0A8C8;">Email:</span> <a href="mailto:{{email}}" style="color:#91C9FF;">{{email}}</a></p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>`,
      ctaLabel: 'Review lead in CRM',
      ctaHref: 'https://mohitlakhara.vercel.app/admin/leads',
      footerRef: 'Reference: {{submissionReference}} &middot; Automated Follow-Up',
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
      title: 'Status update &middot; {{submissionReference}}',
      preheader:
        'Your inquiry ({{submissionReference}}) for {{projectType}} is now {{status}}.',
      headlineHtml:
        'Update on your inquiry, <span style="color:#FFAA91;">{{name}}.</span>',
      leadHtml:
        'Your inquiry about <strong style="color:#FFFFFF;">{{projectType}}</strong> has been updated.',
      sectionsHtml: `
          <!-- Status -->
          <tr>
            <td class="px" style="padding:22px 28px 4px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#0B1030" style="background-color:#0B1030; border:1px solid #2A3264; border-left:3px solid #7279F7; border-radius:10px;">
                <tr>
                  <td style="padding:16px 18px;">
                    <p style="margin:0 0 8px; font-size:12px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; color:#91C9FF;">Current status</p>
                    <p style="margin:0; font-size:18px; font-weight:800; letter-spacing:0.06em; text-transform:uppercase; color:#FFAA91;">{{status}}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>`,
      ctaNoteHtml:
        'Questions or timeline updates? Just <strong style="color:#FFFFFF;">reply to this email</strong>.',
      ctaLabel: 'Visit portfolio',
      ctaHref: 'https://mohitlakhara.vercel.app',
      footerRef: 'Reference: {{submissionReference}}',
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
