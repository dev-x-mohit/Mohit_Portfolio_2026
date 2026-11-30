import { escapeHtml, sanitizeHeaderValue } from '@/lib/security/crypto';

export interface TemplateVariables {
  name: string;
  email: string;
  organization?: string | null;
  projectType: string;
  budgetRange?: string | null;
  timeline?: string | null;
  message: string;
  submissionReference: string;
  status?: string;
}

const TOKEN_REGEX = /\{\{\s*(name|email|organization|projectType|budgetRange|timeline|message|submissionReference|status)\s*\}\}/g;

export function renderEmailTemplate(
  template: { subject: string; bodyHtml: string; bodyText: string },
  vars: TemplateVariables
): { subject: string; html: string; text: string } {
  const safeMap: Record<string, string> = {
    name: vars.name || 'there',
    email: vars.email || '',
    organization: vars.organization || 'Not specified',
    projectType: vars.projectType || 'General Inquiry',
    budgetRange: vars.budgetRange || 'Not specified',
    timeline: vars.timeline || 'Flexible',
    message: vars.message || '',
    submissionReference: vars.submissionReference || '',
    status: vars.status || 'New',
  };

  const subject = sanitizeHeaderValue(
    template.subject.replace(TOKEN_REGEX, (_, key: string) => safeMap[key] ?? '')
  );

  const html = template.bodyHtml.replace(TOKEN_REGEX, (_, key: string) =>
    escapeHtml(safeMap[key] ?? '')
  );

  const text = template.bodyText.replace(
    TOKEN_REGEX,
    (_, key: string) => safeMap[key] ?? ''
  );

  return { subject, html, text };
}
