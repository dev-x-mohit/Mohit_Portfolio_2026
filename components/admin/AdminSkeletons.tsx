import React from 'react';

export function AdminCardGridSkeleton({
  count = 4,
  columnsClass = 'sm:grid-cols-2 xl:grid-cols-4',
  heightClass = 'h-28',
}: {
  count?: number;
  columnsClass?: string;
  heightClass?: string;
}) {
  return (
    <div className={`grid gap-4 ${columnsClass}`} aria-busy="true" aria-label="Loading cards">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className={`${heightClass} animate-pulse rounded-2xl border border-slate-800/80 bg-[#0d1322] p-5 shadow-sm`}
        >
          <div className="flex items-center justify-between">
            <div className="h-3.5 w-24 rounded bg-slate-800" />
            <div className="h-4 w-4 rounded bg-slate-800" />
          </div>
          <div className="mt-5 flex items-baseline justify-between">
            <div className="h-8 w-20 rounded bg-slate-800" />
            <div className="h-5 w-14 rounded-full bg-slate-800/70" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function AdminChartSkeleton({ heightClass = 'h-64' }: { heightClass?: string }) {
  return (
    <div
      className="animate-pulse rounded-2xl border border-slate-800/80 bg-[#0d1322] p-6 shadow-sm"
      aria-busy="true"
      aria-label="Loading chart"
    >
      <div className="mb-4 h-5 w-52 rounded bg-slate-800" />
      <div className={`${heightClass} w-full rounded-xl bg-slate-800/50`} />
    </div>
  );
}

export function AdminTableSkeleton({
  rows = 6,
  cols = 6,
}: {
  rows?: number;
  cols?: number;
}) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rIdx) => (
        <tr key={rIdx} className="animate-pulse border-b border-slate-100 last:border-0">
          {Array.from({ length: cols }).map((__, cIdx) => (
            <td key={cIdx} className="px-4 py-4">
              <div
                className={`h-4 rounded bg-slate-200 ${
                  cIdx === 0 ? 'w-36' : cIdx === 1 ? 'w-28' : 'w-20'
                }`}
              />
              {cIdx === 0 && <div className="mt-2 h-3 w-44 rounded bg-slate-100" />}
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export function AdminPageSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading admin panel">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <div className="h-3.5 w-40 animate-pulse rounded bg-slate-200" />
          <div className="h-9 w-64 animate-pulse rounded-lg bg-slate-200" />
        </div>
        <div className="h-10 w-60 animate-pulse rounded-xl bg-slate-200" />
      </div>

      <AdminCardGridSkeleton count={4} />
      <AdminChartSkeleton heightClass="h-72" />
      <AdminCardGridSkeleton count={2} columnsClass="lg:grid-cols-2" heightClass="h-44" />
    </div>
  );
}
