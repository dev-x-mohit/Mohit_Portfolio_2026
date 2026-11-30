import type { Metadata } from 'next';
import ContactPageClient from '@/components/contact/ContactPageClient';

export const metadata: Metadata = {
  title: 'Contact Mohit Lakhara | Hire a Full Stack Developer',
  description:
    'Get in touch with Mohit Lakhara — a Full Stack & UI/UX Engineer available for freelance projects, full-time roles, and open-source collaborations.',
  alternates: { canonical: '/contact' },
  openGraph: {
    title: 'Contact Mohit Lakhara | Open Channel',
    description:
      'Send a project brief or reach out directly. Replies within 24 hours.',
    url: 'https://mohitlakhara.vercel.app/contact',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact Mohit Lakhara | Hire a Full Stack Developer',
    description:
      'Available for freelance projects, full-time roles, and open-source collaborations.',
  },
};

export default function ContactPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://mohitlakhara.vercel.app',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Contact',
        item: 'https://mohitlakhara.vercel.app/contact',
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ContactPageClient />
    </>
  );
}
