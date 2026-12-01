import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { requireAdminApi } from '@/lib/auth/csrf';
import { prisma } from '@/lib/db';
import { recordAdminAuditLog } from '@/lib/auth/audit';

function csvCell(val: unknown): string {
  const str = String(val ?? '');
  // Neutralize CSV formula injection (=, +, -, @, tab, CR)
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search')?.trim() || '';
  const status = searchParams.get('status')?.trim() || '';
  const priority = searchParams.get('priority')?.trim() || '';
  const projectType = searchParams.get('projectType')?.trim() || '';
  const tag = searchParams.get('tag')?.trim() || '';
  const includeArchived = searchParams.get('archived') === 'true';
  const format = searchParams.get('format');
  const sortBy = searchParams.get('sortBy') || 'createdAt';
  const sortDir = searchParams.get('sortDir') === 'asc' ? 'asc' : 'desc';
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get('pageSize') || 20)));

  const where: Prisma.LeadWhereInput = {
    ...(includeArchived ? {} : { archivedAt: null }),
    ...(status && status !== 'ALL' ? { status } : {}),
    ...(priority && priority !== 'ALL' ? { priority } : {}),
    ...(projectType && projectType !== 'ALL' ? { projectType } : {}),
    ...(tag && tag !== 'ALL' ? { tagsJson: { contains: tag } } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search } },
            { email: { contains: search } },
            { organization: { contains: search } },
            { submissionReference: { contains: search } },
            { projectType: { contains: search } },
            { tagsJson: { contains: search } },
          ],
        }
      : {}),
  };

  const orderBy: Prisma.LeadOrderByWithRelationInput =
    sortBy === 'priority'
      ? { priority: sortDir }
      : sortBy === 'status'
        ? { status: sortDir }
        : sortBy === 'followUpAt'
          ? { followUpAt: sortDir }
          : { createdAt: sortDir };

  if (format === 'csv') {
    const rows = await prisma.lead.findMany({
      where,
      orderBy,
      take: 1000,
    });

    await recordAdminAuditLog({
      adminUserId: auth.admin.id,
      action: 'leads_exported_csv',
      targetType: 'Lead',
      summary: `Exported ${rows.length} leads to CSV`,
    });

    const header = [
      'Reference',
      'Name',
      'Email',
      'Organization',
      'Project Type',
      'Budget',
      'Timeline',
      'Status',
      'Priority',
      'Source',
      'Campaign',
      'Follow-Up',
      'Created At',
    ].join(',');

    const lines = rows.map((r) =>
      [
        csvCell(r.submissionReference),
        csvCell(r.name),
        csvCell(r.email),
        csvCell(r.organization),
        csvCell(r.projectType),
        csvCell(r.budgetRange),
        csvCell(r.timeline),
        csvCell(r.status),
        csvCell(r.priority),
        csvCell(r.lastTouchSource || r.referrerCategory || 'direct'),
        csvCell(r.lastTouchCampaign),
        csvCell(r.followUpAt ? r.followUpAt.toISOString() : ''),
        csvCell(r.createdAt.toISOString()),
      ].join(',')
    );

    return new NextResponse([header, ...lines].join('\n'), {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="portfolio-leads.csv"',
      },
    });
  }

  const [total, items] = await Promise.all([
    prisma.lead.count({ where }),
    prisma.lead.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        submissionReference: true,
        name: true,
        email: true,
        organization: true,
        projectType: true,
        budgetRange: true,
        timeline: true,
        status: true,
        priority: true,
        tagsJson: true,
        followUpAt: true,
        firstTouchSource: true,
        lastTouchSource: true,
        lastTouchCampaign: true,
        referrerCategory: true,
        needsManualReview: true,
        archivedAt: true,
        createdAt: true,
      },
    }),
  ]);

  return NextResponse.json({
    items,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    },
  });
}
