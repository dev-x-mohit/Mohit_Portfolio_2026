export default function ProjectsLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading projects"
      className="min-h-[100svh] bg-[#020617] px-4 pt-6 pb-24 text-[#EAE9FF] lg:px-8 lg:pt-24"
    >
      <div className="mx-auto max-w-[1360px] animate-pulse space-y-6">
        <div className="space-y-3">
          <div className="h-3 w-28 rounded bg-[#151B3B]" />
          <div className="h-10 w-64 rounded-lg bg-[#151B3B]" />
          <div className="h-4 w-80 max-w-full rounded bg-[#151B3B]/80" />
        </div>

        <div className="flex gap-2 overflow-hidden">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-9 w-28 shrink-0 rounded-full bg-[#151B3B]" />
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
          <div className="space-y-3 rounded-2xl border border-[#C9B9FF]/12 bg-[#0D122A]/70 p-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-16 rounded-xl bg-[#151B3B]/80" />
            ))}
          </div>
          <div className="hidden aspect-[16/9.5] rounded-2xl border border-[#C9B9FF]/12 bg-[#0D122A]/70 lg:block" />
        </div>
      </div>
    </div>
  );
}
