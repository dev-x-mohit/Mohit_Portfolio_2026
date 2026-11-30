'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import AmbientBackground from '@/components/AmbientBackground';
import HeroNavigation from '@/components/hero/HeroNavigation';
import AboutArrival from './AboutArrival';
import CustomCursor from './CustomCursor';
import './about.css';

const AboutStarMap = dynamic(() => import('./AboutStarMap'));
const AboutTechTree = dynamic(() => import('./AboutTechTree'));
const AboutLoop = dynamic(() => import('./AboutLoop'));
const AboutLaunch = dynamic(() => import('./AboutLaunch'));

/**
 * Client shell for /about.
 * Uses the unified Deep Space AmbientBackground, GSAP PortraitReveal in AboutArrival,
 * and the 5-section flow: Arrival -> Star Map -> Tech Tree -> The Loop -> Launch.
 */
export default function AboutManifesto() {
  return (
    <div className="ab-page bg-transparent">
      <AmbientBackground defaultSection="about-arrival" />
      <HeroNavigation />
      <CustomCursor />

      <main id="main-content" tabIndex={-1} className="relative z-10 outline-none">
        <AboutArrival />
        <AboutStarMap />
        <AboutTechTree />
        <AboutLoop />
        <AboutLaunch />
      </main>
    </div>
  );
}
