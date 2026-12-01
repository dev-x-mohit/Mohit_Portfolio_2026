'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { StaggerReveal } from '@/components/motion/StaggerReveal';
import MagneticButton from '@/components/ui/MagneticButton';
import { ABOUT_DATA } from './about.data';

/**
 * About Section 06 — Launch
 * Pulsing CTA buttons -> /projects + /contact
 */
export default function AboutLaunch() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ABOUT_DATA.contacts.email);
    } catch {
      const el = document.createElement('textarea');
      el.value = ABOUT_DATA.contacts.email;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      el.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      id="launch"
      data-ambient-section="about-launch"
      aria-labelledby="about-launch-heading"
      className="relative px-6 pt-20 pb-28 text-center"
    >
      <div className="mx-auto flex max-w-3xl flex-col items-center">
        <StaggerReveal variant="tag" className="mb-3 flex items-center gap-3 font-mono text-sm uppercase tracking-[0.18em] text-[#C9B9FF]">
          <span className="h-px w-6 bg-[#C9B9FF]" aria-hidden="true" />
          <span>05 — NOW</span>
        </StaggerReveal>

        <StaggerReveal variant="title">
          <h2 id="about-launch-heading" className="font-display text-4xl font-semibold tracking-tight text-[#EAE9FF] sm:text-6xl">
            Ready when{' '}
            <span className="bg-gradient-to-r from-[#FFAA91] to-[#C9B9FF] bg-clip-text text-transparent">
              you are.
            </span>
          </h2>
        </StaggerReveal>

        <StaggerReveal variant="line" className="mt-4 max-w-xl">
          <p className="text-sm text-[#A0A8C8] sm:text-base">
            Explore shipped production systems or open a direct channel for your next build.
          </p>
        </StaggerReveal>

        <StaggerReveal variant="action" className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <MagneticButton>
            <Link
              href="/projects"
              className="btn-primary group relative min-w-[12rem]"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#090D22]" aria-hidden="true" />
              <span>View Projects</span>
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </MagneticButton>

          <MagneticButton>
            <Link
              href="/contact"
              className="btn-ghost group min-w-[12rem] !pr-2"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#FFAA91]" aria-hidden="true" />
              <span>Start a Conversation</span>
              <span
                aria-hidden="true"
                className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-[#C9B9FF]/12 transition-colors duration-300 group-hover:bg-[#C9B9FF]/22"
              >
                <ArrowUpRight className="h-[18px] w-[18px] text-[#C9B9FF] transition-all duration-300 group-hover:-translate-y-5 group-hover:translate-x-5 group-hover:text-[#FFAA91]" />
                <ArrowUpRight className="absolute h-[18px] w-[18px] -translate-x-5 translate-y-5 text-[#FFAA91] transition-all duration-300 group-hover:translate-x-0 group-hover:translate-y-0" />
              </span>
            </Link>
          </MagneticButton>
        </StaggerReveal>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-5 font-mono text-xs text-[#A0A8C8]">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[#EAE9FF]"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied email' : ABOUT_DATA.contacts.email}</span>
          </button>
          <span aria-hidden="true">·</span>
          <a
            href={ABOUT_DATA.contacts.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[#EAE9FF]"
          >
            GITHUB ↗
          </a>
          <span aria-hidden="true">·</span>
          <a
            href={ABOUT_DATA.contacts.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[#EAE9FF]"
          >
            LINKEDIN ↗
          </a>
        </div>
      </div>
    </section>
  );
}
