import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { prisma } from '@/lib/db';
import { cleanBusinessNameForOutreach, extractPhoneForWhatsApp } from '@/lib/prospects/helpers';
import CustomPreviewRouter from '@/components/preview/custom/CustomPreviewRouter';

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
    return { title: 'Sample Preview | Mohit Lakhara' };
  }
  const cleanName = cleanBusinessNameForOutreach(link.prospect.businessName);
  return {
    title: `${cleanName} — Sample Website Preview | Mohit Lakhara`,
    description: `Responsive mobile-first sample website concept prepared for ${cleanName} (${link.prospect.location}).`,
    robots: { index: false, follow: false },
  };
}

export default async function ProspectPreviewCardPage({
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

  const cleanName = cleanBusinessNameForOutreach(link.prospect.businessName);
  const phone = extractPhoneForWhatsApp(link.prospect.publicContactRoute);

  return (
    <CustomPreviewRouter
      businessName={cleanName}
      niche={link.prospect.niche}
      location={link.prospect.location}
      phone={phone}
      slug={cleanSlug}
    />
  );
}
