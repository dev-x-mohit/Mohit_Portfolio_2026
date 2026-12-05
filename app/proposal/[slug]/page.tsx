import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { prisma } from '@/lib/db';
import { getAdminSession } from '@/lib/auth/session';
import { cleanBusinessNameForOutreach } from '@/lib/prospects/helpers';
import { parseDealFromNotes } from '@/lib/prospects/deals';
import ProposalClient from '@/components/proposal/ProposalClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const link = await prisma.prospectLink.findUnique({
    where: { slug: slug.toLowerCase() },
    include: { prospect: { select: { businessName: true, location: true } } },
  });
  if (!link) {
    return { title: 'Website Proposal | Mohit Lakhara' };
  }
  const cleanName = cleanBusinessNameForOutreach(link.prospect.businessName);
  return {
    title: `${cleanName} — Website Proposal | Mohit Lakhara`,
    description: `Website scope, deliverables, and milestone schedule prepared for ${cleanName} (${link.prospect.location}).`,
    robots: { index: false, follow: false },
  };
}

export default async function ShareableProposalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cleanSlug = slug.trim().toLowerCase();

  const link = await prisma.prospectLink.findUnique({
    where: { slug: cleanSlug },
    include: { prospect: true },
  });

  if (!link) {
    notFound();
  }

  const admin = await getAdminSession();
  if (!admin) {
    try {
      await prisma.prospectActivity.create({
        data: {
          prospectId: link.prospectId,
          type: 'proposal_viewed',
          channel: 'proposal',
          summary: `Client opened shareable proposal /proposal/${cleanSlug}`,
        },
      });
    } catch {
      // ignore logging error
    }
  }

  const cleanName = cleanBusinessNameForOutreach(link.prospect.businessName);
  const initialDeal = parseDealFromNotes(link.prospect.notes, link.prospect.estimatedBudget);

  return (
    <ProposalClient
      slug={cleanSlug}
      businessName={cleanName}
      niche={link.prospect.niche}
      location={link.prospect.location}
      verifiedProblem={link.prospect.verifiedProblem}
      serviceOffer={link.prospect.serviceOffer}
      initialDeal={initialDeal}
    />
  );
}
