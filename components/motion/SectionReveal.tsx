'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';

interface SectionRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

/**
 * Lightweight client animation wrapper that accepts Server Component children.
 * Uses transform-only entrance (never opacity: 0 on SSR HTML) so crawlers and
 * FCP/LCP paint all headings, text, and links immediately.
 */
export default function SectionReveal({
  children,
  className,
  delay = 0,
  yOffset = 14,
}: SectionRevealProps) {
  const reducedMotion = useReducedMotionSafe();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ y: yOffset }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: 0.5,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {children}
    </motion.div>
  );
}
