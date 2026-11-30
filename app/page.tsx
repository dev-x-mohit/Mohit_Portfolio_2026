import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import AmbientBackground from '@/components/AmbientBackground';
import Hero from '@/components/Hero';

const WhatIBuild = dynamic(() => import('@/components/whatIbuild/WhatIBuild'));
const FeaturedProjects = dynamic(() => import('@/components/featured-projects/FeaturedProjects'));
const HowIEngineer = dynamic(() => import('@/components/how-i-engineer/HowIEngineer'));
const AboutPreview = dynamic(() => import('@/components/about-preview/AboutPreview'));
const LetsBuild = dynamic(() => import('@/components/lets-build/LetsBuild'));

export const metadata: Metadata = {
  title: 'Mohit Lakhara | Full Stack & UI/UX Engineer',
  description:
    'Portfolio of Mohit Lakhara — Full Stack & UI/UX Engineer based in Jaipur. Building production SaaS, AI-powered tools, and open-source utilities with Next.js, TypeScript, and PostgreSQL.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Mohit Lakhara | Full Stack & UI/UX Engineer',
    description:
      'Full Stack & UI/UX Engineer based in Jaipur. Building production SaaS, AI-powered tools, and open-source utilities.',
    url: 'https://mohitlakhara.vercel.app',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mohit Lakhara | Full Stack & UI/UX Engineer',
    description:
      'Full Stack & UI/UX Engineer based in Jaipur. Building production SaaS, AI-powered tools, and open-source utilities.',
  },
};

export default function Home() {
  return (
    <main id="main-content" tabIndex={-1} className="relative min-h-screen outline-none">
      <AmbientBackground defaultSection="hero" />
      <Hero />
      <WhatIBuild />
      <FeaturedProjects />
      <HowIEngineer />
      <AboutPreview />
      <LetsBuild />
    </main>
  );
}
