'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';
import { parseEvolution } from '@/lib/projects';

interface ProjectEvolutionProps {
  evolution: string[];
  accentColor: string;
}

export default function ProjectEvolution({
  evolution,
  accentColor,
}: ProjectEvolutionProps) {
  const reducedMotion = useReducedMotionSafe();
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 80%', 'end 50%'],
  });
  const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);

  if (evolution.length === 0) return null;

  return (
    <section
      ref={containerRef}
      aria-labelledby="evolution-heading"
      className="border-t border-[#C9B9FF]/16 pt-14 sm:pt-16"
    >
      <div className="max-w-2xl">
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#C9B9FF]">
          07 / TECHNICAL EVOLUTION
        </span>
        <h2
          id="evolution-heading"
          className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#EAE9FF] sm:text-3xl"
        >
          How the architecture changed
        </h2>
      </div>

      {/* Horizontal scroll-linked rule on desktop */}
      <div className="relative mt-10 hidden lg:block" aria-hidden="true">
        <div className="h-px w-full bg-[#C9B9FF]/20" />
        <motion.div
          style={
            reducedMotion
              ? { scaleX: 1, originX: 0, backgroundColor: accentColor }
              : { scaleX, originX: 0, backgroundColor: accentColor }
          }
          className="absolute inset-y-0 left-0 h-[2px] w-full"
        />
      </div>

      {/* Horizontal on lg+, vertical timeline on mobile/tablet */}
      <div className="mt-6 grid grid-cols-1 gap-6 border-l border-[#C9B9FF]/25 pl-5 lg:mt-8 lg:grid-cols-4 lg:gap-6 lg:border-l-0 lg:pl-0">
        {evolution.map((raw, idx) => {
          const parsed = parseEvolution(raw);

          return (
            <motion.div
              key={raw}
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { duration: 0.4, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }
              }
              className="relative rounded-xl border border-[#C9B9FF]/16 bg-[#090D22]/75 p-5"
            >
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#FFAA91]">
                STEP {String(idx + 1).padStart(2, '0')}
              </span>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm font-semibold text-[#EAE9FF]">
                <span className="text-[#A0A8C8] line-through decoration-[#A0A8C8]/50">
                  {parsed.from}
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#91C9FF]" aria-hidden="true" />
                <span>{parsed.to}</span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#A0A8C8]">
                {parsed.rationale}
              </p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
