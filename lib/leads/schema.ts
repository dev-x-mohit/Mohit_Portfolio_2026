import { z } from 'zod';

export const PROJECT_TYPES = [
  'SaaS / Web App',
  'AI Tool / Integration',
  'Mobile App',
  'UI/UX & Frontend',
  'Open Source / Consulting',
  'Full-Time Role',
  'Other',
] as const;

export const BUDGET_RANGES = [
  'Under $2k',
  '$2k – $5k',
  '$5k – $15k',
  '$15k+',
  'Full-Time / Retainer',
  'Not sure yet',
] as const;

export const TIMELINES = [
  'Immediate (< 2 weeks)',
  '1 – 2 months',
  '3+ months',
  'Flexible',
] as const;

export const PREFERRED_CONTACT_METHODS = [
  'Email',
  'Video Call',
  'Async Loom',
  'Phone / WhatsApp',
] as const;

export const LEAD_STATUSES = [
  'New',
  'Contacted',
  'Qualified',
  'Proposal',
  'Converted',
  'Lost',
  'Archived',
] as const;

export const LEAD_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'] as const;

export const contactSubmissionSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name (at least 2 characters)').max(120),
  email: z.string().trim().email('Please enter a valid email address').max(200),
  organization: z.string().trim().max(160).optional().or(z.literal('')),
  projectType: z.string().trim().min(2, 'Please select a project type').max(80),
  budgetRange: z.string().trim().max(80).optional().or(z.literal('')),
  timeline: z.string().trim().max(80).optional().or(z.literal('')),
  message: z
    .string()
    .trim()
    .min(10, 'Please share a bit more detail (at least 10 characters)')
    .max(5000, 'Message cannot exceed 5,000 characters'),
  preferredContactMethod: z.string().trim().max(60).optional().or(z.literal('')),
  privacyAcknowledged: z
    .boolean()
    .refine((v) => v === true, 'Please acknowledge the privacy notice to submit.'),
  // Honeypot field — must stay empty
  website: z.string().max(200).optional().or(z.literal('')),
  idempotencyKey: z.string().trim().min(8).max(120).optional(),
  turnstileToken: z.string().trim().max(2048).optional(),
  attribution: z
    .object({
      sessionId: z.string().trim().max(120).optional(),
      firstTouchSource: z.string().trim().max(120).optional(),
      firstTouchCampaign: z.string().trim().max(120).optional(),
      lastTouchSource: z.string().trim().max(120).optional(),
      lastTouchCampaign: z.string().trim().max(120).optional(),
      landingPage: z.string().trim().max(300).optional(),
      sourcePage: z.string().trim().max(300).optional(),
    })
    .optional(),
});

export type ContactSubmissionInput = z.infer<typeof contactSubmissionSchema>;
