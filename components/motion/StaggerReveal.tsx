'use client';

import React from 'react';
import { motion, type Transition } from 'framer-motion';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';

/**
 * Shared spring physics mandated by the unified motion system.
 * No linear easing.
 */
export const CINEMATIC_SPRING: Transition = {
  type: 'spring',
  stiffness: 200,
  damping: 25,
};

export const VIEWPORT_ONCE = {
  once: true,
  amount: 'some',
} as const;

export type RevealVariant =
  | 'container' // Step 1 (0.0s): slides/scales into place
  | 'tag'       // Step 2 (0.2s): eyebrow fades in and slides up (y: 10 -> 0)
  | 'title'     // Step 3 (0.4s): H2 clip-path mask sliding up
  | 'line'      // Step 4 (0.6s + 0.05s * index): paragraph line reveal (y: 20 -> 0)
  | 'action';   // Step 5 (0.8s): buttons scale 0.9 -> 1, opacity 0 -> 1

interface StaggerRevealProps {
  children: React.ReactNode;
  variant?: RevealVariant;
  delay?: number;
  index?: number;
  className?: string;
}

const DEFAULT_DELAYS: Record<RevealVariant, number> = {
  container: 0.0,
  tag: 0.12,
  title: 0.22,
  line: 0.34,
  action: 0.45,
};

/**
 * Global On-Visit Animation Sequence component.
 * Uses Framer Motion whileInView with spring physics (stiffness: 200, damping: 25)
 * and respects prefers-reduced-motion.
 */
export function StaggerReveal({
  children,
  variant = 'container',
  delay,
  index = 0,
  className = '',
}: StaggerRevealProps) {
  const reducedMotion = useReducedMotionSafe();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const computedDelay =
    (delay ?? DEFAULT_DELAYS[variant]) + (variant === 'line' ? index * 0.05 : 0);

  const transition: Transition = {
    ...CINEMATIC_SPRING,
    delay: computedDelay,
  };

  if (variant === 'title') {
    return (
      <div className={`overflow-hidden pb-3 -mb-3 ${className}`}>
        <motion.div
          initial={{ y: 28, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={VIEWPORT_ONCE}
          transition={transition}
        >
          {children}
        </motion.div>
      </div>
    );
  }

  if (variant === 'tag') {
    return (
      <motion.div
        initial={{ y: 10, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={VIEWPORT_ONCE}
        transition={transition}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  if (variant === 'line') {
    return (
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={VIEWPORT_ONCE}
        transition={transition}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  if (variant === 'action') {
    return (
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={VIEWPORT_ONCE}
        transition={transition}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  // 'container'
  return (
    <motion.div
      initial={{ y: 24, scale: 0.96, opacity: 0 }}
      whileInView={{ y: 0, scale: 1, opacity: 1 }}
      viewport={VIEWPORT_ONCE}
      transition={transition}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default StaggerReveal;
