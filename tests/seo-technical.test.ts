import { describe, expect, it, vi } from 'vitest';

vi.mock('next/font/google', () => {
  const fontStub = () => ({ variable: '--font-mock' });
  return {
    Chakra_Petch: fontStub,
    Hanken_Grotesk: fontStub,
    JetBrains_Mono: fontStub,
  };
});

import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import { metadata as rootMetadata } from '@/app/layout';
import { metadata as homeMetadata } from '@/app/page';
import { metadata as aboutMetadata } from '@/app/about/page';
import { metadata as projectsMetadata } from '@/app/projects/page';
import { metadata as contactMetadata } from '@/app/contact/page';
import { metadata as privacyMetadata } from '@/app/privacy/page';
import { metadata as adminMetadata } from '@/app/admin/layout';
import {
  generateMetadata as generateProjectMetadata,
  generateStaticParams as generateProjectStaticParams,
} from '@/app/projects/[slug]/page';
import { getAllProjects } from '@/lib/projects';

describe('Technical SEO: robots.txt & sitemap.xml', () => {
  it('configures robots.txt with sitemap and allows public crawling', () => {
    const res = robots();
    const rules = Array.isArray(res.rules) ? res.rules : [res.rules];
    expect(rules[0].userAgent).toBe('*');
    expect(rules[0].allow).toBe('/');
    expect(rules[0].disallow).toContain('/api/');
    expect(res.sitemap).toBe('https://mohitlakhara.vercel.app/sitemap.xml');
  });

  it('generates canonical HTTPS sitemap entries with no admin/api routes or synthetic dates', () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);
    const allProjects = getAllProjects();

    expect(urls).toContain('https://mohitlakhara.vercel.app');
    expect(urls).toContain('https://mohitlakhara.vercel.app/about');
    expect(urls).toContain('https://mohitlakhara.vercel.app/projects');
    expect(urls).toContain('https://mohitlakhara.vercel.app/contact');
    expect(urls).toContain('https://mohitlakhara.vercel.app/privacy');
    expect(entries.length).toBe(5 + allProjects.length);

    for (const entry of entries) {
      expect(entry.url.startsWith('https://mohitlakhara.vercel.app')).toBe(true);
      expect(entry.url).not.toContain('/admin');
      expect(entry.url).not.toContain('/api');
      expect(entry.lastModified).toBeUndefined();
      expect(entry.priority).toBeUndefined();
      expect(entry.changeFrequency).toBeUndefined();
    }
  });
});

describe('Technical SEO: Metadata, Canonicals & Indexing Directives', () => {
  it('does not leak homepage canonical from RootLayout', () => {
    expect(rootMetadata.alternates?.canonical).toBeUndefined();
  });

  it('ensures every indexable route has a unique title, description, and canonical', async () => {
    const projectMeta = await generateProjectMetadata({
      params: Promise.resolve({ slug: 'soloflow' }),
    });

    const pages = [
      { name: 'home', meta: homeMetadata, expectedCanonical: '/' },
      { name: 'about', meta: aboutMetadata, expectedCanonical: '/about' },
      { name: 'projects', meta: projectsMetadata, expectedCanonical: '/projects' },
      { name: 'contact', meta: contactMetadata, expectedCanonical: '/contact' },
      { name: 'privacy', meta: privacyMetadata, expectedCanonical: '/privacy' },
      { name: 'soloflow', meta: projectMeta, expectedCanonical: '/projects/soloflow' },
    ];

    const titles = new Set<string>();
    const descriptions = new Set<string>();

    for (const p of pages) {
      const title = String(p.meta.title || '');
      const desc = String(p.meta.description || '');
      expect(title.length).toBeGreaterThan(10);
      expect(desc.length).toBeGreaterThan(30);
      expect(p.meta.alternates?.canonical).toBe(p.expectedCanonical);
      expect(titles.has(title)).toBe(false);
      expect(descriptions.has(desc)).toBe(false);
      titles.add(title);
      descriptions.add(desc);
    }
  });

  it('marks /admin routes as noindex, nofollow', () => {
    expect(adminMetadata.robots).toMatchObject({
      index: false,
      follow: false,
    });
  });

  it('generates static params matching all projects', () => {
    const params = generateProjectStaticParams();
    const slugs = params.map((p) => p.slug);
    const expectedSlugs = getAllProjects().map((p) => p.slug);
    expect(slugs).toEqual(expectedSlugs);
  });
});
