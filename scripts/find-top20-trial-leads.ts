import 'dotenv/config';
import fs from 'node:fs';
import { PrismaClient } from '@prisma/client';
import { validateAndNormalizePhone } from '../lib/acquisition/phone';
import { qualifyLead } from '../lib/acquisition/qualify';
import { scoreQualifiedLead } from '../lib/acquisition/score';

function parseCsv(text: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && text[i + 1] === '\n') i += 1;
      row.push(field);
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some((c) => c.length > 0)) rows.push(row);
  }
  if (rows.length === 0) return [];
  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((cols) => {
    const o: Record<string, string> = {};
    headers.forEach((h, idx) => {
      o[h] = (cols[idx] ?? '').trim();
    });
    return o;
  });
}

async function main() {
  const prisma = new PrismaClient();
  const sentLog = fs.existsSync('crm/whatsapp-sent-log.json')
    ? JSON.parse(fs.readFileSync('crm/whatsapp-sent-log.json', 'utf8'))
    : { sent: {}, invalid: {} };
  const usedPhones = new Set([
    ...Object.keys(sentLog.sent || {}),
    ...Object.keys(sentLog.invalid || {}),
  ]);

  const seenPhones = new Set<string>();
  const seenNames = new Set<string>();
  const results: Array<{
    source: string;
    name: string;
    niche: string;
    city: string;
    phone: string;
    websiteStatus: string;
    website: string;
    commercial: number;
    confidence: number;
    jaipurBonus: number;
  }> = [];

  if (fs.existsSync('crm/india-leads-2026-12-09.csv')) {
    const rows = parseCsv(fs.readFileSync('crm/india-leads-2026-12-09.csv', 'utf8'));
    for (const r of rows) {
      const name = r['Business Name'] || '';
      const phone = validateAndNormalizePhone(r['Phone']);
      if (!phone.valid || !phone.normalizedE164Digits || !phone.display) continue;
      if (usedPhones.has(phone.normalizedE164Digits)) continue;
      if (seenPhones.has(phone.normalizedE164Digits) || seenNames.has(name.toLowerCase())) continue;

      const website =
        r['Official Website'] && r['Official Website'] !== 'NONE' ? r['Official Website'] : null;
      const q = qualifyLead({
        businessName: name,
        categoryRaw: r['Niche'] || '',
        city: r['Location'] || '',
        websiteUrl: website,
        phoneRaw: r['Phone'],
        email: r['Email'] || null,
      });
      if (q.isUnsuitableEntity || q.websiteCategory === 'duplicate_invalid_unsuitable') continue;
      if (q.websiteCategory !== 'no_website_requires_verification') continue;
      if (phone.country === 'IN' && phone.normalizedE164Digits.length !== 12) continue;

      const s = scoreQualifiedLead(q);
      seenPhones.add(phone.normalizedE164Digits);
      seenNames.add(name.toLowerCase());
      results.push({
        source: 'india-leads-csv',
        name,
        niche: r['Niche'] || '',
        city: r['Location'] || '',
        phone: phone.display,
        websiteStatus: r['Website Status'] || q.websiteCategory,
        website: website || 'NONE',
        commercial: s.commercialScore,
        confidence: s.confidenceScore,
        jaipurBonus: /jaipur/i.test(r['Location'] || '') ? 1 : 0,
      });
    }
  }

  const prismaRows = await prisma.prospect.findMany({
    where: {
      status: {
        notIn: ['Won', 'Lost', 'Rejected', 'Do Not Contact', 'Do not contact', 'Contacted', 'Replied'],
      },
      communicationPermission: { notIn: ['opted_out', 'channel_restricted'] },
    },
    take: 100,
  });

  for (const p of prismaRows) {
    const phone = validateAndNormalizePhone(p.publicContactRoute);
    if (!phone.valid || !phone.normalizedE164Digits || !phone.display) continue;
    if (usedPhones.has(phone.normalizedE164Digits)) continue;
    if (seenPhones.has(phone.normalizedE164Digits) || seenNames.has(p.businessName.toLowerCase())) continue;

    const q = qualifyLead({
      businessName: p.businessName,
      categoryRaw: p.niche,
      city: p.location,
      websiteUrl: p.officialWebsite,
      phoneRaw: p.publicContactRoute,
      verifiedOpportunity: p.verifiedProblem || undefined,
    });
    if (q.isUnsuitableEntity || q.websiteCategory === 'duplicate_invalid_unsuitable') continue;
    const s = scoreQualifiedLead(q);
    seenPhones.add(phone.normalizedE164Digits);
    seenNames.add(p.businessName.toLowerCase());
    results.push({
      source: 'prisma',
      name: p.businessName,
      niche: p.niche,
      city: p.location,
      phone: phone.display,
      websiteStatus: q.websiteCategory,
      website: p.officialWebsite,
      commercial: s.commercialScore,
      confidence: s.confidenceScore,
      jaipurBonus: /jaipur/i.test(p.location) ? 1 : 0,
    });
  }

  results.sort(
    (a, b) =>
      b.jaipurBonus - a.jaipurBonus ||
      b.commercial - a.commercial ||
      b.confidence - a.confidence
  );

  console.log('TOTAL_ELIGIBLE:', results.length);
  results.slice(0, 20).forEach((x, i) => {
    console.log(JSON.stringify({ rank: i + 1, ...x }));
  });

  await prisma.$disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
