'use client';

import React, { useId } from 'react';

/**
 * Static illustrated "MOHIT LAKHARA" name artwork using real watercolor pigment
 * texture sampled from `https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099163/portfolio_2026/images/mohit-watercolor.webp` + SVG paper-grain turbulence,
 * with a bold solid cosmic-navy offset shadow (#090D22).
 */
export default function WatercolorNameArtwork({
  className = '',
}: {
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const textClipId = `name-text-clip-${uid}`;
  const inkFilterId = `name-ink-edge-${uid}`;
  const pigmentTexId = `name-wc-tex-${uid}`;

  return (
    <div className={`relative select-none ${className}`}>
      <span className="sr-only">Mohit Lakhara</span>
      <svg
        viewBox="0 0 920 150"
        className="h-auto w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          {/* Organic hand-inked letter edge */}
          <filter id={inkFilterId} x="-15%" y="-20%" width="130%" height="140%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.032"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="2.2"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          {/* Paper-grain & pigment granulation filter for authentic watercolor texture */}
          <filter id={pigmentTexId} x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.065"
              numOctaves="4"
              seed="19"
              result="grain"
            />
            <feColorMatrix
              type="matrix"
              in="grain"
              values="0 0 0 0 0.57
                      0 0 0 0 0.79
                      0 0 0 0 1
                      0 0 0 0.32 0"
              result="tintGrain"
            />
            <feBlend in="SourceGraphic" in2="tintGrain" mode="multiply" />
          </filter>

          <clipPath id={textClipId}>
            <text
              x="460"
              y="98"
              textAnchor="middle"
              fontFamily="var(--font-display)"
              fontWeight="900"
              fontSize="80"
              letterSpacing="1"
            >
              MOHIT LAKHARA
            </text>
          </clipPath>
        </defs>

        <g filter={`url(#${inkFilterId})`}>
          {/* Solid offset shadow */}
          <text
            x="466"
            y="105"
            textAnchor="middle"
            fontFamily="var(--font-display)"
            fontWeight="900"
            fontSize="80"
            letterSpacing="1"
            fill="#090D22"
          >
            MOHIT LAKHARA
          </text>

          {/* Real watercolor brush-stroke texture clipped inside letterforms */}
          <g clipPath={`url(#${textClipId})`} filter={`url(#${pigmentTexId})`}>
            <rect x="0" y="0" width="920" height="150" fill="#EAE9FF" />
            <image
              href="https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099164/portfolio_2026/images/watercolor-texture.webp"
              x="0"
              y="0"
              width="920"
              height="150"
              preserveAspectRatio="xMidYMid slice"
            />
          </g>
        </g>
      </svg>
    </div>
  );
}
