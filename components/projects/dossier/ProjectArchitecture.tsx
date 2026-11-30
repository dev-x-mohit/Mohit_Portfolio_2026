'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';
import type { ArchitectureModule, ProjectArchitecture as ArchitectureData } from '@/lib/projects';

interface ProjectArchitectureProps {
  architecture: ArchitectureData;
  accentColor: string;
}

export default function ProjectArchitecture({
  architecture,
  accentColor,
}: ProjectArchitectureProps) {
  const reducedMotion = useReducedMotionSafe();
  const firstModule = architecture.layers[0]?.modules[0] ?? null;
  const [selectedId, setSelectedId] = useState<string | null>(firstModule?.id ?? null);

  if (architecture.layers.length === 0) return null;

  const allModules: ArchitectureModule[] = architecture.layers.flatMap((l) => l.modules);
  const selectedModule = allModules.find((m) => m.id === selectedId) ?? firstModule;

  return (
    <section
      aria-labelledby="architecture-heading"
      className="border-t border-[#C9B9FF]/16 pt-14 sm:pt-16"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#C9B9FF]">
            03 / ARCHITECTURE
          </span>
          <h2
            id="architecture-heading"
            className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#EAE9FF] sm:text-3xl"
          >
            {architecture.heading}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#A0A8C8]">{architecture.caption}</p>
        </div>

        {/* Compact Legend */}
        <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] text-[#A0A8C8]">
          <span className="inline-flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-sm border border-[#91C9FF]/60 bg-[#151B3B]"
              aria-hidden="true"
            />
            Internal Module
          </span>
          <span className="inline-flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-sm border border-dashed"
              style={{ borderColor: accentColor, backgroundColor: `${accentColor}1A` }}
              aria-hidden="true"
            />
            External Service
          </span>
        </div>
      </div>

      {/* Layered Diagram */}
      <div className="mt-8 space-y-4">
        {architecture.layers.map((layer, layerIndex) => (
          <React.Fragment key={layer.id}>
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { duration: 0.45, delay: layerIndex * 0.08, ease: [0.16, 1, 0.3, 1] }
              }
              className="rounded-xl border border-[#C9B9FF]/16 bg-[#090D22]/75 p-4 sm:p-5"
            >
              <div className="mb-3.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#91C9FF]">
                {layer.label}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {layer.modules.map((mod) => {
                  const isSelected = selectedModule?.id === mod.id;
                  const isExternal = mod.kind === 'external';

                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => setSelectedId(mod.id)}
                      aria-pressed={isSelected}
                      className={`group flex flex-col justify-between rounded-lg border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA91] ${
                        isExternal ? 'border-dashed' : 'border-solid'
                      } ${
                        isSelected
                          ? 'bg-[#151B3B] text-[#EAE9FF]'
                          : 'bg-[#090D22]/90 text-[#EAE9FF]/90 hover:bg-[#151B3B]/70'
                      }`}
                      style={{
                        borderColor: isSelected
                          ? accentColor
                          : isExternal
                          ? `${accentColor}55`
                          : 'rgba(201, 185, 255, 0.2)',
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-display text-base font-semibold text-[#EAE9FF]">
                          {mod.name}
                        </span>
                        <span
                          className="mt-1 h-2 w-2 shrink-0 rounded-full"
                          style={{
                            backgroundColor: isSelected
                              ? accentColor
                              : isExternal
                              ? `${accentColor}88`
                              : 'rgba(145, 201, 255, 0.55)',
                          }}
                          aria-hidden="true"
                        />
                      </div>

                      <p className="mt-2 text-xs leading-relaxed text-[#A0A8C8]">
                        {mod.role}
                      </p>

                      {mod.tech && (
                        <div className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#A0A8C8]/80">
                          {mod.tech}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>

            {/* Directional flow connector between layers */}
            {layerIndex < architecture.layers.length - 1 && (
              <div className="flex justify-center" aria-hidden="true">
                <div className="flex flex-col items-center">
                  <div
                    className="h-4 w-px"
                    style={{ backgroundColor: `${accentColor}66` }}
                  />
                  <ArrowDown
                    className="h-3.5 w-3.5 -mt-1"
                    style={{ color: accentColor }}
                  />
                </div>
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Selected Module Focus Bar */}
      {selectedModule && (
        <div
          aria-live="polite"
          className="mt-5 flex flex-col gap-2 rounded-xl border border-[#C9B9FF]/20 bg-[#151B3B]/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#FFAA91]">
              Selected Module · {selectedModule.kind === 'external' ? 'External Service' : 'Internal'}
            </span>
            <div className="mt-1 font-display text-base font-semibold text-[#EAE9FF]">
              {selectedModule.name}
            </div>
            <p className="mt-0.5 text-sm text-[#A0A8C8]">{selectedModule.role}</p>
          </div>
          {selectedModule.tech && (
            <span className="self-start rounded-full border border-[#C9B9FF]/25 px-3 py-1 font-mono text-xs text-[#EAE9FF] sm:self-center">
              {selectedModule.tech}
            </span>
          )}
        </div>
      )}
    </section>
  );
}
