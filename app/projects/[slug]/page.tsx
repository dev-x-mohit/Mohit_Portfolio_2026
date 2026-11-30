import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProjectDossier from '@/components/projects/dossier/ProjectDossier';
import {
  getAdjacentProjects,
  getAllProjects,
  getProjectBySlug,
  getRelatedProjects,
} from '@/lib/projects';

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllProjects().map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return {
      title: 'Project Not Found | Mohit Lakhara',
    };
  }

  return {
    title: `${project.title} — Case Study | Mohit Lakhara`,
    description: project.summary,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title: `${project.title} — Case Study | Mohit Lakhara`,
      description: project.summary,
      url: `https://mohitlakhara.vercel.app/projects/${project.slug}`,
      type: 'article',
      images: project.coverImage ? [{ url: project.coverImage }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${project.title} — Case Study | Mohit Lakhara`,
      description: project.summary,
      images: project.coverImage ? [project.coverImage] : undefined,
    },
  };
}

export default async function ProjectCaseStudyPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const allProjects = getAllProjects();
  const adjacent = getAdjacentProjects(project.slug) ?? {
    prev: project,
    next: project,
  };
  const relatedProjects = getRelatedProjects(project.slug, 3);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        '@id': `https://mohitlakhara.vercel.app/projects/${project.slug}#software`,
        name: project.title,
        description: project.summary,
        applicationCategory: project.category,
        operatingSystem: project.type === 'mobile' ? 'iOS, Android' : 'Web',
        url: project.liveLink || `https://mohitlakhara.vercel.app/projects/${project.slug}`,
        codeRepository: project.githubLink || undefined,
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
          {
            '@type': 'ListItem',
            position: 3,
            name: project.title,
            item: `https://mohitlakhara.vercel.app/projects/${project.slug}`,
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
      <ProjectDossier
        project={project}
        allProjects={allProjects}
        prevProject={adjacent.prev}
        nextProject={adjacent.next}
        relatedProjects={relatedProjects}
      />
    </>
  );
}
