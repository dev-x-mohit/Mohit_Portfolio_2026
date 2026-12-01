'use client';

import React from 'react';

interface TrafficPoint {
  date: string;
  sessions: number;
  uniqueVisitors: number;
  leads: number;
}

export function TrafficAreaChart({ data }: { data: TrafficPoint[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-60 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 font-mono text-sm text-slate-500">
        No traffic recorded in this date window yet.
      </div>
    );
  }

  const width = 680;
  const height = 220;
  const padX = 32;
  const padY = 22;
  const maxVal = Math.max(1, ...data.map((d) => Math.max(d.sessions, d.uniqueVisitors)));

  const points = data.map((d, i) => {
    const x =
      data.length === 1
        ? width / 2
        : padX + (i / (data.length - 1)) * (width - padX * 2);
    const ySessions =
      height - padY - (d.sessions / maxVal) * (height - padY * 2);
    const yUnique =
      height - padY - (d.uniqueVisitors / maxVal) * (height - padY * 2);
    return { x, ySessions, yUnique, ...d };
  });

  const lineSessions = points.map((p) => `${p.x},${p.ySessions}`).join(' ');
  const areaSessions = `${points[0].x},${height - padY} ${lineSessions} ${points[points.length - 1].x},${height - padY}`;
  const lineUnique = points.map((p) => `${p.x},${p.yUnique}`).join(' ');

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto min-h-[170px] w-full sm:h-60"
        role="img"
        aria-label="Traffic over time chart"
      >
        <defs>
          <linearGradient id="sessionsGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#4F46E5" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal Gridlines */}
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = height - padY - t * (height - padY * 2);
          return (
            <line
              key={t}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="#E2E8F0"
              strokeDasharray="3 4"
            />
          );
        })}

        <polygon points={areaSessions} fill="url(#sessionsGrad)" />
        <polyline
          fill="none"
          stroke="#4F46E5"
          strokeWidth="2.5"
          strokeLinejoin="round"
          points={lineSessions}
        />
        <polyline
          fill="none"
          stroke="#0284C7"
          strokeWidth="2"
          strokeDasharray="4 4"
          strokeLinejoin="round"
          points={lineUnique}
        />

        {points.map((p) => (
          <g key={p.date}>
            <circle cx={p.x} cy={p.ySessions} r="4" fill="#EA580C">
              <title>
                {p.date}: {p.sessions} sessions, {p.uniqueVisitors} unique, {p.leads} leads
              </title>
            </circle>
          </g>
        ))}

        {/* X-axis start & end labels */}
        <text x={padX} y={height - 4} fill="#64748B" fontSize="12" fontFamily="monospace">
          {data[0]?.date}
        </text>
        {data.length > 1 && (
          <text
            x={width - padX}
            y={height - 4}
            textAnchor="end"
            fill="#64748B"
            fontSize="12"
            fontFamily="monospace"
          >
            {data[data.length - 1]?.date}
          </text>
        )}
      </svg>
      <div className="mt-2.5 flex items-center gap-6 font-mono text-xs text-slate-600">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#4F46E5]" /> Sessions
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#0284C7]" /> Unique Visitors
        </span>
      </div>
    </div>
  );
}

export function HorizontalBarList({
  items,
  emptyLabel = 'No data recorded yet.',
  accent = '#4F46E5',
}: {
  items: { label: string; value: number; sub?: string }[];
  emptyLabel?: string;
  accent?: string;
}) {
  if (!items || items.length === 0) {
    return (
      <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 font-mono text-sm text-slate-500">
        {emptyLabel}
      </div>
    );
  }

  const max = Math.max(1, ...items.map((i) => i.value));

  return (
    <div className="space-y-3.5">
      {items.map((item) => {
        const pct = Math.max(4, Math.round((item.value / max) * 100));
        return (
          <div key={item.label} className="space-y-1.5">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="truncate font-medium text-slate-800">{item.label}</span>
              <span className="shrink-0 font-mono text-sm text-slate-600">
                {item.value}
                {item.sub ? ` · ${item.sub}` : ''}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${pct}%`, backgroundColor: accent }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export interface PerformancePoint {
  date: string;
  lcpMs: number | null;
  fcpMs: number | null;
  ttfbMs: number | null;
  loadMs: number | null;
  samples: number;
}

export function PerformanceTrendChart({ data }: { data: PerformancePoint[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-60 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 font-mono text-sm text-slate-500">
        No Web Vitals samples recorded in this date window yet.
      </div>
    );
  }

  const width = 680;
  const height = 225;
  const padX = 42;
  const padY = 24;

  const allValues = data.flatMap((d) =>
    [d.lcpMs, d.fcpMs, d.ttfbMs].filter((v): v is number => v !== null)
  );
  const maxVal = Math.max(500, ...allValues);

  const toX = (i: number) =>
    data.length === 1
      ? width / 2
      : padX + (i / (data.length - 1)) * (width - padX * 2);
  const toY = (val: number) =>
    height - padY - (val / maxVal) * (height - padY * 2);

  const buildPolyline = (key: 'lcpMs' | 'fcpMs' | 'ttfbMs') =>
    data
      .map((d, i) => (d[key] !== null ? `${toX(i)},${toY(d[key]!)}` : null))
      .filter((pt): pt is string => pt !== null)
      .join(' ');

  const lcpLine = buildPolyline('lcpMs');
  const fcpLine = buildPolyline('fcpMs');
  const ttfbLine = buildPolyline('ttfbMs');

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto min-h-[170px] w-full sm:h-60"
        role="img"
        aria-label="Core Web Vitals P75 latency trend chart"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = height - padY - t * (height - padY * 2);
          const labelVal = Math.round(maxVal * t);
          return (
            <g key={t}>
              <line
                x1={padX}
                x2={width - padX}
                y1={y}
                y2={y}
                stroke="#E2E8F0"
                strokeDasharray="3 4"
              />
              <text
                x={padX - 6}
                y={y + 4}
                textAnchor="end"
                fill="#64748B"
                fontSize="11"
                fontFamily="monospace"
              >
                {labelVal >= 1000 ? `${(labelVal / 1000).toFixed(1)}s` : `${labelVal}`}
              </text>
            </g>
          );
        })}

        {lcpLine && (
          <polyline
            fill="none"
            stroke="#EA580C"
            strokeWidth="2.5"
            strokeLinejoin="round"
            points={lcpLine}
          />
        )}
        {fcpLine && (
          <polyline
            fill="none"
            stroke="#0284C7"
            strokeWidth="2.2"
            strokeLinejoin="round"
            points={fcpLine}
          />
        )}
        {ttfbLine && (
          <polyline
            fill="none"
            stroke="#059669"
            strokeWidth="2"
            strokeDasharray="4 3"
            strokeLinejoin="round"
            points={ttfbLine}
          />
        )}

        {data.map((d, i) => {
          const x = toX(i);
          return (
            <g key={d.date}>
              {d.lcpMs !== null && (
                <circle cx={x} cy={toY(d.lcpMs)} r="4" fill="#EA580C">
                  <title>
                    {d.date} · LCP P75: {d.lcpMs}ms ({d.samples} samples)
                  </title>
                </circle>
              )}
              {d.fcpMs !== null && (
                <circle cx={x} cy={toY(d.fcpMs)} r="3.5" fill="#0284C7">
                  <title>
                    {d.date} · FCP P75: {d.fcpMs}ms
                  </title>
                </circle>
              )}
              {d.ttfbMs !== null && (
                <circle cx={x} cy={toY(d.ttfbMs)} r="3.5" fill="#059669">
                  <title>
                    {d.date} · TTFB P75: {d.ttfbMs}ms
                  </title>
                </circle>
              )}
            </g>
          );
        })}

        <text x={padX} y={height - 4} fill="#64748B" fontSize="12" fontFamily="monospace">
          {data[0]?.date}
        </text>
        {data.length > 1 && (
          <text
            x={width - padX}
            y={height - 4}
            textAnchor="end"
            fill="#64748B"
            fontSize="12"
            fontFamily="monospace"
          >
            {data[data.length - 1]?.date}
          </text>
        )}
      </svg>

      <div className="mt-2.5 flex flex-wrap items-center gap-x-6 gap-y-1.5 font-mono text-xs text-slate-600">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#EA580C]" /> LCP P75 (ms)
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#0284C7]" /> FCP P75 (ms)
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#059669]" /> TTFB P75 (ms)
        </span>
      </div>
    </div>
  );
}

export interface HourlyActivityPoint {
  hour: number;
  label: string;
  sessions: number;
  leads: number;
}

export function HourlyActivityChart({ data }: { data: HourlyActivityPoint[] }) {
  const totalSessions = data.reduce((sum, d) => sum + d.sessions, 0);
  if (!data || data.length === 0 || totalSessions === 0) {
    return (
      <div className="flex h-44 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 font-mono text-sm text-slate-500">
        No hourly session activity recorded yet.
      </div>
    );
  }

  const maxSessions = Math.max(1, ...data.map((d) => d.sessions));

  return (
    <div>
      <div className="grid h-40 grid-cols-12 items-end gap-1 sm:grid-cols-24 sm:gap-1.5">
        {data.map((pt) => {
          const heightPct = pt.sessions === 0 ? 4 : Math.max(10, Math.round((pt.sessions / maxSessions) * 100));
          return (
            <div
              key={pt.hour}
              className="group relative flex h-full flex-col items-center justify-end"
              title={`${pt.label} UTC: ${pt.sessions} sessions, ${pt.leads} leads`}
            >
              <div
                className={`w-full rounded-t-md transition-all ${
                  pt.leads > 0
                    ? 'bg-gradient-to-t from-indigo-600 to-orange-500'
                    : pt.sessions > 0
                      ? 'bg-indigo-500/85 hover:bg-indigo-600'
                      : 'bg-slate-100'
                }`}
                style={{ height: `${heightPct}%` }}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-slate-500">
        <span>00:00 UTC</span>
        <span>06:00</span>
        <span>12:00</span>
        <span>18:00</span>
        <span>23:00</span>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-4 font-mono text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-indigo-500" /> Sessions
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-gradient-to-t from-indigo-600 to-orange-500" /> Includes Leads
        </span>
      </div>
    </div>
  );
}
