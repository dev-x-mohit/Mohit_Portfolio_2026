import nodemailer from 'nodemailer';

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

export interface SendEmailResult {
  ok: boolean;
  provider: 'resend' | 'nodemailer' | 'unconfigured';
  messageId?: string;
  error?: string;
  transient?: boolean;
}

interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

function getSmtpConfig(): SmtpConfig | null {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const from =
    process.env.SMTP_FROM?.trim() ||
    process.env.EMAIL_FROM?.trim() ||
    user;

  if (!host || !user || !pass || !from) return null;

  const parsedPort = Number.parseInt(process.env.SMTP_PORT?.trim() || '587', 10);
  const port = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 587;
  const secureEnv = process.env.SMTP_SECURE?.trim().toLowerCase();
  const secure =
    secureEnv === 'true' ? true : secureEnv === 'false' ? false : port === 465;

  return { host, port, secure, user, pass, from };
}

export function getEmailProviderStatus() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL?.trim();
  const smtp = getSmtpConfig();

  const resendConfigured = Boolean(apiKey && from);
  const nodemailerConfigured = Boolean(smtp);
  const provider = resendConfigured
    ? 'resend'
    : nodemailerConfigured
      ? 'nodemailer'
      : 'unconfigured';

  return {
    provider,
    configured: resendConfigured || nodemailerConfigured,
    hasApiKey: Boolean(apiKey),
    hasFromAddress: Boolean(from || smtp?.from),
    fromAddress: from || smtp?.from || null,
    adminNotificationEmail: adminEmail || null,
    backupProvider: nodemailerConfigured ? 'nodemailer' : null,
    backupConfigured: nodemailerConfigured,
  };
}

async function sendViaResend(
  input: SendEmailInput,
  apiKey: string,
  from: string
): Promise<SendEmailResult> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: input.subject,
        html: input.html,
        text: input.text,
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
      }),
      signal: controller.signal,
    });

    clearTimeout(timer);

    if (!response.ok) {
      const errText = await response.text().catch(() => 'Unknown provider error');
      const transient = response.status === 429 || response.status >= 500;
      return {
        ok: false,
        provider: 'resend',
        error: `Resend HTTP ${response.status}: ${errText.slice(0, 240)}`,
        transient,
      };
    }

    const data = (await response.json()) as { id?: string };
    return {
      ok: true,
      provider: 'resend',
      messageId: data.id,
    };
  } catch (err) {
    return {
      ok: false,
      provider: 'resend',
      error: err instanceof Error ? err.message : 'Network error sending email',
      transient: true,
    };
  }
}

async function sendViaNodemailer(
  input: SendEmailInput,
  smtp: SmtpConfig
): Promise<SendEmailResult> {
  try {
    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: {
        user: smtp.user,
        pass: smtp.pass,
      },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 10_000,
    });

    const info = await transporter.sendMail({
      from: smtp.from,
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
      ...(input.replyTo ? { replyTo: input.replyTo } : {}),
    });

    return {
      ok: true,
      provider: 'nodemailer',
      messageId: info.messageId,
    };
  } catch (err) {
    return {
      ok: false,
      provider: 'nodemailer',
      error: err instanceof Error ? err.message : 'SMTP error sending email',
      transient: true,
    };
  }
}

export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  const smtp = getSmtpConfig();

  let resendFailure: SendEmailResult | null = null;

  if (apiKey && from) {
    const resendRes = await sendViaResend(input, apiKey, from);
    if (resendRes.ok) {
      return resendRes;
    }
    resendFailure = resendRes;
  }

  if (smtp) {
    const smtpRes = await sendViaNodemailer(input, smtp);
    if (smtpRes.ok) {
      return smtpRes;
    }

    return {
      ok: false,
      provider: 'nodemailer',
      error: resendFailure
        ? `Resend failed (${resendFailure.error}); Nodemailer backup failed (${smtpRes.error})`
        : smtpRes.error,
      transient: Boolean(resendFailure?.transient || smtpRes.transient),
    };
  }

  if (resendFailure) {
    return resendFailure;
  }

  return {
    ok: false,
    provider: 'unconfigured',
    error: 'Email provider is not configured (missing Resend or SMTP credentials).',
    transient: false,
  };
}
