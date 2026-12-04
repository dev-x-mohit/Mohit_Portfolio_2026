import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

const TRANSPARENT_GIF = Buffer.from(
  'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
  'base64'
);

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;

  if (token && token.length >= 8 && token.length <= 128) {
    try {
      const existing = await prisma.prospectEmail.findUnique({
        where: { trackingToken: token },
        select: {
          id: true,
          prospectId: true,
          openCount: true,
          firstOpenedAt: true,
          subject: true,
          toEmail: true,
        },
      });

      if (existing) {
        const now = new Date();
        await prisma.prospectEmail.update({
          where: { id: existing.id },
          data: {
            openCount: { increment: 1 },
            firstOpenedAt: existing.firstOpenedAt ?? now,
            lastOpenedAt: now,
          },
        });

        if (existing.openCount === 0) {
          await prisma.prospectActivity.create({
            data: {
              prospectId: existing.prospectId,
              type: 'email_opened',
              channel: 'email',
              summary: `Email opened by ${existing.toEmail} ("${existing.subject}")`,
            },
          });
        }
      }
    } catch {
      // Never fail pixel delivery
    }
  }

  return new NextResponse(TRANSPARENT_GIF, {
    status: 200,
    headers: {
      'Content-Type': 'image/gif',
      'Content-Length': String(TRANSPARENT_GIF.length),
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      Pragma: 'no-cache',
      Expires: '0',
    },
  });
}
