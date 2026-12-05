import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getAdminSession } from '@/lib/auth/session';
import {
  hasDealMetadata,
  parseDealFromNotes,
  upsertDealInNotes,
  type DealRecord,
} from '@/lib/prospects/deals';

export const dynamic = 'force-dynamic';

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const allProspects = await prisma.prospect.findMany({
    where: { status: { notIn: ['Rejected', 'Do Not Contact', 'Lost'] } },
    orderBy: [{ updatedAt: 'desc' }],
    select: {
      id: true,
      businessName: true,
      niche: true,
      location: true,
      status: true,
      publicContactRoute: true,
      estimatedBudget: true,
      notes: true,
      links: { select: { slug: true, targetPath: true, clickCount: true }, take: 1 },
    },
  });

  const activeDeals = allProspects
    .filter(
      (p) =>
        ['Meeting', 'Proposal', 'Won'].includes(p.status) ||
        hasDealMetadata(p.notes)
    )
    .map((p) => ({
      ...p,
      deal: parseDealFromNotes(p.notes, p.estimatedBudget),
    }));

  const candidates = allProspects.map((p) => ({
    id: p.id,
    businessName: p.businessName,
    niche: p.niche,
    location: p.location,
    status: p.status,
    estimatedBudget: p.estimatedBudget,
  }));

  return NextResponse.json({ deals: activeDeals, candidates });
}

export async function PATCH(request: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { prospectId, status, deal } = body as {
    prospectId?: string;
    status?: string;
    deal?: Partial<DealRecord>;
  };

  if (!prospectId) {
    return NextResponse.json({ error: 'prospectId is required' }, { status: 400 });
  }

  const existing = await prisma.prospect.findUnique({ where: { id: prospectId } });
  if (!existing) {
    return NextResponse.json({ error: 'Prospect not found' }, { status: 404 });
  }

  const currentDeal = parseDealFromNotes(existing.notes, existing.estimatedBudget);
  const mergedDeal: DealRecord = { ...currentDeal, ...(deal || {}) };
  const nextNotes = upsertDealInNotes(existing.notes, mergedDeal);

  const updated = await prisma.prospect.update({
    where: { id: prospectId },
    data: {
      notes: nextNotes,
      ...(status ? { status } : {}),
    },
  });

  return NextResponse.json({
    prospect: updated,
    deal: mergedDeal,
  });
}
