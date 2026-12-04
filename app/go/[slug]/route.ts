import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const cleanSlug = slug.trim().toLowerCase();

  let targetPath = '/';

  if (cleanSlug) {
    try {
      const link = await prisma.prospectLink.findUnique({
        where: { slug: cleanSlug },
        select: {
          id: true,
          prospectId: true,
          targetPath: true,
          clickCount: true,
          firstClickedAt: true,
        },
      });

      if (link) {
        targetPath = link.targetPath.startsWith('/') ? link.targetPath : '/';
        const now = new Date();
        await prisma.prospectLink.update({
          where: { id: link.id },
          data: {
            clickCount: { increment: 1 },
            firstClickedAt: link.firstClickedAt ?? now,
            lastClickedAt: now,
          },
        });

        await prisma.prospectActivity.create({
          data: {
            prospectId: link.prospectId,
            type: 'link_clicked',
            channel: 'link',
            summary: `Clicked tracked link /go/${cleanSlug} (→ ${targetPath})`,
          },
        });
      }
    } catch {
      // Never block redirect on tracking error
    }
  }

  const dest = new URL(targetPath, request.url);
  return NextResponse.redirect(dest, 307);
}
