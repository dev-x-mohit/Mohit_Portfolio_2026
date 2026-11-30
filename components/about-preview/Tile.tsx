'use client';

import React, { useCallback, useRef, useState } from 'react';
import Link from 'next/link';
import {
  PREVIEW_TUNABLES,
  type DockDir,
  type PreviewAccent,
} from './about.data';

interface TileProps {
  id: string;
  href?: string;
  ariaLabel?: string;
  className?: string;
  accent: PreviewAccent;
  label: string;
  dockFrom: DockDir;
  dockIndex: number;
  activeId: string | null;
  onActiveChange: (id: string | null) => void;
  enableTilt: boolean;
  children: React.ReactNode;
}

const DOCK_OFFSET: Record<DockDir, { x: string; y: string }> = {
  left: { x: '-40px', y: '0px' },
  right: { x: '40px', y: '0px' },
  top: { x: '0px', y: '-40px' },
  bottom: { x: '0px', y: '40px' },
};

/**
 * Shared glass tile shell. Renders as a real `<Link>` when `href` is provided,
 * or `<article>` for STORY (which houses its own footer link).
 */
export default function Tile({
  id,
  href,
  ariaLabel,
  className = '',
  accent,
  label,
  dockFrom,
  dockIndex,
  activeId,
  onActiveChange,
  enableTilt,
  children,
}: TileProps) {
  const ref = useRef<HTMLElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const offset = DOCK_OFFSET[dockFrom];

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (!enableTilt || !ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      const max = PREVIEW_TUNABLES.tiltMaxDeg;
      setTilt({
        x: Number((-ny * max).toFixed(2)),
        y: Number((nx * max).toFixed(2)),
      });
    },
    [enableTilt]
  );

  const handleLeave = useCallback(() => {
    setTilt({ x: 0, y: 0 });
    onActiveChange(null);
  }, [onActiveChange]);

  const sharedProps = {
    'data-accent': accent,
    'aria-label': ariaLabel,
    onMouseEnter: () => onActiveChange(id),
    onMouseMove: handleMouseMove,
    onMouseLeave: handleLeave,
    onFocus: () => onActiveChange(id),
    onBlur: () => onActiveChange(null),
    className: `ap-tile ${className} ${activeId === id ? 'is-active' : ''}`,
    style: {
      ['--dock-x' as string]: offset.x,
      ['--dock-y' as string]: offset.y,
      ['--dock-delay' as string]: `${dockIndex * 65}ms`,
      ['--tilt-x' as string]: `${tilt.x}deg`,
      ['--tilt-y' as string]: `${tilt.y}deg`,
    },
  };

  const inner = (
    <>
      <div className="ap-tile__head">
        <span className="ap-tile__label">{label}</span>
        {href ? (
          <span className="ap-tile__arrow" aria-hidden="true">
            ↗
          </span>
        ) : null}
      </div>
      {children}
    </>
  );

  if (href) {
    return (
      <Link
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={href}
        {...sharedProps}
      >
        {inner}
      </Link>
    );
  }

  return (
    <article ref={ref} {...sharedProps}>
      {inner}
    </article>
  );
}
