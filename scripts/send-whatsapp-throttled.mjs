#!/usr/bin/env node
/**
 * Safe, throttled WhatsApp outreach sender for whatsapp-mcp's local bridge.
 *
 * Reads a CSV (default: crm/whatsapp-batches-2026-12-09.csv), normalizes phone
 * numbers (strips '+' and non-digits), enforces a daily cap (--limit 15),
 * adds randomized 45-120s delays between sends, persists sent numbers in
 * crm/whatsapp-sent-log.json, and updates both:
 *   1. Prisma PostgreSQL (`Prospect` + `ProspectActivity`)
 *   2. Local SQLite CRM (`crm/pipeline.db`: `leads`, `contact_history`, `audit_trail`)
 *
 * Usage:
 *   node scripts/send-whatsapp-throttled.mjs --dry-run
 *   node scripts/send-whatsapp-throttled.mjs --limit 15
 *   node scripts/send-whatsapp-throttled.mjs --batch "Batch 1" --limit 10
 */

import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dotenv.config({ path: '.env', quiet: true });
dotenv.config({ path: '.env.local', override: true, quiet: true });

const DEFAULTS = {
  csv: 'crm/whatsapp-batches-2026-12-09.csv',
  state: 'crm/whatsapp-sent-log.json',
  sqlite: 'crm/pipeline.db',
  bridge: 'http://localhost:8080/api/send',
  limit: 15,
  minDelay: 45,
  maxDelay: 120,
  batch: null,
  dryRun: false,
  noDb: false,
};

function parseArgs(argv) {
  const opts = { ...DEFAULTS };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dry-run') {
      opts.dryRun = true;
    } else if (arg === '--no-db') {
      opts.noDb = true;
    } else if (arg === '--help' || arg === '-h') {
      printHelp();
      process.exit(0);
    } else if (arg === '--csv' && argv[i + 1]) {
      opts.csv = argv[++i];
    } else if (arg === '--state' && argv[i + 1]) {
      opts.state = argv[++i];
    } else if (arg === '--sqlite' && argv[i + 1]) {
      opts.sqlite = argv[++i];
    } else if (arg === '--bridge' && argv[i + 1]) {
      opts.bridge = argv[++i];
    } else if (arg === '--batch' && argv[i + 1]) {
      opts.batch = argv[++i];
    } else if (arg === '--limit' && argv[i + 1]) {
      opts.limit = Number(argv[++i]);
    } else if (arg === '--min-delay' && argv[i + 1]) {
      opts.minDelay = Number(argv[++i]);
    } else if (arg === '--max-delay' && argv[i + 1]) {
      opts.maxDelay = Number(argv[++i]);
    } else {
      console.error(`Unknown or incomplete argument: ${arg}`);
      process.exit(1);
    }
  }

  if (!Number.isFinite(opts.limit) || opts.limit < 1) {
    console.error('--limit must be a positive number.');
    process.exit(1);
  }
  if (!Number.isFinite(opts.minDelay) || !Number.isFinite(opts.maxDelay) || opts.minDelay < 0 || opts.maxDelay < opts.minDelay) {
    console.error('--min-delay and --max-delay must be valid numbers with max >= min.');
    process.exit(1);
  }
  return opts;
}

function printHelp() {
  console.log(`
Safe Throttled WhatsApp Sender

Options:
  --csv <path>        Input CSV file (default: ${DEFAULTS.csv})
  --state <path>      Sent-tracking JSON file (default: ${DEFAULTS.state})
  --sqlite <path>     SQLite CRM database (default: ${DEFAULTS.sqlite})
  --bridge <url>      whatsapp-bridge /api/send URL (default: ${DEFAULTS.bridge})
  --limit <n>         Daily cap / max sends (default: ${DEFAULTS.limit})
  --min-delay <sec>   Minimum delay between sends in seconds (default: ${DEFAULTS.minDelay})
  --max-delay <sec>   Maximum delay between sends in seconds (default: ${DEFAULTS.maxDelay})
  --batch <name>      Optional Batch column filter (e.g. "Batch 1")
  --dry-run           Preview messages without sending or updating state/DB
  --no-db             Skip Prisma PostgreSQL and SQLite CRM updates
  -h, --help          Show this help message
`);
}

/**
 * RFC-4180 CSV parser supporting multiline quoted fields and escaped quotes ("").
 */
function parseCsv(text) {
  const rows = [];
  let row = [];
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
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some((cell) => cell.length > 0)) rows.push(row);
  }

  if (rows.length === 0) return [];
  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((cols) => {
    const obj = {};
    for (let i = 0; i < headers.length; i += 1) {
      obj[headers[i]] = (cols[i] ?? '').trim();
    }
    return obj;
  });
}

function normalizePhone(raw) {
  const digits = String(raw || '').replace(/[^\d]/g, '');
  if (!digits || digits.length < 8) return '';
  // Reject obvious Indian landlines (011..., 91011..., 9111..., 0141..., 91141...)
  if (
    /^0[1-5]\d{7,10}$/.test(digits) ||
    /^910[1-5]\d{7,10}$/.test(digits) ||
    /^91(11|22|33|44|79|80|141|120|124)\d{6,8}$/.test(digits)
  ) {
    return '';
  }
  // Reject or safely extract single Indian mobile from concatenated numbers (>15 digits)
  if (digits.length > 15) {
    const matches = Array.from(new Set(digits.match(/(?:91)?([6-9]\d{9})/g) || [])).map((m) =>
      m.length === 12 && m.startsWith('91') ? m.slice(2) : m
    );
    if (matches.length === 1 && /^[6-9]\d{9}$/.test(matches[0])) {
      return `91${matches[0]}`;
    }
    return '';
  }
  if (/^[6-9]\d{9}$/.test(digits)) return `91${digits}`;
  if (/^0[6-9]\d{9}$/.test(digits)) return `91${digits.slice(1)}`;
  if (/^910[6-9]\d{9}$/.test(digits)) return `91${digits.slice(3)}`;
  if (/^91\d{10}$/.test(digits) && !/^91[6-9]/.test(digits)) return '';
  return digits;
}

function extractProspectWebsite(message, phone) {
  const urls = String(message || '').match(/https?:\/\/[^\s)>\]]+/gi) || [];
  const prospectUrl = urls.find((u) => !u.toLowerCase().includes('mohitlakhara.vercel.app'));
  if (!prospectUrl) {
    return {
      officialWebsite: `https://wa.me/${phone}`,
      normalizedDomain: `wa-${phone}.local`,
      hasRealDomain: false,
    };
  }
  try {
    const parsed = new URL(prospectUrl.replace(/[.,;!?]+$/, ''));
    const normalizedDomain = parsed.hostname.toLowerCase().replace(/^www\./, '');
    return {
      officialWebsite: parsed.origin,
      normalizedDomain,
      hasRealDomain: true,
    };
  } catch {
    return {
      officialWebsite: `https://wa.me/${phone}`,
      normalizedDomain: `wa-${phone}.local`,
      hasRealDomain: false,
    };
  }
}

function todayLocal() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function loadState(statePath) {
  if (!fs.existsSync(statePath)) {
    return { sent: {}, invalid: {} };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(statePath, 'utf8'));
    return {
      sent: parsed.sent && typeof parsed.sent === 'object' ? parsed.sent : {},
      invalid: parsed.invalid && typeof parsed.invalid === 'object' ? parsed.invalid : {},
    };
  } catch (err) {
    console.error(`Failed to parse state file ${statePath}: ${err.message}`);
    process.exit(1);
  }
}

function saveState(statePath, state) {
  fs.mkdirSync(path.dirname(statePath), { recursive: true });
  fs.writeFileSync(statePath, JSON.stringify(state, null, 2) + '\n', 'utf8');
}

function randomDelayMs(minSec, maxSec) {
  const sec = minSec + Math.random() * (maxSec - minSec);
  return Math.round(sec * 1000);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function sendViaBridge(bridgeUrl, recipient, message) {
  const res = await fetch(bridgeUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ recipient, message }),
  });

  const text = await res.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {
    data = { success: false, message: text };
  }

  if (!res.ok || !data?.success) {
    throw new Error(data?.message || `HTTP ${res.status}`);
  }
  return data;
}

async function syncPrisma(prisma, item, now) {
  const followUpAt = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
  const { officialWebsite, normalizedDomain, hasRealDomain } = extractProspectWebsite(item.message, item.phone);
  const contactRoute = `+${item.phone}`;

  let prospect = null;
  if (hasRealDomain) {
    prospect = await prisma.prospect.findUnique({ where: { normalizedDomain } });
  }
  if (!prospect) {
    prospect = await prisma.prospect.findFirst({
      where: {
        OR: [
          { businessName: { equals: item.businessName, mode: 'insensitive' } },
          { publicContactRoute: { contains: item.phone } },
        ],
      },
    });
  }

  if (prospect) {
    const keepRoute = prospect.publicContactRoute?.includes('@') ? prospect.publicContactRoute : contactRoute;
    prospect = await prisma.prospect.update({
      where: { id: prospect.id },
      data: {
        status: 'Contacted',
        lastContactedAt: now,
        nextFollowUpAt: followUpAt,
        outreachDmDraft: item.message,
        publicContactRoute: keepRoute,
        contactVerificationStatus: 'WhatsApp Verified',
        nextAction: 'Day 2 WhatsApp follow-up if no reply',
      },
    });
  } else {
    prospect = await prisma.prospect.create({
      data: {
        businessName: item.businessName.slice(0, 120),
        officialWebsite,
        normalizedDomain,
        niche: item.niche || 'SMB',
        location: item.location || 'Unknown',
        evidenceDate: todayLocal(),
        verifiedProblem: 'No/weak mobile conversion flow; reached via WhatsApp',
        publicContactRoute: contactRoute,
        contactVerificationStatus: 'WhatsApp Verified',
        serviceOffer: item.segment || 'WhatsApp Outreach',
        leadScore: 75,
        status: 'Contacted',
        outreachDmDraft: item.message,
        lastContactedAt: now,
        nextFollowUpAt: followUpAt,
        nextAction: 'Day 2 WhatsApp follow-up if no reply',
      },
    });
  }

  await prisma.prospectActivity.create({
    data: {
      prospectId: prospect.id,
      type: 'outreach_sent',
      channel: 'whatsapp',
      summary: `Sent WhatsApp outreach to +${item.phone} (${item.batch || 'batch'}).`,
    },
  });

  return prospect.id;
}

function syncSqlite(sqliteDb, item, now) {
  const ts = now.toISOString().replace(/\.\d{3}Z$/, 'Z');
  const followUpTs = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000)
    .toISOString()
    .replace(/\.\d{3}Z$/, 'Z');
  const { officialWebsite, normalizedDomain, hasRealDomain } = extractProspectWebsite(item.message, item.phone);
  const contactRoute = `+${item.phone}`;

  let row = null;
  if (hasRealDomain) {
    row = sqliteDb.prepare('SELECT lead_id, lead_status, public_contact_route FROM leads WHERE normalized_domain = ?').get(normalizedDomain);
  }
  if (!row) {
    row = sqliteDb
      .prepare(
        'SELECT lead_id, lead_status, public_contact_route FROM leads WHERE LOWER(business_name) = LOWER(?) OR public_contact_route LIKE ? LIMIT 1'
      )
      .get(item.businessName, `%${item.phone}%`);
  }

  let leadId;
  if (row) {
    leadId = row.lead_id;
    const keepRoute = String(row.public_contact_route || '').includes('@') ? row.public_contact_route : contactRoute;
    sqliteDb
      .prepare(
        `UPDATE leads
         SET lead_status = 'Contacted',
             public_contact_route = ?,
             contact_verification_status = 'WhatsApp Verified',
             last_contacted_at = ?,
             next_follow_up_at = ?,
             next_action = ?,
             updated_at = ?
         WHERE lead_id = ?`
      )
      .run(keepRoute, ts, followUpTs, 'Day 2 WhatsApp follow-up if no reply', ts, leadId);

    if (row.lead_status !== 'Contacted') {
      sqliteDb
        .prepare(
          'INSERT INTO audit_trail (lead_id, field_name, old_value, new_value, changed_at) VALUES (?, ?, ?, ?, ?)'
        )
        .run(leadId, 'lead_status', row.lead_status, 'Contacted', ts);
    }
  } else {
    const res = sqliteDb
      .prepare(
        `INSERT INTO leads (
           business_name, official_website, normalized_domain, niche, location,
           public_contact_route, contact_verification_status, service_offer,
           lead_score, lead_status, last_contacted_at, next_follow_up_at, next_action, created_at, updated_at
         ) VALUES (?, ?, ?, ?, ?, ?, 'WhatsApp Verified', ?, 75, 'Contacted', ?, ?, ?, ?, ?)`
      )
      .run(
        item.businessName,
        officialWebsite,
        normalizedDomain,
        item.niche || 'SMB',
        item.location || 'Unknown',
        contactRoute,
        item.segment || 'WhatsApp Outreach',
        ts,
        followUpTs,
        'Day 2 WhatsApp follow-up if no reply',
        ts,
        ts
      );
    leadId = Number(res.lastInsertRowid);
    sqliteDb
      .prepare(
        'INSERT INTO audit_trail (lead_id, field_name, old_value, new_value, changed_at) VALUES (?, ?, ?, ?, ?)'
      )
      .run(leadId, 'lead_status', null, 'Contacted', ts);
  }

  sqliteDb
    .prepare(
      'INSERT INTO contact_history (lead_id, channel, direction, summary, created_at) VALUES (?, ?, ?, ?, ?)'
    )
    .run(leadId, 'whatsapp', 'outbound', `Sent WhatsApp outreach to +${item.phone} (${item.batch || 'batch'}).`, ts);

  return leadId;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const csvPath = path.resolve(opts.csv);
  const statePath = path.resolve(opts.state);
  const sqlitePath = path.resolve(opts.sqlite);

  if (!fs.existsSync(csvPath)) {
    console.error(`CSV file not found: ${csvPath}`);
    process.exit(1);
  }

  const records = parseCsv(fs.readFileSync(csvPath, 'utf8'));
  const state = loadState(statePath);
  const today = todayLocal();

  const sentToday = Object.values(state.sent).filter((entry) => entry.date === today).length;
  const remainingToday = Math.max(0, opts.limit - sentToday);

  if (remainingToday === 0) {
    console.log(`Daily cap reached (${sentToday}/${opts.limit} sent today on ${today}). Stopping.`);
    return;
  }

  const candidates = [];
  const seenInRun = new Set();

  for (const row of records) {
    if (opts.batch && row.Batch !== opts.batch) continue;
    const phone = normalizePhone(row.Phone);
    const message = row['WhatsApp Message'];
    if (phone.length < 8 || !message) continue;
    if (state.sent[phone] || state.invalid[phone] || seenInRun.has(phone)) continue;
    seenInRun.add(phone);
    candidates.push({
      batch: row.Batch || '',
      segment: row.Segment || '',
      businessName: row['Business Name'] || 'Unknown',
      niche: row.Niche || '',
      location: row.Location || '',
      phone,
      message,
    });
  }

  const queue = candidates.slice(0, remainingToday);
  console.log(
    `Loaded ${records.length} rows | ${candidates.length} unsent | Sent today: ${sentToday}/${opts.limit} | Queued this run: ${queue.length}${opts.dryRun ? ' [DRY RUN]' : ''}`
  );

  if (queue.length === 0) {
    console.log('Nothing new to send.');
    return;
  }

  const shouldSyncDb = !opts.dryRun && !opts.noDb;
  const prisma = shouldSyncDb ? new PrismaClient() : null;
  const sqliteDb = shouldSyncDb && fs.existsSync(sqlitePath) ? new DatabaseSync(sqlitePath) : null;

  let sentCount = 0;
  let consecutiveFailures = 0;

  try {
    for (let i = 0; i < queue.length; i += 1) {
      const item = queue[i];
      const label = `[${i + 1}/${queue.length}] ${item.businessName} (${item.phone})`;

      if (opts.dryRun) {
        console.log(`\n${label} [DRY RUN]\n${item.message.slice(0, 140)}${item.message.length > 140 ? '...' : ''}`);
        sentCount += 1;
      } else {
        try {
          await sendViaBridge(opts.bridge, item.phone, item.message);
          const now = new Date();
          state.sent[item.phone] = {
            businessName: item.businessName,
            batch: item.batch,
            date: today,
            sentAt: now.toISOString(),
          };
          saveState(statePath, state);
          sentCount += 1;
          consecutiveFailures = 0;

          let dbNotes = [];
          if (prisma) {
            try {
              const prospectId = await syncPrisma(prisma, item, now);
              dbNotes.push(`Prisma:${prospectId}`);
            } catch (dbErr) {
              dbNotes.push(`PrismaERR:${dbErr.message}`);
            }
          }
          if (sqliteDb) {
            try {
              const leadId = syncSqlite(sqliteDb, item, now);
              dbNotes.push(`SQLite:${leadId}`);
            } catch (dbErr) {
              dbNotes.push(`SQLiteERR:${dbErr.message}`);
            }
          }

          console.log(`SENT ${label}${dbNotes.length ? ` [${dbNotes.join(', ')}]` : ''}`);
        } catch (err) {
          consecutiveFailures += 1;
          console.error(`FAILED ${label}: ${err.message}`);
          if (err.message.includes('not on WhatsApp') || err.message.includes('no LID found')) {
            state.invalid[item.phone] = {
              businessName: item.businessName,
              reason: err.message,
              checkedAt: new Date().toISOString(),
            };
            saveState(statePath, state);
            if (prisma) {
              try {
                const existing = await prisma.prospect.findFirst({
                  where: {
                    OR: [
                      { businessName: { equals: item.businessName, mode: 'insensitive' } },
                      { publicContactRoute: { contains: item.phone } },
                    ],
                  },
                });
                if (existing) {
                  await prisma.prospect.update({
                    where: { id: existing.id },
                    data: {
                      contactVerificationStatus: 'Not on WhatsApp',
                      lastDeliveryError: err.message.slice(0, 500),
                      deliveryRetryCount: { increment: 1 },
                      lastDeliveryAttemptAt: new Date(),
                      nextAction: 'Verify mobile number or call directly; WhatsApp delivery failed',
                    },
                  });
                  await prisma.prospectActivity.create({
                    data: {
                      prospectId: existing.id,
                      type: 'delivery_failed',
                      channel: 'whatsapp',
                      summary: `WhatsApp delivery failed for +${item.phone}: ${err.message.slice(0, 200)}`,
                    },
                  });
                }
              } catch {}
            }
            if (sqliteDb) {
              try {
                sqliteDb
                  .prepare(
                    `UPDATE leads SET lead_status = 'Deferred', contact_verification_status = 'Not on WhatsApp',
                     next_action = 'Call directly; not on WhatsApp', updated_at = ?
                     WHERE LOWER(business_name) = LOWER(?) OR public_contact_route LIKE ?`
                  )
                  .run(new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'), item.businessName, `%${item.phone}%`);
              } catch {}
            }
          }
          if (err.cause?.code === 'ECONNREFUSED' || err.message.includes('fetch failed')) {
            console.error('Bridge unreachable at ' + opts.bridge + '. Is whatsapp-bridge.exe running?');
            break;
          }
          if (consecutiveFailures >= 3) {
            console.error('3 consecutive failures. Stopping to protect your account.');
            break;
          }
        }
      }

      if (i < queue.length - 1) {
        const delayMs = opts.dryRun ? 0 : randomDelayMs(opts.minDelay, opts.maxDelay);
        if (delayMs > 0) {
          console.log(`Waiting ${(delayMs / 1000).toFixed(1)}s before next send...`);
          await sleep(delayMs);
        }
      }
    }
  } finally {
    if (sqliteDb) sqliteDb.close();
    if (prisma) await prisma.$disconnect();
  }

  console.log(`\nDone. ${opts.dryRun ? 'Previewed' : 'Sent'}: ${sentCount}/${queue.length}.`);
}

main();
