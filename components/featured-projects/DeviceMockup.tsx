'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';
import { CINEMATIC_SPRING, VIEWPORT_ONCE } from '@/components/motion/StaggerReveal';
import type { FeaturedProjectItem, ProjectScreenshot } from './projects.data';

interface DeviceMockupProps {
  project: FeaturedProjectItem;
  priority?: boolean;
  isFirst?: boolean;
}

function ScreenshotSwitcher({
  screenshots,
  activeIndex,
  onSelect,
  accent,
}: {
  screenshots: ProjectScreenshot[];
  activeIndex: number;
  onSelect: (index: number) => void;
  accent: string;
}) {
  if (screenshots.length <= 1) return null;

  return (
    <div
      className="mt-3 flex flex-wrap items-center justify-center gap-1.5"
      role="tablist"
      aria-label="Project view screenshots"
    >
      {screenshots.map((shot, idx) => {
        const isActive = idx === activeIndex;
        return (
          <button
            key={shot.src}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(idx)}
            style={
              isActive
                ? { borderColor: accent, color: '#EAE9FF', backgroundColor: 'rgba(21, 27, 59, 0.92)' }
                : undefined
            }
            className={`min-h-[38px] rounded-full border px-3 py-1.5 font-mono text-[11px] tracking-[0.08em] transition-all lg:min-h-0 lg:py-1 ${
              isActive
                ? ''
                : 'border-[#C9B9FF]/16 bg-[#090D22]/75 text-[#A0A8C8] hover:border-[#C9B9FF]/35 hover:text-[#EAE9FF]'
            }`}
          >
            {shot.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Tailored device mockup matching the exact screenshot aspect ratio & type:
 * - 'browser': 16:10 desktop frame (e.g. 2880x1800 / 1280x800)
 * - 'phone':   375:812 portrait phone frame with ambient stage
 * - 'dual':    16:10 desktop browser + overlapping 414:896 mobile phone
 */
export default function DeviceMockup({
  project,
  priority = false,
  isFirst = false,
}: DeviceMockupProps) {
  const reducedMotion = useReducedMotionSafe();
  const [activeIndex, setActiveIndex] = useState(0);

  const screenshots: ProjectScreenshot[] =
    project.screenshots && project.screenshots.length > 0
      ? project.screenshots
      : [{ src: project.screenshot, label: 'Preview', alt: project.alt }];

  const currentShot = screenshots[activeIndex] ?? screenshots[0];
  const domain = project.liveUrl.replace('https://', '');
  const loading = priority ? 'eager' : 'lazy';

  const frameInitial = reducedMotion
    ? false
    : { y: 100, scale: isFirst ? 0.8 : 0.94, opacity: 0 };

  const frameAnimate = { y: 0, scale: 1, opacity: 1 };

  const screenInitial = reducedMotion ? false : { scale: 1.1 };
  const screenAnimate = { scale: 1 };

  if (project.frame === 'phone') {
    return (
      <motion.div
        className="fp-phone-stage"
        initial={frameInitial}
        whileInView={frameAnimate}
        viewport={VIEWPORT_ONCE}
        transition={CINEMATIC_SPRING}
      >
        <div className="fp-phone">
          <div className="fp-phone__screen">
            <div className="fp-phone__notch" aria-hidden="true" />
            <motion.div
              className="relative h-full w-full"
              initial={screenInitial}
              whileInView={screenAnimate}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: reducedMotion ? 0 : 1.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <Image
                src={currentShot.src}
                alt={currentShot.alt}
                fill
                priority={priority}
                loading={loading}
                sizes="(max-width: 767px) 55vw, 240px"
                className="fp-phone__img"
              />
            </motion.div>
          </div>
        </div>
        <ScreenshotSwitcher
          screenshots={screenshots}
          activeIndex={activeIndex}
          onSelect={setActiveIndex}
          accent={project.accent}
        />
      </motion.div>
    );
  }

  if (project.frame === 'dual' && project.mobileScreenshot) {
    return (
      <motion.div
        className="fp-dual-stage flex-col"
        initial={frameInitial}
        whileInView={frameAnimate}
        viewport={VIEWPORT_ONCE}
        transition={CINEMATIC_SPRING}
      >
        <div className="relative w-full">
          <div className="fp-dual-browser">
            <div className="fp-browser__bar" aria-hidden="true">
              <span className="fp-browser__dots">
                <i />
                <i />
                <i />
              </span>
              <span className="fp-browser__url">{domain}</span>
              <span className="fp-browser__spacer" />
            </div>
            <div className="fp-browser__screen">
              <motion.div
                className="relative h-full w-full"
                initial={screenInitial}
                whileInView={screenAnimate}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: reducedMotion ? 0 : 1.2, ease: [0.16, 1, 0.3, 1] }}
              >
                <Image
                  src={currentShot.src}
                  alt={currentShot.alt}
                  fill
                  priority={priority}
                  loading={loading}
                  sizes="(max-width: 1023px) 84vw, 44vw"
                  className="fp-browser__img"
                />
              </motion.div>
            </div>
          </div>

          <div className="fp-dual-phone" aria-hidden="true">
            <div className="fp-phone__screen">
              <div className="fp-phone__notch" />
              <Image
                src={project.mobileScreenshot}
                alt=""
                fill
                loading="lazy"
                sizes="(max-width: 767px) 28vw, 150px"
                className="fp-phone__img"
              />
            </div>
          </div>
        </div>

        <ScreenshotSwitcher
          screenshots={screenshots}
          activeIndex={activeIndex}
          onSelect={setActiveIndex}
          accent={project.accent}
        />
      </motion.div>
    );
  }

  // Default: 'browser' (exact 16:10 desktop screenshot)
  return (
    <motion.div
      className="w-full"
      initial={frameInitial}
      whileInView={frameAnimate}
      viewport={VIEWPORT_ONCE}
      transition={CINEMATIC_SPRING}
    >
      <div className="fp-browser">
        <div className="fp-browser__bar" aria-hidden="true">
          <span className="fp-browser__dots">
            <i />
            <i />
            <i />
          </span>
          <span className="fp-browser__url">{domain}</span>
          <span className="fp-browser__spacer" />
        </div>
        <div className="fp-browser__screen">
          <motion.div
            className="relative h-full w-full"
            initial={screenInitial}
            whileInView={screenAnimate}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: reducedMotion ? 0 : 1.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <Image
              src={currentShot.src}
              alt={currentShot.alt}
              fill
              priority={priority}
              loading={loading}
              sizes="(max-width: 1023px) 92vw, 52vw"
              className="fp-browser__img"
            />
          </motion.div>
        </div>
      </div>

      <ScreenshotSwitcher
        screenshots={screenshots}
        activeIndex={activeIndex}
        onSelect={setActiveIndex}
        accent={project.accent}
      />
    </motion.div>
  );
}
