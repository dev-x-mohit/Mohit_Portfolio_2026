import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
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

      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-10 mx-auto max-w-[1280px] px-5 pb-28 outline-none sm:px-8 lg:px-12 lg:pt-16 lg:pb-24"
      >
        {/* Top Case Study Bar */}
        <ProjectCaseStudyNav
          project={project}
          allProjects={allProjects}
          prevProject={prevProject}
          nextProject={nextProject}
        />

        {/* SECTION 1: Hero & Visual Stage */}
        <header
          id="overview"
          className="mt-8 grid scroll-mt-24 grid-cols-1 items-center gap-8 lg:mt-12 lg:grid-cols-12 lg:gap-12"
        >
          <div className="lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#FFAA91]">
              {project.category} · {project.year}
            </p>

            <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#EAE9FF] sm:text-5xl lg:text-[3.75rem] lg:leading-[1.03]">
              {project.title}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-[#A0A8C8] sm:text-lg">
              {project.summary}
            </p>

            {/* Primary & Secondary Actions */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              {project.liveLink && (
                <a
                  href={project.liveLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FFAA91] px-6 py-3 text-sm font-semibold text-[#090D22] transition-all hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91] sm:w-auto"
                >
                  <span>Live product</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              )}

              {project.githubLink && (
                <a
                  href={project.githubLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#C9B9FF]/20 bg-[#10162B]/80 px-6 py-3 text-sm font-medium text-[#EAE9FF] transition-colors hover:border-[#C9B9FF]/45 hover:bg-[#151D38] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91] sm:w-auto"
                >
                  <span>View source</span>
                </a>
              )}

              {project.npmLink && (
                <a
                  href={project.npmLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#C9B9FF]/20 bg-[#10162B]/80 px-5 py-3 text-sm font-medium text-[#91C9FF] transition-colors hover:border-[#91C9FF]/50 sm:w-auto"
                >
                  <Package className="h-4 w-4" aria-hidden="true" />
                  <span>NPM</span>
                </a>
              )}

              {project.apkLink && (
                <a
                  href={project.apkLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#C9B9FF]/20 bg-[#10162B]/80 px-5 py-3 text-sm font-medium text-[#C9B9FF] transition-colors hover:border-[#C9B9FF]/50 sm:w-auto"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>APK</span>
                </a>
              )}
            </div>

            {/* Compact Spec Strip */}
            <dl className="mt-7 grid grid-cols-3 gap-4 border-t border-[#C9B9FF]/14 pt-5">
              <div>
                <dt className="text-xs text-[#A0A8C8]">Platform</dt>
                <dd className="mt-1 text-sm font-semibold text-[#EAE9FF]">
                  {getPlatformLabel(project.type)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#A0A8C8]">Language</dt>
                <dd className="mt-1 text-sm font-semibold text-[#EAE9FF]">
                  {project.stats.topLanguage}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#A0A8C8]">Commits</dt>
                <dd className="mt-1 text-sm font-semibold text-[#EAE9FF]">
                  {project.stats.commits}
                </dd>
              </div>
            </dl>
          </div>

          {/* Hero Product Frame */}
          <div className="lg:col-span-7">
            {heroImage && (
              <div className="overflow-hidden rounded-2xl border border-[#C9B9FF]/16 bg-[#0F152B]/85 p-3 shadow-[0_24px_60px_rgba(2,6,23,0.55)] sm:p-4">
                <div className="mb-3 flex items-center gap-1.5 px-1" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#C9B9FF]/25" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#C9B9FF]/25" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#C9B9FF]/25" />
                </div>

                {isHeroMobile ? (
                  <div className="flex justify-center rounded-xl bg-[#070B19] py-6">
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
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#070B19]">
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

        {/* SECTION 2: Backstory, Core Capabilities & Technology Stack */}
        <section
          id="purpose"
          aria-labelledby="overview-heading"
          className="mt-14 grid scroll-mt-24 grid-cols-1 gap-8 border-t border-[#C9B9FF]/14 pt-12 lg:mt-16 lg:grid-cols-12 lg:gap-10 lg:pt-14"
        >
          <div className="lg:col-span-6">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#FFAA91]">
              BACKSTORY
            </span>
            <h2
              id="overview-heading"
              className="mt-2 font-display text-3xl font-bold tracking-tight text-[#EAE9FF] sm:text-4xl"
            >
              Why I built it
            </h2>

            <div className="mt-5 max-w-[60ch] space-y-4 text-base leading-[1.7] text-[#A0A8C8]">
              <ReactMarkdown
                components={{
                  p: ({ children }) => <p className="text-[#A0A8C8]">{children}</p>,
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

          <div className="space-y-4 lg:col-span-6">
            {project.features.length > 0 && (
              <div className="rounded-2xl border border-[#C9B9FF]/14 bg-[#10162B]/80 p-5 sm:p-6">
                <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-[#FFAA91]">
                  Core Capabilities
                </h3>
                <ul className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
                  {project.features.map((feature) => (
                    <li
                      key={feature}
                      className="text-sm leading-relaxed text-[#EAE9FF]/90"
                    >
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-2xl border border-[#C9B9FF]/14 bg-[#10162B]/80 p-5 sm:p-6">
              <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-[#FFAA91]">
                Technology Stack
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-full border border-[#C9B9FF]/16 bg-[#18203D] px-3.5 py-1.5 text-xs font-medium text-[#EAE9FF]/90"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* SECTION 3: Under the Hood (Gallery, Architecture, Challenges, Evolution, Code, Takeaways) */}
        <div id="workbench" className="mt-14 scroll-mt-24 lg:mt-16">
          <ProjectWorkbench project={project} screenshots={screenshots} />
        </div>

        {/* SECTION 4: More Projects Like This & Prev/Next */}
        <section
          id="explore"
          aria-label="Continue exploring"
          className="mt-14 scroll-mt-24 space-y-10 border-t border-[#C9B9FF]/14 pt-12 lg:mt-16 lg:pt-14"
        >
          {relatedProjects.length > 0 && (
            <div>
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#EAE9FF] sm:text-3xl">
                  More projects like this
                </h2>
                <Link
                  href="/projects"
                  className="inline-flex shrink-0 items-center rounded-full border border-[#C9B9FF]/20 bg-[#10162B]/80 px-4 py-2 text-xs font-medium text-[#EAE9FF] transition-colors hover:border-[#FFAA91]/50 hover:text-[#FFAA91]"
                >
                  All projects
                </Link>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
                {relatedProjects.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/projects/${rel.slug}`}
                    className="group flex flex-col justify-between rounded-2xl border border-[#C9B9FF]/14 bg-[#10162B]/75 p-4 transition-colors hover:border-[#FFAA91]/45 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#FFAA91]"
                  >
                    <div>
                      <div className="relative hidden aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#C9B9FF]/12 bg-[#070B19] md:block">
                        <Image
                          src={rel.coverImage}
                          alt={`${rel.title} preview`}
                          fill
                          unoptimized={rel.coverImage.startsWith('https://opengraph.githubassets.com')}
                          sizes="(max-width: 767px) 100vw, 33vw"
                          className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#FFAA91] md:mt-3.5">
                        {rel.indexLabel} · {rel.category}
                      </div>
                      <div className="mt-1 font-display text-lg font-semibold text-[#EAE9FF] transition-colors group-hover:text-[#FFAA91]">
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

          {/* Prev / Next Navigation Cards */}
          <nav aria-label="Adjacent case studies">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <Link
                href={`/projects/${prevProject.slug}`}
                className="group flex flex-col justify-center rounded-2xl border border-[#C9B9FF]/14 bg-[#10162B]/75 p-4 transition-colors hover:border-[#FFAA91]/45 sm:p-5"
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#A0A8C8] transition-colors group-hover:text-[#FFAA91]">
                  <ArrowLeft className="h-3 w-3 transition-transform group-hover:-translate-x-0.5" />
                  <span>Previous · {prevProject.indexLabel}</span>
                </span>
                <span className="mt-1 truncate font-display text-base font-semibold text-[#EAE9FF] transition-colors group-hover:text-[#FFAA91] sm:text-lg">
                  {prevProject.title}
                </span>
              </Link>

              <Link
                href={`/projects/${nextProject.slug}`}
                className="group flex flex-col items-end justify-center rounded-2xl border border-[#C9B9FF]/14 bg-[#10162B]/75 p-4 text-right transition-colors hover:border-[#FFAA91]/45 sm:p-5"
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#A0A8C8] transition-colors group-hover:text-[#FFAA91]">
                  <span>Next · {nextProject.indexLabel}</span>
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="mt-1 truncate font-display text-base font-semibold text-[#EAE9FF] transition-colors group-hover:text-[#FFAA91] sm:text-lg">
                  {nextProject.title}
                </span>
              </Link>
            </div>
          </nav>
        </section>
      </main>
    </div>
  );
}
