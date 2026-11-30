'use client';

import React, { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

/**
 * Wraps a CTA button or link with spring-driven magnetic cursor attraction
 * and tactile press scale, respecting prefers-reduced-motion.
 */
export default function MagneticButton({
  children,
  className = '',
  strength = 0.26,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotionSafe();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const x = useSpring(rawX, { stiffness: 320, damping: 20, mass: 0.6 });
  const y = useSpring(rawY, { stiffness: 320, damping: 20, mass: 0.6 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    rawX.set(dx * strength);
    rawY.set(dy * strength);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
      style={shouldReduceMotion ? undefined : { x, y }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}
