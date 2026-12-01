import Image from 'next/image';

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading page"
      className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-[#020617]/95 backdrop-blur-sm text-[#EAE9FF]"
    >
      <div className="relative flex h-20 w-20 items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-[#C9B9FF]/20"
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#FFAA91] border-r-[#91C9FF]/70 animate-spin motion-reduce:animate-none"
        />
        <Image
          src="https://res.cloudinary.com/dhjkbcdfm/image/upload/f_auto,q_auto/v1796099174/portfolio_2026/Logo-transparent.png"
          alt="Mohit Lakhara"
          width={42}
          height={42}
          className="h-10 w-10 object-contain"
        />
      </div>
      <span className="mt-5 font-mono text-[11px] tracking-[0.24em] text-[#A0A8C8] uppercase">
        Loading
      </span>
    </div>
  );
}
