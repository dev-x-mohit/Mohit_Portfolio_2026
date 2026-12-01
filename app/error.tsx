'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled route error:', error);
  }, [error]);

  return (
    <main className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-y-auto bg-[#090D22] px-6 py-16 text-[#EAE9FF] select-none">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,rgba(114,121,247,0.16),transparent_65%),radial-gradient(ellipse_50%_40%_at_80%_90%,rgba(255,170,145,0.1),transparent_65%)]"
      />

      <h1 className="font-display pointer-events-none text-[110px] font-semibold tracking-tight text-[#C9B9FF]/10 md:text-[180px]">
        500
      </h1>

      <div className="relative z-10 -mt-8 flex flex-col items-center text-center md:-mt-12">
        <Image
          src="https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099174/portfolio_2026/Logo-transparent.png"
          alt="Mohit Lakhara"
          width={48}
          height={48}
          priority
          className="mb-4 h-12 w-12 object-contain"
        />
        <div className="mb-6 h-px w-8 bg-[#FFAA91]/50" />

        <h2 className="font-display mb-2 text-lg font-semibold tracking-wide text-[#EAE9FF] md:text-xl">
          Something went wrong
        </h2>

        <p className="mb-8 max-w-sm font-mono text-sm leading-relaxed text-[#A0A8C8]">
          An unexpected error occurred while rendering this view. You can retry or return home.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <button type="button" onClick={reset} className="btn-primary">
            Try again
          </button>
          <Link href="/" className="btn-tertiary">
            Back to home
          </Link>
        </div>
      </div>

      {error.digest && (
        <div className="mt-12 flex justify-center">
          <span className="font-mono text-xs tracking-widest text-[#A0A8C8]/40">
            REF {error.digest}
          </span>
        </div>
      )}
    </main>
  );
}
