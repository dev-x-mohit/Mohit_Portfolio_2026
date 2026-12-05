import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { parseDealFromNotes, upsertDealInNotes } from '@/lib/prospects/deals';

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const cleanSlug = slug.trim().toLowerCase();

  const link = await prisma.prospectLink.findUnique({
    where: { slug: cleanSlug },
    include: { prospect: true },
  });

  if (!link) {
    return NextResponse.json({ error: 'Proposal not found' }, { status: 404 });
  }

  const body = await request.json().catch(() => ({}));
  const approverName = typeof body.approverName === 'string' ? body.approverName.trim() : '';
  const packageTier =
    body.packageTier === 'Starter' || body.packageTier === 'Growth' || body.packageTier === 'Custom'
      ? body.packageTier
      : undefined;
  const note = typeof body.note === 'string' ? body.note.trim() : '';

  const currentDeal = parseDealFromNotes(link.prospect.notes, link.prospect.estimatedBudget);
  const tierAmounts: Record<'Starter' | 'Growth' | 'Custom', number> = {
    Starter: 7500,
    Growth: Math.max(currentDeal.totalAmountInr, 10000),
    Custom: Math.max(currentDeal.totalAmountInr, 15000),
  };

  const nextTier: 'Starter' | 'Growth' | 'Custom' = packageTier ?? currentDeal.packageTier;
  const nextDeal = {
    ...currentDeal,
    packageTier: nextTier,
    totalAmountInr: packageTier ? tierAmounts[nextTier] : currentDeal.totalAmountInr,
    approvedAt: new Date().toISOString(),
    approvedBy: approverName || link.prospect.businessName,
  };

  const nextStatus =
    link.prospect.status === 'Won' ? 'Won' : 'Proposal';

  await prisma.prospect.update({
    where: { id: link.prospectId },
    data: {
      status: nextStatus,
      lastResponse: `Approved ${nextTier} proposal${approverName ? ` by ${approverName}` : ''}${note ? `: ${note}` : ''}`,
      notes: upsertDealInNotes(link.prospect.notes, nextDeal),
    },
  });

  await prisma.prospectActivity.create({
    data: {
      prospectId: link.prospectId,
      type: 'proposal_approved',
      channel: 'proposal',
      summary: `Client approved ${nextTier} proposal (/proposal/${cleanSlug})${approverName ? ` — ${approverName}` : ''}`,
    },
  });

  return NextResponse.json({
    ok: true,
    approvedAt: nextDeal.approvedAt,
    packageTier: nextDeal.packageTier,
    totalAmountInr: nextDeal.totalAmountInr,
  });
}
