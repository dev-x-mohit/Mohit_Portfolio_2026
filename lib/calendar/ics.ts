import crypto from 'crypto';

function getCalendarSecret(): string {
  return (
    process.env.CALENDAR_FEED_SECRET?.trim() ||
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.POSTGRES_URL?.trim() ||
    'dev-calendar-feed-secret'
  );
}

export function getCalendarFeedToken(): string {
  return crypto
    .createHmac('sha256', getCalendarSecret())
    .update('mohit-portfolio-calendar-ics-v1')
    .digest('hex')
    .slice(0, 32);
}

export function verifyCalendarFeedToken(token: string | null): boolean {
  if (!token) return false;
  const expected = getCalendarFeedToken();
  if (token.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(expected));
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function toIcsUtc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

export interface CalendarProspectEvent {
  id: string;
  businessName: string;
  niche: string;
  location: string;
  status: string;
  publicContactRoute: string;
  nextFollowUpAt: Date | null;
  nextAction: string;
}

export function buildProspectCalendarIcs(items: CalendarProspectEvent[]): string {
  const nowUtc = toIcsUtc(new Date());
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mohit Portfolio 2026//Pipeline Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Mohit Pipeline & Follow-ups',
    'X-WR-TIMEZONE:Asia/Kolkata',
    'REFRESH-INTERVAL;VALUE=DURATION:PT15M',
    'X-PUBLISHED-TTL:PT15M',
  ];

  for (const item of items) {
    if (!item.nextFollowUpAt) continue;
    const start = new Date(item.nextFollowUpAt);
    const end = new Date(start.getTime() + 30 * 60 * 1000);
    const summary = `[${item.status}] ${item.businessName}`;
    const descParts = [
      `Niche: ${item.niche} (${item.location})`,
      `Contact: ${item.publicContactRoute}`,
      item.nextAction ? `Action: ${item.nextAction}` : '',
    ].filter(Boolean);

    lines.push(
      'BEGIN:VEVENT',
      `UID:prospect-${item.id}@mohitlakhara.vercel.app`,
      `DTSTAMP:${nowUtc}`,
      `DTSTART:${toIcsUtc(start)}`,
      `DTEND:${toIcsUtc(end)}`,
      `SUMMARY:${escapeIcsText(summary)}`,
      `DESCRIPTION:${escapeIcsText(descParts.join('\n'))}`,
      `LOCATION:${escapeIcsText(item.location || 'Remote')}`,
      'STATUS:CONFIRMED',
      'BEGIN:VALARM',
      'TRIGGER:-PT30M',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcsText(`Reminder in 30m: ${item.businessName}`)}`,
      'END:VALARM',
      'BEGIN:VALARM',
      'TRIGGER:-PT10M',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcsText(`Starting in 10m: ${item.businessName}`)}`,
      'END:VALARM',
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
