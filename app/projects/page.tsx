import type { Metadata } from 'next';
import ProjectNavigator from '@/components/projects/ProjectNavigator';
import { getAllProjects, getProjectCategories } from '@/lib/projects';

export const metadata: Metadata = {
  title: 'Projects | Mohit Lakhara',
  description:
    'Explore Mohit Lakhara’s full-stack web platforms, open-source developer tools, mobile apps, and frontend experiments.',
  alternates: { canonical: '/projects' },
  openGraph: {
    title: 'Projects | Mohit Lakhara',
    description:
      'Production SaaS, AI tools, zero-dependency TypeScript libraries, and cross-platform apps.',
    url: 'https://mohitlakhara.vercel.app/projects',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Projects Navigator | Mohit Lakhara',
    description:
      'Production SaaS, AI tools, zero-dependency TypeScript libraries, and cross-platform apps.',
  },
};

export default function ProjectsPage() {
  const projects = getAllProjects();
  const categories = getProjectCategories();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': 'https://mohitlakhara.vercel.app/projects#collection',
        url: 'https://mohitlakhara.vercel.app/projects',
        name: 'Projects Navigator | Mohit Lakhara',
        author: { '@id': 'https://mohitlakhara.vercel.app/#person' },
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
            name: 'Projects',
            item: 'https://mohitlakhara.vercel.app/projects',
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
      <ProjectNavigator projects={projects} categories={categories} />
    </>
  );
}
