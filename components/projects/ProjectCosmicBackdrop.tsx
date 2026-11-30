import React from 'react';

/**
 * Unique theme-aligned SVG gradient & orbital mesh backdrop for /projects and /projects/[slug].
 * Strictly uses the Cosmic Luxury palette:
 * #090D22, #151B3B, #7279F7, #91C9FF, #C9B9FF, #FFAA91, #FF7E8A
 */
export default function ProjectCosmicBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#090D22]"
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Primary cosmic nebula radial gradients */}
          <radialGradient id="pn-nebula-periwinkle" cx="78%" cy="22%" r="52%">
            <stop offset="0%" stopColor="#7279F7" stopOpacity="0.28" />
            <stop offset="48%" stopColor="#151B3B" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#090D22" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="pn-nebula-peach" cx="20%" cy="76%" r="48%">
            <stop offset="0%" stopColor="#FFAA91" stopOpacity="0.18" />
            <stop offset="42%" stopColor="#FF7E8A" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#090D22" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="pn-nebula-powder" cx="52%" cy="54%" r="46%">
            <stop offset="0%" stopColor="#91C9FF" stopOpacity="0.14" />
            <stop offset="55%" stopColor="#C9B9FF" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#090D22" stopOpacity="0" />
          </radialGradient>

          {/* Sweeping orbital ribbon gradients */}
          <linearGradient id="pn-arc-peach-lavender" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFAA91" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#C9B9FF" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#91C9FF" stopOpacity="0.04" />
          </linearGradient>

          <linearGradient id="pn-arc-powder-periwinkle" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#91C9FF" stopOpacity="0.38" />
            <stop offset="55%" stopColor="#7279F7" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FF7E8A" stopOpacity="0.04" />
          </linearGradient>

          <linearGradient id="pn-mesh-fill" x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#7279F7" stopOpacity="0.16" />
            <stop offset="50%" stopColor="#C9B9FF" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#FFAA91" stopOpacity="0.14" />
          </linearGradient>

          {/* Subtle dot matrix pattern */}
          <pattern id="pn-dot-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r="1" fill="#C9B9FF" fillOpacity="0.12" />
          </pattern>
        </defs>

        {/* Base subtle dot matrix */}
        <rect width="1440" height="900" fill="url(#pn-dot-grid)" />

        {/* Layered radial color fields */}
        <rect width="1440" height="900" fill="url(#pn-nebula-periwinkle)" />
        <rect width="1440" height="900" fill="url(#pn-nebula-peach)" />
        <rect width="1440" height="900" fill="url(#pn-nebula-powder)" />

        {/* Flowing organic gradient wave behind the main stage */}
        <path
          d="M-80 680 C 260 440, 560 760, 880 460 C 1140 220, 1340 340, 1520 180 L 1520 920 L -80 920 Z"
          fill="url(#pn-mesh-fill)"
        />

        {/* Precision orbital geometry */}
        <circle
          cx="1060"
          cy="260"
          r="340"
          stroke="url(#pn-arc-powder-periwinkle)"
          strokeWidth="1.2"
          strokeDasharray="4 8"
        />
        <circle
          cx="1060"
          cy="260"
          r="490"
          stroke="url(#pn-arc-peach-lavender)"
          strokeWidth="1"
        />
        <ellipse
          cx="760"
          cy="470"
          rx="620"
          ry="210"
          transform="rotate(-14 760 470)"
          stroke="url(#pn-arc-peach-lavender)"
          strokeWidth="1.15"
        />

        {/* Subtle constellation anchor nodes */}
        <circle cx="1060" cy="260" r="3.5" fill="#91C9FF" fillOpacity="0.55" />
        <circle cx="578" cy="340" r="2.5" fill="#FFAA91" fillOpacity="0.6" />
        <circle cx="1290" cy="495" r="2.5" fill="#C9B9FF" fillOpacity="0.55" />
      </svg>
    </div>
  );
}
