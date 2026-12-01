'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled global error:', error);
  }, [error]);

  return (
    <html lang="en">
      <body className="antialiased bg-[#090D22] text-[#EAE9FF]">
        <main className="flex min-h-[100dvh] flex-col items-center justify-center px-6 py-16 text-center">
          <Image
            src="https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099174/portfolio_2026/Logo-transparent.png"
            alt="Mohit Lakhara"
            width={52}
            height={52}
            priority
            className="mb-5 h-13 w-13 object-contain"
          />
          <p className="mb-3 font-mono text-xs tracking-[0.22em] text-[#FFAA91] uppercase">
            System Recovery
          </p>
          <h1 className="mb-3 text-2xl font-bold tracking-tight sm:text-3xl">
            Something went wrong
          </h1>
          <p className="mb-8 max-w-md text-sm text-[#A0A8C8]">
            A critical application error occurred. Reload or try recovering the session.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={reset}
              className="rounded-full bg-[#FFAA91] px-6 py-3 text-sm font-semibold text-[#090D22] transition hover:opacity-90"
            >
              Try again
            </button>
            <Link
              href="/"
              className="rounded-full border border-[#C9B9FF]/25 px-6 py-3 text-sm font-semibold text-[#EAE9FF] transition hover:border-[#FFAA91]/60"
            >
              Back to home
            </Link>
          </div>
          {error.digest && (
            <p className="mt-10 font-mono text-xs text-[#A0A8C8]/50">REF {error.digest}</p>
          )}
        </main>
      </body>
    </html>
  );
}
