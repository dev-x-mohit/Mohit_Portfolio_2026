import 'dotenv/config';
import fs from 'node:fs';
import { PrismaClient } from '@prisma/client';
import { validateAndNormalizePhone } from '../lib/acquisition/phone';
import { canContactProspect } from '../lib/acquisition/nextAction';

const prisma = new PrismaClient();
const BRIDGE_URL = 'http://localhost:8080/api/send';
const STATE_PATH = 'crm/whatsapp-sent-log.json';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const state = fs.existsSync(STATE_PATH)
    ? JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'))
    : { sent: {}, invalid: {} };
  if (!state.sent) state.sent = {};
  if (!state.invalid) state.invalid = {};

  const prospects = await prisma.prospect.findMany({
    where: {
      status: 'Contact planned',
      nextFollowUpAt: { not: null },
      communicationPermission: { notIn: ['opted_out', 'channel_restricted'] },
    },
    orderBy: { nextFollowUpAt: 'asc' },
  });

  const targets = prospects.filter((p) => {
    const phone = validateAndNormalizePhone(p.publicContactRoute);
    return phone.valid && phone.normalizedE164Digits && p.outreachDmDraft;
  });

  console.log(`Found ${targets.length} WhatsApp-ready scheduled leads.`);
  let sentCount = 0;
  let failedCount = 0;

  for (let i = 0; i < targets.length; i += 1) {
    const p = targets[i];
    const perm = canContactProspect(p.communicationPermission, p.status);
    if (!perm.allowed) {
      console.log(`SKIP ${p.businessName}: ${perm.reason}`);
      continue;
    }

    const phone = validateAndNormalizePhone(p.publicContactRoute);
    const digits = phone.normalizedE164Digits!;
    if (state.sent[digits] || state.invalid[digits]) {
      console.log(`SKIP ${p.businessName} (${digits}): already in sent/invalid log`);
      continue;
    }

    try {
      const res = await fetch(BRIDGE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipient: digits, message: p.outreachDmDraft }),
      });
      const text = await res.text();
      let json: { success?: boolean; message?: string } = {};
      try {
        json = JSON.parse(text);
      } catch {
        json = { success: false, message: text };
      }

      if (!res.ok || !json.success) {
        throw new Error(json.message || `HTTP ${res.status}`);
      }

      const now = new Date();
      state.sent[digits] = {
        businessName: p.businessName,
        batch: '2026-12-10-Qualified',
        date: now.toISOString().slice(0, 10),
        sentAt: now.toISOString(),
      };
      fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + '\n', 'utf8');

      await prisma.prospect.update({
        where: { id: p.id },
        data: {
          status: 'Contacted',
          draftReviewStatus: 'approved',
          contactVerificationStatus: 'WhatsApp Verified',
          lastContactedAt: now,
          nextFollowUpAt: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000),
          nextAction: 'Day 2 WhatsApp follow-up if no human reply',
          lastDeliveryError: null,
        },
      });

      await prisma.prospectActivity.create({
        data: {
          prospectId: p.id,
          type: 'outreach_sent',
          channel: 'whatsapp',
          summary: `Sent approved WhatsApp message to +${digits}`,
        },
      });

      sentCount += 1;
      console.log(`SENT [${i + 1}/${targets.length}] ${p.businessName} (+${digits})`);
    } catch (err) {
      failedCount += 1;
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`FAILED [${i + 1}/${targets.length}] ${p.businessName} (+${digits}): ${msg}`);

      if (msg.includes('not on WhatsApp') || msg.includes('no LID found')) {
        state.invalid[digits] = {
          businessName: p.businessName,
          reason: msg,
          checkedAt: new Date().toISOString(),
        };
        fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + '\n', 'utf8');
      }

      await prisma.prospect.update({
        where: { id: p.id },
        data: {
          lastDeliveryError: msg.slice(0, 500),
          deliveryRetryCount: { increment: 1 },
          lastDeliveryAttemptAt: new Date(),
          contactVerificationStatus: msg.includes('not on WhatsApp') || msg.includes('no LID found')
            ? 'Not on WhatsApp'
            : p.contactVerificationStatus,
          nextAction: 'Delivery failed — verify mobile number or call directly',
        },
      });

      await prisma.prospectActivity.create({
        data: {
          prospectId: p.id,
          type: 'delivery_failed',
          channel: 'whatsapp',
          summary: `WhatsApp delivery failed for +${digits}: ${msg.slice(0, 200)}`,
        },
      });
    }

    if (i < targets.length - 1) {
      const waitMs = 15000 + Math.round(Math.random() * 10000);
      await sleep(waitMs);
    }
  }

  console.log(`DONE. Sent: ${sentCount}, Failed: ${failedCount}`);
  await prisma.$disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
