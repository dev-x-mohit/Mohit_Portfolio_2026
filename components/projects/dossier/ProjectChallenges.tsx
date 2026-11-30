'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { parseChallenge } from '@/lib/projects';

interface ProjectChallengesProps {
  challenges: string[];
}

export default function ProjectChallenges({ challenges }: ProjectChallengesProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  if (challenges.length === 0) return null;

  return (
    <section
      aria-labelledby="challenges-heading"
      className="border-t border-[#C9B9FF]/16 pt-14 sm:pt-16"
    >
      <div className="max-w-2xl">
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#C9B9FF]">
          06 / ENGINEERING CHALLENGES
        </span>
        <h2
          id="challenges-heading"
          className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#EAE9FF] sm:text-3xl"
        >
          Incidents &amp; technical resolutions
        </h2>
      </div>

      <div className="mt-8 divide-y divide-[#C9B9FF]/16 border-y border-[#C9B9FF]/16">
        {challenges.map((raw, index) => {
          const parsed = parseChallenge(raw);
          const isExpanded = expandedIndex === index;
          const panelId = `challenge-panel-${index}`;

          return (
            <article key={raw} className="py-5 sm:py-6">
              <button
                type="button"
                aria-expanded={isExpanded}
                aria-controls={panelId}
                onClick={() => setExpandedIndex(isExpanded ? null : index)}
                className="flex w-full items-start justify-between gap-4 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFAA91]"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-[11px] text-[#91C9FF]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="rounded border border-[#C9B9FF]/25 bg-[#151B3B]/70 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#FFAA91]">
                      {parsed.tag}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#EAE9FF] sm:text-xl">
                    {parsed.problem}
                  </h3>
                  <p className="text-sm text-[#A0A8C8]">
                    <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#EAE9FF]/80">
                      Resolution:{' '}
                    </span>
                    {parsed.resolution}
                  </p>
                </div>

                <ChevronDown
                  className={`mt-1 h-4 w-4 shrink-0 text-[#A0A8C8] transition-transform duration-200 ${
                    isExpanded ? 'rotate-180 text-[#FFAA91]' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {isExpanded && (
                <div
                  id={panelId}
                  className="mt-4 rounded-lg border border-[#C9B9FF]/16 bg-[#151B3B]/50 p-4 text-sm leading-relaxed text-[#A0A8C8]"
                >
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#91C9FF]">
                    Why it matters technically
                  </span>
                  <p className="mt-1.5 text-[#EAE9FF]/90">{parsed.whyItMatters}</p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
