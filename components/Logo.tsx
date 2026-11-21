'use client';

import React, { useId } from 'react';
import { motion } from 'framer-motion';

interface LogoProps {
    className?: string;
    size?: number;
    withGlow?: boolean;
}

export default function Logo({ className = "w-8 h-8", size = 36, withGlow = true }: LogoProps) {
    const id = useId().replace(/:/g, '');
    const facetL1 = `facet-l1-${id}`;
    const facetL2 = `facet-l2-${id}`;
    const facetR1 = `facet-r1-${id}`;
    const facetR2 = `facet-r2-${id}`;
    const rimGrad = `rim-grad-${id}`;
    const coreGrad = `core-grad-${id}`;

    return (
        <motion.div
            className={`relative inline-flex items-center justify-center shrink-0 cursor-pointer ${className}`}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 450, damping: 25 }}
        >
            {/* Ambient Backlight Glow */}
            {withGlow && (
                <div className="absolute inset-0 rounded-xl bg-accent/25 blur-md -z-10 opacity-70 group-hover:opacity-100 transition-opacity duration-300" />
            )}

            <svg
                viewBox="0 0 38 38"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-full drop-shadow-[0_0_10px_rgba(255,61,139,0.35)]"
                aria-label="Mohit Lakhara Logo"
            >
                <defs>
                    {/* 3D Facet Gradients for sculptural Hot Magenta aesthetic */}
                    <linearGradient id={facetL1} x1="7" y1="8" x2="13" y2="30" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#FFA1CB" />
                        <stop offset="50%" stopColor="#FF3D8B" />
                        <stop offset="100%" stopColor="#D90057" />
                    </linearGradient>

                    <linearGradient id={facetL2} x1="13" y1="8" x2="19" y2="26" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#FF3D8B" />
                        <stop offset="100%" stopColor="#A80041" />
                    </linearGradient>

                    <linearGradient id={facetR1} x1="25" y1="8" x2="19" y2="26" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#FF66A3" />
                        <stop offset="100%" stopColor="#E5176F" />
                    </linearGradient>

                    <linearGradient id={facetR2} x1="31" y1="8" x2="25" y2="30" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#E5176F" />
                        <stop offset="100%" stopColor="#80002E" />
                    </linearGradient>

                    <linearGradient id={rimGrad} x1="0" y1="0" x2="38" y2="38" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#FFA1CB" stopOpacity="0.85" />
                        <stop offset="50%" stopColor="#FF3D8B" stopOpacity="0.5" />
                        <stop offset="100%" stopColor="#FF3D8B" stopOpacity="0.15" />
                    </linearGradient>

                    <linearGradient id={coreGrad} x1="19" y1="4" x2="19" y2="15" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#FFFFFF" />
                        <stop offset="100%" stopColor="#FFA1CB" />
                    </linearGradient>
                </defs>

                {/* Outer Cyber Chassis Frame */}
                <rect
                    x="1.5"
                    y="1.5"
                    width="35"
                    height="35"
                    rx="9"
                    fill="currentColor"
                    fillOpacity="0.04"
                    stroke={`url(#${rimGrad})`}
                    strokeWidth="1.2"
                    className="transition-colors text-fg"
                />

                {/* Micro Telemetry Ticks */}
                <line x1="3" y1="19" x2="5.5" y2="19" stroke="#FF3D8B" strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
                <line x1="32.5" y1="19" x2="35" y2="19" stroke="#FF3D8B" strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />

                {/* Monogram 'M' - Sculpted 3D Facets */}
                {/* Left Pillar */}
                <path
                    d="M7.5 28.5V11.5L12.5 6.5L13.5 6.5V28.5H7.5Z"
                    fill={`url(#${facetL1})`}
                />

                {/* Left Incline Blade */}
                <path
                    d="M13.5 6.5L19 18V25.5L13.5 14.5V6.5Z"
                    fill={`url(#${facetL2})`}
                />

                {/* Right Incline Blade */}
                <path
                    d="M24.5 6.5L19 18V25.5L24.5 14.5V6.5Z"
                    fill={`url(#${facetR1})`}
                />

                {/* Right Pillar */}
                <path
                    d="M30.5 28.5V11.5L25.5 6.5L24.5 6.5V28.5H30.5Z"
                    fill={`url(#${facetR2})`}
                />

                {/* Floating Quantum Apex Core Diamond */}
                <polygon
                    points="19,4.5 22,9 19,13.5 16,9"
                    fill={`url(#${coreGrad})`}
                    className="drop-shadow-[0_0_4px_#FFFFFF]"
                />
                <circle cx="19" cy="9" r="1.1" fill="#FF3D8B" />
            </svg>
        </motion.div>
    );
}
