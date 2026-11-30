import type { MetadataRoute } from 'next';
import { getAllProjects } from '@/lib/projects';

const BASE_URL = 'https://mohitlakhara.vercel.app';

export default function sitemap(): MetadataRoute.Sitemap {
  const projectRoutes: MetadataRoute.Sitemap = getAllProjects().map((project) => ({
    url: `${BASE_URL}/projects/${project.slug}`,
  }));

  return [
    { url: BASE_URL },
    { url: `${BASE_URL}/about` },
    { url: `${BASE_URL}/projects` },
    ...projectRoutes,
    { url: `${BASE_URL}/contact` },
    { url: `${BASE_URL}/privacy` },
  ];
}
