import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { requireAdminApi } from '@/lib/auth/csrf';
import { recordAdminAuditLog } from '@/lib/auth/audit';
import { prisma } from '@/lib/db';
import { createProspectSchema, normalizeDomain } from '@/lib/prospects/schema';
import {
  generateDefaultColdDm,
  generateDefaultColdEmail,
  generateDefaultFollowUp,
  makeBrandSlug,
} from '@/lib/prospects/helpers';

function csvCell(val: unknown): string {
  const str = String(val ?? '');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search')?.trim() || '';
  const status = searchParams.get('status')?.trim() || '';
  const niche = searchParams.get('niche')?.trim() || '';
  const location = searchParams.get('location')?.trim() || '';
  const minScore = Number(searchParams.get('minScore') || 0);
  const followUpsDue = searchParams.get('followUpsDue') === 'true';
  const openedOnly = searchParams.get('openedOnly') === 'true';
  const sortBy = searchParams.get('sortBy')?.trim() || 'newest';
  const fromDate = searchParams.get('fromDate')?.trim() || '';
  const toDate = searchParams.get('toDate')?.trim() || '';
  const format = searchParams.get('format');
  const pageParam = Math.max(1, Number(searchParams.get('page') || 1) || 1);
  const rawPageSize = searchParams.get('pageSize');
  const pageSize =
    rawPageSize === 'all'
      ? 500
      : Math.min(200, Math.max(10, Number(rawPageSize || 25) || 25));

  const createdAtFilter: Prisma.DateTimeFilter = {};
  if (fromDate) {
    const start = new Date(`${fromDate}T00:00:00.000Z`);
    if (!Number.isNaN(start.getTime())) createdAtFilter.gte = start;
  }
  if (toDate) {
    const end = new Date(`${toDate}T23:59:59.999Z`);
    if (!Number.isNaN(end.getTime())) createdAtFilter.lte = end;
  }

  const orderBy: Prisma.ProspectOrderByWithRelationInput[] =
    sortBy === 'oldest'
      ? [{ createdAt: 'asc' }, { leadScore: 'desc' }]
      : sortBy === 'updated'
        ? [{ updatedAt: 'desc' }, { leadScore: 'desc' }]
        : sortBy === 'score'
          ? [{ leadScore: 'desc' }, { createdAt: 'desc' }]
          : sortBy === 'followup'
            ? [{ nextFollowUpAt: 'asc' }, { leadScore: 'desc' }]
            : [{ createdAt: 'desc' }, { leadScore: 'desc' }];

  const where: Prisma.ProspectWhereInput = {
    ...(status && status !== 'ALL' ? { status } : {}),
    ...(niche && niche !== 'ALL' ? { niche } : {}),
    ...(location && location !== 'ALL'
      ? { location: { contains: location, mode: 'insensitive' } }
      : {}),
    ...(minScore > 0 ? { leadScore: { gte: minScore } } : {}),
    ...(Object.keys(createdAtFilter).length > 0 ? { createdAt: createdAtFilter } : {}),
    ...(openedOnly ? { emails: { some: { openCount: { gt: 0 } } } } : {}),
    ...(followUpsDue
      ? {
          nextFollowUpAt: { lte: new Date() },
          status: { notIn: ['Won', 'Lost', 'Rejected', 'Do Not Contact', 'Do not contact'] },
        }
      : {}),
    ...(search
      ? {
          OR: [
            { businessName: { contains: search, mode: 'insensitive' } },
            { officialWebsite: { contains: search, mode: 'insensitive' } },
            { location: { contains: search, mode: 'insensitive' } },
            { verifiedProblem: { contains: search, mode: 'insensitive' } },
            { decisionMaker: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  if (format === 'csv') {
    const rows = await prisma.prospect.findMany({
      where,
      orderBy,
      take: 1000,
    });

    await recordAdminAuditLog({
      adminUserId: auth.admin.id,
      action: 'prospects_exported_csv',
      targetType: 'Prospect',
      summary: `Exported ${rows.length} outreach prospects to CSV`,
    });

    const header = [
      'Business Name',
      'Website',
      'Niche',
      'Location',
      'Score',
      'Status',
      'Decision Maker',
      'Contact Route',
      'Estimated Budget',
      'Estimated Hours',
      'Verified Problem',
      'Next Action',
      'Next Follow-Up',
      'Last Contacted',
    ].join(',');

    const lines = rows.map((r) =>
      [
        csvCell(r.businessName),
        csvCell(r.officialWebsite),
        csvCell(r.niche),
        csvCell(r.location),
        csvCell(r.leadScore),
        csvCell(r.status),
        csvCell(r.decisionMaker),
        csvCell(r.publicContactRoute),
        csvCell(r.estimatedBudget),
        csvCell(r.estimatedHours),
        csvCell(r.verifiedProblem),
        csvCell(r.nextAction),
        csvCell(r.nextFollowUpAt ? r.nextFollowUpAt.toISOString() : ''),
        csvCell(r.lastContactedAt ? r.lastContactedAt.toISOString() : ''),
      ].join(',')
    );

    return new NextResponse([header, ...lines].join('\n'), {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="client-acquisition-pipeline.csv"',
      },
    });
  }

  const [
    filteredTotal,
    items,
    allCounts,
    followUpsDueCount,
    nicheGroups,
    locationGroups,
    tierACount,
    tierBCount,
    tierCCount,
    tierDCount,
  ] = await Promise.all([
    prisma.prospect.count({ where }),
    prisma.prospect.findMany({
      where,
      orderBy,
      skip: (pageParam - 1) * pageSize,
      take: pageSize,
      include: {
        emails: {
          select: { openCount: true, lastOpenedAt: true, status: true },
        },
        links: {
          select: { id: true, slug: true, targetPath: true, clickCount: true, lastClickedAt: true },
        },
      },
    }),
    prisma.prospect.groupBy({
      by: ['status'],
      _count: { status: true },
    }),
    prisma.prospect.count({
      where: {
        nextFollowUpAt: { lte: new Date() },
        status: { notIn: ['Won', 'Lost', 'Rejected', 'Do Not Contact', 'Do not contact'] },
      },
    }),
    prisma.prospect.groupBy({
      by: ['niche'],
      _count: { niche: true },
      orderBy: { _count: { niche: 'desc' } },
    }),
    prisma.prospect.groupBy({
      by: ['location'],
      _count: { location: true },
      orderBy: { _count: { location: 'desc' } },
      take: 25,
    }),
    prisma.prospect.count({ where: { leadScore: { gte: 80 } } }),
    prisma.prospect.count({ where: { leadScore: { gte: 65, lt: 80 } } }),
    prisma.prospect.count({ where: { leadScore: { gte: 50, lt: 65 } } }),
    prisma.prospect.count({ where: { leadScore: { lt: 50 } } }),
  ]);

  const statusCounts: Record<string, number> = {};
  for (const row of allCounts) {
    statusCounts[row.status] = row._count.status;
  }

  const totalPages = Math.max(1, Math.ceil(filteredTotal / pageSize));

  return NextResponse.json({
    items,
    pagination: {
      page: pageParam,
      pageSize,
      total: filteredTotal,
      totalPages,
    },
    stats: {
      total: Object.values(statusCounts).reduce((a, b) => a + b, 0),
      readyForApproval: statusCounts['Ready for Approval'] || 0,
      qualified: statusCounts['Qualified'] || 0,
      contactedOrReplied: (statusCounts['Contacted'] || 0) + (statusCounts['Replied'] || 0) + (statusCounts['Meeting'] || 0) + (statusCounts['Proposal'] || 0),
      won: statusCounts['Won'] || 0,
      followUpsDue: followUpsDueCount,
      statusCounts,
    },
    demographics: {
      niches: nicheGroups.map((n) => ({ niche: n.niche, count: n._count.niche })),
      locations: locationGroups.map((l) => ({ location: l.location, count: l._count.location })),
      scoreTiers: {
        tierA: tierACount,
        tierB: tierBCount,
        tierC: tierCCount,
        tierD: tierDCount,
      },
    },
  });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const parsed = createProspectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed', details: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  const normalizedDomain = normalizeDomain(data.officialWebsite);
  if (!normalizedDomain) {
    return NextResponse.json({ error: 'Invalid website domain' }, { status: 400 });
  }

  const existing = await prisma.prospect.findUnique({ where: { normalizedDomain } });
  if (existing) {
    return NextResponse.json(
      { error: `Duplicate domain: ${normalizedDomain} already tracked as "${existing.businessName}"`, existingId: existing.id },
      { status: 409 }
    );
  }

  const baseSlug = makeBrandSlug(normalizedDomain);
  const slugConflict = await prisma.prospectLink.findUnique({ where: { slug: baseSlug } });
  const linkSlug = slugConflict ? `${baseSlug}${Date.now().toString().slice(-3)}` : baseSlug;

  const created = await prisma.prospect.create({
    data: {
      businessName: data.businessName,
      officialWebsite: data.officialWebsite,
      normalizedDomain,
      niche: data.niche,
      location: data.location,
      sourceUrl: data.sourceUrl ?? data.officialWebsite,
      evidenceDate: data.evidenceDate ?? new Date().toISOString().slice(0, 10),
      verifiedProblem: data.verifiedProblem,
      decisionMaker: data.decisionMaker,
      publicContactRoute: data.publicContactRoute,
      contactVerificationStatus: data.contactVerificationStatus,
      serviceOffer: data.serviceOffer,
      leadScore: data.leadScore,
      confidenceScore: data.confidenceScore,
      scoreBreakdownJson: JSON.stringify(data.scoreBreakdown ?? {}),
      websiteCategory: data.websiteCategory,
      researchStatus: data.researchStatus,
      estimatedBudget: data.estimatedBudget,
      estimatedDealValueInr: data.estimatedDealValueInr,
      confidence: data.confidence,
      estimatedHours: data.estimatedHours,
      status: data.status,
      communicationPermission: data.communicationPermission,
      draftReviewStatus: data.draftReviewStatus,
      proposalStatus: data.proposalStatus,
      lostReason: data.lostReason,
      acquisitionChannel: data.acquisitionChannel,
      leadSource: data.leadSource,
      outreachShortDraft: data.outreachShortDraft ?? null,
      outreachObjectionReplyDraft: data.outreachObjectionReplyDraft ?? null,
      outreachEmailDraft:
        data.outreachEmailDraft?.trim() ||
        generateDefaultColdEmail({
          businessName: data.businessName,
          officialWebsite: data.officialWebsite,
          verifiedProblem: data.verifiedProblem,
          estimatedBudget: data.estimatedBudget,
          trackedSlug: linkSlug,
        }),
      outreachDmDraft:
        data.outreachDmDraft?.trim() ||
        generateDefaultColdDm({
          businessName: data.businessName,
          verifiedProblem: data.verifiedProblem,
          trackedSlug: linkSlug,
        }),
      outreachFollowUpDraft:
        data.outreachFollowUpDraft?.trim() ||
        generateDefaultFollowUp({
          businessName: data.businessName,
          verifiedProblem: data.verifiedProblem,
        }),
      nextFollowUpAt: data.nextFollowUpAt ? new Date(data.nextFollowUpAt) : null,
      nextAction: data.nextAction,
      notes: data.notes,
      links: {
        create: {
          slug: linkSlug,
          targetPath: '/',
          channel: 'outreach',
        },
      },
      activities: {
        create: {
          type: 'created',
          summary: `Added to pipeline (${data.leadScore}/100, ${data.status})`,
          channel: 'internal',
        },
      },
    },
  });

  await recordAdminAuditLog({
    adminUserId: auth.admin.id,
    action: 'prospect_created',
    targetType: 'Prospect',
    targetId: created.id,
    summary: `Added prospect ${created.businessName} (${created.normalizedDomain})`,
  });

  return NextResponse.json({ prospect: created }, { status: 201 });
}
