import dotenv from 'dotenv';
dotenv.config({ path: '.env' });
dotenv.config({ path: '.env.local', override: true });

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { prisma } from '../lib/db';

function parseCsv(filePath: string): Record<string, string>[] {
  if (!fs.existsSync(filePath)) return [];
  const text = fs.readFileSync(filePath, 'utf-8').replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') { inQuotes = false; }
      else { cell += ch; }
    } else {
      if (ch === '"') { inQuotes = true; }
      else if (ch === ',') { row.push(cell); cell = ''; }
      else if (ch === '\r' && text[i + 1] === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; i++; }
      else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
      else { cell += ch; }
    }
  }
  if (cell.length > 0 || row.length > 0) { row.push(cell); rows.push(row); }
  const headers = rows[0] || [];
  return rows.slice(1).filter((r) => r.length >= headers.length).map((r) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => { obj[h] = r[idx] ?? ''; });
    return obj;
  });
}

async function main() {
  const agencies = parseCsv(path.join(process.cwd(), 'crm', 'remote-agencies-2026-12-08.csv'));
  const usSmbs = parseCsv(path.join(process.cwd(), 'crm', 'us-leads-2026-12-08.csv'));
  const smbDrafts = parseCsv(path.join(process.cwd(), 'crm', 'us-smb-email-drafts-2026-12-08.csv'));
  const waDrafts = parseCsv(path.join(process.cwd(), 'crm', 'us-whatsapp-outreach-2026-12-08.csv'));
  const results = parseCsv(path.join(process.cwd(), 'crm', 'send-results-2026-12-08.csv'));
  const sentMap = new Map(results.filter((r) => r.status === 'sent').map((r) => [r.email.toLowerCase(), r]));
  const smbDraftMap = new Map(smbDrafts.map((d) => [d.business_name.toLowerCase(), d]));
  const waDraftMap = new Map(waDrafts.map((w) => [`${w['Business Name'].toLowerCase()}|${w.Area.toLowerCase()}`, w]));

  let upserted = 0;
  for (const ag of agencies) {
    const normDom = ag.domain.toLowerCase().replace(/^www\./, '');
    const sent = sentMap.get(ag.email.toLowerCase());
    const now = new Date();

    const prospect = await prisma.prospect.upsert({
      where: { normalizedDomain: normDom },
      update: {
        recipientEmail: ag.email,
        status: sent ? 'Contacted' : 'Discovered',
        lastContactedAt: sent ? now : undefined,
        outreachEmailDraft: `Subject: ${ag.subject}\n\n${ag.draft_body}`,
      },
      create: {
        businessName: ag.business_name.slice(0, 120),
        officialWebsite: `https://${normDom}`,
        normalizedDomain: normDom,
        niche: 'Agency Partner',
        location: 'Remote / Global',
        sourceUrl: ag.source_url,
        recipientEmail: ag.email,
        verifiedProblem: `Hiring remote talent (${ag.source}) — candidate for white-label/contract Next.js & React partnership.`,
        serviceOffer: 'White-label React / Next.js / TypeScript engineering',
        leadScore: ag.source === 'AgencyRoles' ? 82 : 76,
        status: sent ? 'Contacted' : 'Discovered',
        lastContactedAt: sent ? now : null,
        outreachEmailDraft: `Subject: ${ag.subject}\n\n${ag.draft_body}`,
      },
    });

    if (sent) {
      const existingEmail = await prisma.prospectEmail.findFirst({
        where: { prospectId: prospect.id, type: 'initial', status: 'sent' },
      });
      if (!existingEmail) {
        await prisma.prospectEmail.create({
          data: {
            prospectId: prospect.id,
            type: 'initial',
            toEmail: ag.email,
            subject: ag.subject,
            bodyText: ag.draft_body,
            status: 'sent',
            provider: sent.provider || 'nodemailer',
            messageId: sent.message_id || null,
            trackingToken: crypto.randomBytes(16).toString('hex'),
            sentAt: now,
          },
        });
      }
    }
    upserted++;
  }

  console.log(`Synced ${upserted} agencies to Prisma Postgres.`);

  let smbUpserted = 0;
  for (const smb of usSmbs) {
    const osmMatch = smb.source_url?.match(/(node|way|relation)\/(\d+)/);
    const osmKey = osmMatch ? `${osmMatch[1]}-${osmMatch[2]}` : `smb-${smb['#']}`;
    const normDom = `us-smb.osm/${osmKey}`;
    const draftMatch =
      smbDraftMap.get(smb.business_name.toLowerCase()) ||
      (smb.business_name.includes('5280 Nails') ? smbDraftMap.get('5280 beauty bar') : undefined) ||
      (smb.business_name.includes('CD Tire') ? smbDraftMap.get('c-d auto service inc.') : undefined) ||
      (smb.business_name.includes('Posh Nail Bar') ? smbDraftMap.get('posh nail bar (le posh nail spa)') : undefined);

    const email = draftMatch?.email?.trim() || null;
    const sent = email ? sentMap.get(email.toLowerCase()) : undefined;
    const waMatch = waDraftMap.get(`${smb.business_name.toLowerCase()}|${smb.location.toLowerCase()}`);
    const dmDraft = waMatch ? `${waMatch['WhatsApp Message']}\n\nClick-to-Chat: ${waMatch['Click-to-Chat URL']}` : null;
    const now = new Date();

    const prospect = await prisma.prospect.upsert({
      where: { normalizedDomain: normDom },
      update: {
        recipientEmail: email ?? undefined,
        publicContactRoute: email || waMatch?.['Click-to-Chat URL'] || smb.phone,
        status: sent ? 'Contacted' : 'Discovered',
        lastContactedAt: sent ? now : undefined,
        outreachEmailDraft: draftMatch ? `Subject: ${draftMatch.subject}\n\n${draftMatch.draft_body}` : undefined,
        outreachDmDraft: dmDraft ?? undefined,
      },
      create: {
        businessName: smb.business_name.slice(0, 120),
        officialWebsite: smb.official_website || 'NO_WEBSITE',
        normalizedDomain: normDom,
        niche: smb.niche,
        location: smb.location,
        sourceUrl: smb.source_url,
        evidenceDate: '2026-12-08',
        verifiedProblem: smb.verified_problem,
        decisionMaker: 'Owner / Practice Manager',
        publicContactRoute: email || waMatch?.['Click-to-Chat URL'] || smb.phone,
        contactVerificationStatus: email ? 'MX Verified' : 'Phone Listed',
        serviceOffer: 'Custom Next.js Conversion Website + Online Booking / Lead Capture',
        leadScore: Number.parseInt(smb.lead_score || '70', 10) || 70,
        status: sent ? 'Contacted' : 'Discovered',
        recipientEmail: email,
        lastContactedAt: sent ? now : null,
        outreachEmailDraft: draftMatch ? `Subject: ${draftMatch.subject}\n\n${draftMatch.draft_body}` : null,
        outreachDmDraft: dmDraft,
      },
    });

    if (sent && email && draftMatch) {
      const existingEmail = await prisma.prospectEmail.findFirst({
        where: { prospectId: prospect.id, type: 'initial', status: 'sent' },
      });
      if (!existingEmail) {
        await prisma.prospectEmail.create({
          data: {
            prospectId: prospect.id,
            type: 'initial',
            toEmail: email,
            subject: draftMatch.subject,
            bodyText: draftMatch.draft_body,
            status: 'sent',
            provider: sent.provider || 'nodemailer',
            messageId: sent.message_id || null,
            trackingToken: crypto.randomBytes(16).toString('hex'),
            sentAt: now,
          },
        });
      }
    }
    smbUpserted++;
  }

  console.log(`Synced ${smbUpserted} US local businesses to Prisma Postgres.`);
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
