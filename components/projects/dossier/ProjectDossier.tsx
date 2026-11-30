import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  Download,
  Package,
} from 'lucide-react';
import ProjectCosmicBackdrop from '@/components/projects/ProjectCosmicBackdrop';
import HeroNavigation from '@/components/hero/HeroNavigation';
import CustomCursor from '@/components/about/CustomCursor';
import ProjectCaseStudyNav from '@/components/projects/dossier/ProjectCaseStudyNav';
import ProjectWorkbench from '@/components/projects/dossier/ProjectWorkbench';
import {
  getPlatformLabel,
  getScreenshotCaption,
  type EnrichedProject,
} from '@/lib/projects';

interface ProjectDossierProps {
  project: EnrichedProject;
  allProjects: EnrichedProject[];
  prevProject: EnrichedProject;
  nextProject: EnrichedProject;
  relatedProjects: EnrichedProject[];
}

export default function ProjectDossier({
  project,
  allProjects,
  prevProject,
  nextProject,
  relatedProjects,
}: ProjectDossierProps) {
  const accent = project.accentColor || '#FFAA91';
  const screenshots =
    project.screenshots && project.screenshots.length > 0
      ? project.screenshots
      : project.coverImage
      ? [project.coverImage]
      : [];

  const heroImage = screenshots[0] || project.coverImage;
  const isHeroMobile =
    heroImage?.toLowerCase().includes('mobile') ||
    project.type === 'mobile';

  const cleanDescription = project.description
    .replace(/^#\s+.+\n+/, '')
    .trim();

  return (
    <div className="relative min-h-[100svh] bg-transparent text-[#EAE9FF]">
      <ProjectCosmicBackdrop />
      <HeroNavigation />
      <CustomCursor />

      <main id="main-content" tabIndex={-1} className="relative z-10 mx-auto max-w-[1280px] px-5 pt-6 pb-24 outline-none sm:px-8 sm:pt-8 lg:px-12 lg:pt-24 lg:pb-24">
        {/* Top Observatory Bar & Sticky Section Jump Rail */}
        <ProjectCaseStudyNav
          project={project}
          allProjects={allProjects}
          prevProject={prevProject}
          nextProject={nextProject}
        />

        {/* SECTION 1: Hero & Visual Stage */}
        <header
          id="overview"
          className="mt-8 grid scroll-mt-36 grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10"
        >
          <div className="lg:col-span-5">
            <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.2em] text-[#91C9FF]">
              <span>
                {project.category} / {project.year}
              </span>
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: accent }}
                aria-hidden="true"
              />
            </div>

            <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-[#EAE9FF] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.03]">
              {project.title}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-[#A0A8C8] sm:text-lg">
              {project.summary}
            </p>

            {/* Compact Spec Strip */}
            <dl className="mt-6 grid grid-cols-3 gap-3 border-y border-[#C9B9FF]/16 py-3.5 font-mono text-xs">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.14em] text-[#A0A8C8]">
                  Platform
                </dt>
                <dd className="mt-1 text-[#EAE9FF]">{getPlatformLabel(project.type)}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.14em] text-[#A0A8C8]">
                  Language
                </dt>
                <dd className="mt-1 text-[#EAE9FF]">{project.stats.topLanguage}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.14em] text-[#A0A8C8]">
                  Commits
                </dt>
                <dd className="mt-1 text-[#EAE9FF]">{project.stats.commits}</dd>
              </div>
            </dl>

            {/* Actions */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {project.liveLink && (
                <a
                  href={project.liveLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  <span>Live Product</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              )}

              {project.githubLink && (
                <a
                  href={project.githubLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost group !pr-2"
                >
                  <span>Source</span>
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C9B9FF]/12 text-[#C9B9FF] transition-colors duration-300 group-hover:bg-[#C9B9FF]/22 group-hover:text-[#EAE9FF]"
                  >
                    <Code2 className="h-[18px] w-[18px]" />
                  </span>
                </a>
              )}

              {project.npmLink && (
                <a
                  href={project.npmLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-tertiary"
                >
                  <Package className="h-4 w-4 text-[#91C9FF]" />
                  <span>NPM</span>
                </a>
              )}

              {project.apkLink && (
                <a
                  href={project.apkLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-tertiary"
                >
                  <Download className="h-4 w-4 text-[#C9B9FF]" />
                  <span>APK</span>
                </a>
              )}
            </div>
          </div>

          {/* Hero Product Screenshot */}
          <div className="lg:col-span-7">
            {heroImage && (
              <div className="relative overflow-hidden rounded-2xl border border-[#C9B9FF]/20 bg-[#090D22]/85 p-2 sm:p-3">
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
                  style={{ backgroundColor: accent }}
                  aria-hidden="true"
                />
                {isHeroMobile ? (
                  <div className="flex justify-center rounded-xl bg-[#020617] py-6">
                    <div className="relative aspect-[16/10] w-full max-w-xl overflow-hidden rounded-lg">
                      <Image
                        src={heroImage}
                        alt={getScreenshotCaption(heroImage, project.title)}
                        fill
                        priority
                        unoptimized={heroImage.startsWith('https://opengraph.githubassets.com')}
                        sizes="(max-width: 1024px) 100vw, 680px"
                        className="object-contain"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#020617]">
                    <Image
                      src={heroImage}
                      alt={getScreenshotCaption(heroImage, project.title)}
                      fill
                      priority
                      unoptimized={heroImage.startsWith('https://opengraph.githubassets.com')}
                      sizes="(max-width: 1024px) 100vw, 720px"
                      className="object-cover object-top"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        {/* SECTION 2: Concise Overview, Capabilities & Stack */}
        <section
          id="purpose"
          aria-labelledby="overview-heading"
          className="mt-14 grid scroll-mt-36 grid-cols-1 gap-8 border-t border-[#C9B9FF]/16 pt-12 lg:grid-cols-12"
        >
          <div className="lg:col-span-7">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#C9B9FF]">
              THE BACKSTORY
            </span>
            <h2
              id="overview-heading"
              className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#EAE9FF] sm:text-3xl"
            >
              Why I built it
            </h2>

            <div className="mt-4 max-w-[65ch] space-y-4 text-base leading-[1.7] text-[#EAE9FF]/90">
              <ReactMarkdown
                components={{
                  p: ({ children }) => <p className="text-[#EAE9FF]/90">{children}</p>,
                  code: ({ children }) => (
                    <code className="rounded bg-[#151B3B] px-1.5 py-0.5 font-mono text-sm text-[#FFAA91]">
                      {children}
                    </code>
                  ),
                  strong: ({ children }) => (
                    <strong className="font-semibold text-[#EAE9FF]">{children}</strong>
                  ),
                }}
              >
                {cleanDescription}
              </ReactMarkdown>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            {project.features.length > 0 && (
              <div className="rounded-xl border border-[#C9B9FF]/16 bg-[#090D22]/80 p-5">
                <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-[#FFAA91]">
                  Core Capabilities
                </h3>
                <ul className="mt-3.5 space-y-2.5">
                  {project.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-sm text-[#EAE9FF]/90"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#91C9FF]" aria-hidden="true" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-xl border border-[#C9B9FF]/16 bg-[#090D22]/80 p-5">
              <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-[#C9B9FF]">
                Technology Stack
              </h3>
              <ul className="mt-3.5 flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-md border border-[#C9B9FF]/20 bg-[#151B3B]/70 px-2.5 py-1 font-mono text-xs text-[#EAE9FF]/90"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* SECTION 3: Adaptive Engineering Workbench (Tabs for Gallery, Architecture, Challenges, Evolution, Code, Takeaways) */}
        <div id="workbench" className="mt-14 scroll-mt-36">
          <ProjectWorkbench project={project} screenshots={screenshots} />
        </div>

        {/* SECTION 4: Related Systems & Adjacent Navigation */}
        <section
          id="explore"
          aria-label="Continue exploring"
          className="mt-14 scroll-mt-36 space-y-10 border-t border-[#C9B9FF]/18 pt-12"
        >
          {relatedProjects.length > 0 && (
            <div>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#C9B9FF]">
                    MORE LIKE THIS
                  </span>
                  <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#EAE9FF]">
                    More projects like this
                  </h2>
                </div>
                <Link href="/projects" className="btn-tertiary">
                  <span>All Projects</span>
                </Link>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {relatedProjects.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/projects/${rel.slug}`}
                    className="group flex flex-col justify-between rounded-xl border border-[#C9B9FF]/18 bg-[#090D22]/80 p-4 transition-colors hover:border-[#FFAA91]/50 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#FFAA91]"
                  >
                    <div>
                      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-[#C9B9FF]/14 bg-[#020617]">
                        <Image
                          src={rel.coverImage}
                          alt={`${rel.title} preview`}
                          fill
                          unoptimized={rel.coverImage.startsWith('https://opengraph.githubassets.com')}
                          sizes="(max-width: 767px) 100vw, 33vw"
                          className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[#91C9FF]">
                        {rel.indexLabel} · {rel.category}
                      </div>
                      <div className="mt-1 font-display text-lg font-semibold text-[#EAE9FF] group-hover:text-[#FFAA91]">
                        {rel.title}
                      </div>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#A0A8C8]">
                      {rel.summary}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Prev / Next Orbit Navigation */}
          <nav
            aria-label="Adjacent case studies"
            className="space-y-3"
          >
            <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.14em] text-[#A0A8C8]">
              <span>Keep reading</span>
              <span className="hidden sm:inline">← / → to switch · ⌘K to search</span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Link
                href={`/projects/${prevProject.slug}`}
                className="group flex items-center gap-4 rounded-xl border border-[#C9B9FF]/18 bg-[#090D22]/80 p-4 transition-colors hover:border-[#FFAA91]/55 hover:bg-[#151B3B]/65 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#FFAA91]"
              >
                <div className="relative hidden aspect-[16/10] w-24 shrink-0 overflow-hidden rounded-lg border border-[#C9B9FF]/16 bg-[#020617] sm:block">
                  <Image
                    src={prevProject.coverImage}
                    alt=""
                    fill
                    unoptimized={prevProject.coverImage.startsWith('https://opengraph.githubassets.com')}
                    sizes="96px"
                    className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#A0A8C8] group-hover:text-[#FFAA91]">
                    <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
                    <span>Previous · {prevProject.indexLabel}</span>
                  </span>
                  <div className="mt-1.5 truncate font-display text-lg font-semibold text-[#EAE9FF] group-hover:text-[#FFAA91] sm:text-xl">
                    {prevProject.title}
                  </div>
                  <div className="mt-0.5 truncate font-mono text-xs text-[#A0A8C8]">
                    {prevProject.category} · {prevProject.year}
                  </div>
                </div>
              </Link>

              <Link
                href={`/projects/${nextProject.slug}`}
                className="group flex items-center justify-end gap-4 rounded-xl border border-[#C9B9FF]/18 bg-[#090D22]/80 p-4 text-right transition-colors hover:border-[#91C9FF]/55 hover:bg-[#151B3B]/65 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#FFAA91]"
              >
                <div className="min-w-0 flex-1">
                  <span className="inline-flex items-center justify-end gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#A0A8C8] group-hover:text-[#91C9FF]">
                    <span>Next · {nextProject.indexLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                  <div className="mt-1.5 truncate font-display text-lg font-semibold text-[#EAE9FF] group-hover:text-[#91C9FF] sm:text-xl">
                    {nextProject.title}
                  </div>
                  <div className="mt-0.5 truncate font-mono text-xs text-[#A0A8C8]">
                    {nextProject.category} · {nextProject.year}
                  </div>
                </div>
                <div className="relative hidden aspect-[16/10] w-24 shrink-0 overflow-hidden rounded-lg border border-[#C9B9FF]/16 bg-[#020617] sm:block">
                  <Image
                    src={nextProject.coverImage}
                    alt=""
                    fill
                    unoptimized={nextProject.coverImage.startsWith('https://opengraph.githubassets.com')}
                    sizes="96px"
                    className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
              </Link>
            </div>
          </nav>
        </section>
      </main>
    </div>
  );
}
