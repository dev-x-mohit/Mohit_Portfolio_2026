import type { Metadata } from 'next';
import AboutManifesto from '@/components/about/AboutManifesto';

export const metadata: Metadata = {
  title: 'About | Mohit Lakhara — Full Stack & UI/UX Engineer',
  description:
    'Engineer by craft, builder by habit. Full-stack developer in Jaipur shipping typed TypeScript systems, fast interfaces, and production SaaS.',
  alternates: { canonical: '/about' },
  openGraph: {
    title: 'About | Mohit Lakhara — Full Stack & UI/UX Engineer',
    description:
      'Engineer by craft, builder by habit. Story, experience, stack, principles, and live status.',
    url: 'https://mohitlakhara.vercel.app/about',
    type: 'profile',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About Mohit Lakhara | Kinetic Manifesto',
    description:
      'Full-stack developer in Jaipur shipping typed TypeScript systems, fast interfaces, and production SaaS.',
  },
};

export default function AboutPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': 'https://mohitlakhara.vercel.app/about#profile',
        url: 'https://mohitlakhara.vercel.app/about',
        name: 'About Mohit Lakhara',
        mainEntity: { '@id': 'https://mohitlakhara.vercel.app/#person' },
      },
      {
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
            name: 'About',
            item: 'https://mohitlakhara.vercel.app/about',
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <AboutManifesto />
    </>
  );
}
