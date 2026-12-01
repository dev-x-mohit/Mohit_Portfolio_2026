'use client';

import React, { useMemo, useState } from 'react';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';
import { motion } from 'framer-motion';
import ProjectGallery from '@/components/projects/dossier/ProjectGallery';
import ProjectArchitecture from '@/components/projects/dossier/ProjectArchitecture';
import ProjectCodeSpotlight from '@/components/projects/dossier/ProjectCodeSpotlight';
import ProjectChallenges from '@/components/projects/dossier/ProjectChallenges';
import ProjectEvolution from '@/components/projects/dossier/ProjectEvolution';
import {
  getProjectArchitecture,
  hasSubstantialCodeSnippet,
  type EnrichedProject,
} from '@/lib/projects';

type TabId = 'architecture' | 'gallery' | 'challenges' | 'evolution' | 'code' | 'learnings';

interface ProjectWorkbenchProps {
  project: EnrichedProject;
  screenshots: string[];
}

export default function ProjectWorkbench({
  project,
  screenshots,
}: ProjectWorkbenchProps) {
  const reducedMotion = useReducedMotionSafe();
  const accent = project.accentColor || '#FFAA91';
  const architecture = useMemo(() => getProjectArchitecture(project), [project]);
  const hasGallery = screenshots.length > 1;
  const hasChallenges = Boolean(project.challenges && project.challenges.length > 0);
  const hasEvolution = Boolean(project.techEvolution && project.techEvolution.length > 0);
  const hasCode = hasSubstantialCodeSnippet(project.codeSnippet);
  const hasLearnings = Boolean(project.learned && project.learned.length > 0);

  const tabs = useMemo(() => {
    const list: { id: TabId; label: string; count?: number }[] = [];
    if (hasGallery) {
      list.push({ id: 'gallery', label: 'Interface Gallery', count: screenshots.length });
    }
    list.push({
      id: 'architecture',
      label: 'Architecture',
      count: architecture.layers.length,
    });
    if (hasChallenges) {
      list.push({
        id: 'challenges',
        label: 'Challenges',
        count: project.challenges?.length,
      });
    }
    if (hasEvolution) {
      list.push({
        id: 'evolution',
        label: 'Evolution',
        count: project.techEvolution?.length,
      });
    }
    if (hasCode) {
      list.push({ id: 'code', label: 'Code' });
    }
    if (hasLearnings) {
      list.push({
        id: 'learnings',
        label: 'Takeaways',
        count: project.learned?.length,
      });
    }
    return list;
  }, [
    hasGallery,
    screenshots.length,
    architecture.layers.length,
    hasChallenges,
    project.challenges?.length,
    hasEvolution,
    project.techEvolution?.length,
    hasCode,
    hasLearnings,
    project.learned?.length,
  ]);

  const [activeTab, setActiveTab] = useState<TabId>(tabs[0]?.id ?? 'architecture');
  const resolvedTab = tabs.some((t) => t.id === activeTab)
    ? activeTab
    : tabs[0]?.id ?? 'architecture';

  return (
    <section
      aria-label="Engineering workbench"
      className="scroll-mt-24 border-t border-[#C9B9FF]/16 pt-12"
    >
      {/* Workbench Tab Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="font-mono text-sm uppercase tracking-[0.18em] text-[#C9B9FF]">
            UNDER THE HOOD
          </span>
          <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-[#EAE9FF] sm:text-3xl">
            Dig into the build
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Case study sections"
          className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#C9B9FF]/18 bg-[#090D22]/80 p-1.5"
        >
          {tabs.map((tab) => {
            const isSelected = resolvedTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                id={`tab-${tab.id}`}
                aria-selected={isSelected}
                aria-controls={`panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91] lg:min-h-0 ${
                  isSelected
                    ? 'bg-[#FFAA91] font-semibold text-[#090D22]'
                    : 'text-[#A0A8C8] hover:text-[#EAE9FF]'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`text-[10px] ${
                      isSelected ? 'text-[#090D22]/75' : 'text-[#A0A8C8]/65'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Tab Panel */}
      <motion.div
        key={resolvedTab}
        role="tabpanel"
        id={`panel-${resolvedTab}`}
        aria-labelledby={`tab-${resolvedTab}`}
        initial={reducedMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.22 }}
        className="mt-6 [&>section]:border-t-0 [&>section]:pt-2"
      >
        {resolvedTab === 'gallery' && hasGallery && (
          <ProjectGallery
            screenshots={screenshots}
            projectTitle={project.title}
            accentColor={accent}
          />
        )}

        {resolvedTab === 'architecture' && (
          <ProjectArchitecture architecture={architecture} accentColor={accent} />
        )}

        {resolvedTab === 'challenges' && project.challenges && (
          <ProjectChallenges challenges={project.challenges} />
        )}

        {resolvedTab === 'evolution' && project.techEvolution && (
          <ProjectEvolution
            evolution={project.techEvolution}
            accentColor={accent}
          />
        )}

        {resolvedTab === 'code' && hasCode && (
          <ProjectCodeSpotlight
            codeSnippet={project.codeSnippet}
            topLanguage={project.stats.topLanguage}
            projectTitle={project.title}
          />
        )}

        {resolvedTab === 'learnings' && project.learned && (
          <section aria-labelledby="learnings-heading">
            <div className="max-w-2xl">
              <span className="font-mono text-sm uppercase tracking-[0.18em] text-[#C9B9FF]">
                TECHNICAL TAKEAWAYS
              </span>
              <h3
                id="learnings-heading"
                className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#EAE9FF]"
              >
                What building {project.title} reinforced
              </h3>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {project.learned.map((item, idx) => (
                <div
                  key={item}
                  className="rounded-xl border border-[#C9B9FF]/16 bg-[#090D22]/75 p-5"
                >
                  <span className="font-mono text-xs text-[#91C9FF]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <p className="mt-2 text-sm leading-relaxed text-[#EAE9FF]/90 sm:text-base">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </motion.div>
    </section>
  );
}
