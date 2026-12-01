import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import AmbientBackground from '@/components/AmbientBackground';
import HeroNavigation from '@/components/hero/HeroNavigation';

export default function ProjectNotFound() {
  return (
    <div className="relative flex min-h-[100svh] flex-col items-center justify-center bg-transparent px-6 text-[#EAE9FF]">
      <AmbientBackground />
      <HeroNavigation />

      <main className="relative z-10 mx-auto max-w-lg text-center">
        <div className="mb-5 flex justify-center">
          <Image
            src="https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099174/portfolio_2026/Logo-transparent.png"
            alt="Mohit Lakhara"
            width={52}
            height={52}
            priority
            className="h-13 w-13 object-contain"
          />
        </div>
        <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C9B9FF]">
          DOSSIER // 404
        </div>
        <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-[#EAE9FF] sm:text-5xl">
          Project not found.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#A0A8C8]">
          The requested case study does not exist or its slug has changed.
        </p>

        <div className="mt-8 flex justify-center">
          <Link href="/projects" className="btn-tertiary">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Work Index</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
