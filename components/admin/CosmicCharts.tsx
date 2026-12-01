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

const DONUT_PALETTE = [
  '#4F46E5',
  '#0284C7',
  '#EA580C',
  '#7C3AED',
  '#059669',
  '#E11D48',
  '#D97706',
];

export interface DonutSlice {
  label: string;
  value: number;
  color?: string;
}

export function DonutChart({
  slices,
  centerLabel = 'Total',
  emptyLabel = 'No breakdown data recorded yet.',
}: {
  slices: DonutSlice[];
  centerLabel?: string;
  emptyLabel?: string;
}) {
  const valid = slices.filter((s) => s.value > 0);
  const total = valid.reduce((sum, s) => sum + s.value, 0);

  if (valid.length === 0 || total === 0) {
    return (
      <div className="flex h-44 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 font-mono text-sm text-slate-500">
        {emptyLabel}
      </div>
    );
  }

  const size = 164;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 58;
  const circumference = 2 * Math.PI * radius;

  const segments = valid.reduce<
    { label: string; value: number; pct: number; dash: number; offset: number; color: string }[]
  >((acc, slice, idx) => {
    const pct = slice.value / total;
    const prevSum = acc.length > 0 ? acc[acc.length - 1].pct + (acc[acc.length - 1].offset / -circumference) : 0;
    const dash = pct * circumference;
    const offset = -prevSum * circumference;
    const color = slice.color || DONUT_PALETTE[idx % DONUT_PALETTE.length];
    acc.push({ label: slice.label, value: slice.value, pct, dash, offset, color });
    return acc;
  }, []);

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <div className="relative h-40 w-40 shrink-0">
        <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full -rotate-90" role="img" aria-label={centerLabel}>
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke="#F1F5F9"
            strokeWidth="20"
          />
          {segments.map((seg) => (
            <circle
              key={seg.label}
              cx={cx}
              cy={cy}
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth="20"
              strokeDasharray={`${seg.dash} ${circumference}`}
              strokeDashoffset={seg.offset}
            >
              <title>
                {seg.label}: {seg.value} ({Math.round(seg.pct * 1000) / 10}%)
              </title>
            </circle>
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'var(--font-display)' }}>
            {total}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            {centerLabel}
          </span>
        </div>
      </div>

      <div className="w-full min-w-0 flex-1 space-y-2">
        {valid.map((slice, idx) => {
          const pct = Math.round((slice.value / total) * 1000) / 10;
          const color = slice.color || DONUT_PALETTE[idx % DONUT_PALETTE.length];
          return (
            <div key={slice.label} className="flex items-center justify-between gap-2 text-sm">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: color }}
                />
                <span className="truncate capitalize text-slate-700">{slice.label}</span>
              </div>
              <span className="shrink-0 font-mono text-xs text-slate-600">
                {slice.value} <span className="text-slate-400">({pct}%)</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export interface StackedTrafficPoint {
  date: string;
  sessions: number;
  engaged: number;
  leads: number;
}

export function StackedEngagementChart({ data }: { data: StackedTrafficPoint[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 font-mono text-sm text-slate-500">
        No daily engagement data recorded in this window yet.
      </div>
    );
  }

  const slice = data.slice(-21);
  const maxSessions = Math.max(1, ...slice.map((d) => d.sessions));

  return (
    <div>
      <div className="flex h-48 items-end gap-1 sm:gap-1.5">
        {slice.map((pt) => {
          const unengaged = Math.max(0, pt.sessions - pt.engaged);
          const totalPct = pt.sessions === 0 ? 3 : Math.max(8, Math.round((pt.sessions / maxSessions) * 100));
          const engagedRatio = pt.sessions > 0 ? (pt.engaged / pt.sessions) * 100 : 0;
          const unengagedRatio = 100 - engagedRatio;
          return (
            <div
              key={pt.date}
              className="group relative flex h-full flex-1 flex-col items-center justify-end"
              title={`${pt.date}: ${pt.engaged} engaged, ${unengaged} unengaged, ${pt.leads} leads`}
            >
              {pt.leads > 0 && (
                <span className="mb-1 h-2 w-2 shrink-0 rounded-full bg-orange-500 ring-2 ring-orange-100" />
              )}
              <div
                className="flex w-full max-w-[26px] flex-col overflow-hidden rounded-t-md bg-slate-200"
                style={{ height: `${totalPct}%` }}
              >
                {unengaged > 0 && (
                  <div
                    className="w-full bg-slate-300 transition-all"
                    style={{ height: `${unengagedRatio}%` }}
                  />
                )}
                {pt.engaged > 0 && (
                  <div
                    className="w-full bg-indigo-600 transition-all"
                    style={{ height: `${engagedRatio}%` }}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-slate-500">
        <span>{slice[0]?.date}</span>
        {slice.length > 1 && <span>{slice[slice.length - 1]?.date}</span>}
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-4 font-mono text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-indigo-600" /> Engaged
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-slate-300" /> Unengaged
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-orange-500" /> Lead Day
        </span>
      </div>
    </div>
  );
}

export interface BubbleSourcePoint {
  source: string;
  sessions: number;
  engagementPct: number;
  conversionPct: number;
  leads: number;
}

export function BubbleEfficiencyChart({ data }: { data: BubbleSourcePoint[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 font-mono text-sm text-slate-500">
        No source efficiency data recorded yet.
      </div>
    );
  }

  const width = 560;
  const height = 230;
  const padL = 44;
  const padR = 20;
  const padT = 20;
  const padB = 34;

  const maxConv = Math.max(10, ...data.map((d) => d.conversionPct * 1.25));
  const maxSessions = Math.max(1, ...data.map((d) => d.sessions));

  const toX = (engPct: number) =>
    padL + (Math.min(100, Math.max(0, engPct)) / 100) * (width - padL - padR);
  const toY = (convPct: number) =>
    height - padB - (Math.min(maxConv, Math.max(0, convPct)) / maxConv) * (height - padT - padB);

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto min-h-[190px] w-full"
        role="img"
        aria-label="Source engagement vs conversion bubble chart"
      >
        {/* Grid */}
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = height - padB - t * (height - padT - padB);
          const convLabel = Math.round(maxConv * t * 10) / 10;
          return (
            <g key={t}>
              <line
                x1={padL}
                x2={width - padR}
                y1={y}
                y2={y}
                stroke="#E2E8F0"
                strokeDasharray="3 4"
              />
              <text
                x={padL - 6}
                y={y + 4}
                textAnchor="end"
                fill="#64748B"
                fontSize="10"
                fontFamily="monospace"
              >
                {convLabel}%
              </text>
            </g>
          );
        })}

        {/* 50% Engagement vertical reference */}
        <line
          x1={toX(50)}
          x2={toX(50)}
          y1={padT}
          y2={height - padB}
          stroke="#CBD5E1"
          strokeDasharray="4 4"
        />

        {data.map((d, idx) => {
          const cx = toX(d.engagementPct);
          const cy = toY(d.conversionPct);
          const r = 7 + Math.sqrt(d.sessions / maxSessions) * 16;
          const color = DONUT_PALETTE[idx % DONUT_PALETTE.length];
          return (
            <g key={d.source}>
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill={color}
                fillOpacity={0.28}
                stroke={color}
                strokeWidth="2"
              >
                <title>
                  {d.source}: {d.sessions} sessions · {d.engagementPct}% engaged · {d.conversionPct}% conv ({d.leads} leads)
                </title>
              </circle>
              <text
                x={cx}
                y={cy - r - 4}
                textAnchor="middle"
                fill="#334155"
                fontSize="10"
                fontFamily="monospace"
              >
                {d.source}
              </text>
            </g>
          );
        })}

        <text x={padL} y={height - 8} fill="#64748B" fontSize="10" fontFamily="monospace">
          0% Engaged
        </text>
        <text
          x={width - padR}
          y={height - 8}
          textAnchor="end"
          fill="#64748B"
          fontSize="10"
          fontFamily="monospace"
        >
          100% Engaged
        </text>
      </svg>
    </div>
  );
}

export interface RadarAxis {
  label: string;
  value: number; // 0 to 100
  detail?: string;
}

export function RadarHealthChart({
  axes,
  color = '#4F46E5',
  emptyLabel = 'Insufficient data for radar profile.',
}: {
  axes: RadarAxis[];
  color?: string;
  emptyLabel?: string;
}) {
  const hasValues = axes.length >= 3 && axes.some((a) => a.value > 0);
  if (!hasValues) {
    return (
      <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 font-mono text-sm text-slate-500">
        {emptyLabel}
      </div>
    );
  }

  const size = 250;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 78;
  const count = axes.length;

  const pointAt = (idx: number, pct: number) => {
    const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
    const r = (Math.min(100, Math.max(0, pct)) / 100) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const polygonPoints = axes
    .map((a, idx) => {
      const p = pointAt(idx, a.value);
      return `${p.x},${p.y}`;
    })
    .join(' ');

  return (
    <div className="flex flex-col items-center">
      <svg viewBox={`0 0 ${size} ${size}`} className="h-56 w-full max-w-[260px]" role="img" aria-label="Radar profile chart">
        {[25, 50, 75, 100].map((ring) => {
          const ringPts = axes
            .map((_, idx) => {
              const p = pointAt(idx, ring);
              return `${p.x},${p.y}`;
            })
            .join(' ');
          return (
            <polygon
              key={ring}
              points={ringPts}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="1"
            />
          );
        })}

        {axes.map((a, idx) => {
          const outer = pointAt(idx, 100);
          const labelPt = pointAt(idx, 122);
          return (
            <g key={a.label}>
              <line x1={cx} y1={cy} x2={outer.x} y2={outer.y} stroke="#E2E8F0" strokeWidth="1" />
              <text
                x={labelPt.x}
                y={labelPt.y + 3}
                textAnchor="middle"
                fill="#475569"
                fontSize="10"
                fontFamily="monospace"
              >
                {a.label}
              </text>
            </g>
          );
        })}

        <polygon
          points={polygonPoints}
          fill={color}
          fillOpacity="0.2"
          stroke={color}
          strokeWidth="2"
        />

        {axes.map((a, idx) => {
          const p = pointAt(idx, a.value);
          return (
            <circle key={a.label} cx={p.x} cy={p.y} r="3.5" fill={color}>
              <title>
                {a.label}: {a.detail || `${a.value}%`}
              </title>
            </circle>
          );
        })}
      </svg>
    </div>
  );
}

export interface HeatmapCell {
  day: string;
  block: string;
  blockIndex: number;
  sessions: number;
  leads: number;
}

export function ActivityHeatmap({ cells }: { cells: HeatmapCell[] }) {
  const total = cells.reduce((sum, c) => sum + c.sessions, 0);
  if (!cells || cells.length === 0 || total === 0) {
    return (
      <div className="flex h-44 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 font-mono text-sm text-slate-500">
        No activity heatmap data recorded yet.
      </div>
    );
  }

  const max = Math.max(1, ...cells.map((c) => c.sessions));
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const blocks = ['00-04', '04-08', '08-12', '12-16', '16-20', '20-24'];

  const cellMap = new Map<string, HeatmapCell>();
  for (const c of cells) {
    cellMap.set(`${c.day}-${c.block}`, c);
  }

  const toneClass = (sessions: number, leads: number) => {
    if (leads > 0) return 'bg-orange-500 text-white border-orange-600/30';
    if (sessions === 0) return 'bg-slate-100 text-slate-400 border-slate-200/60';
    const ratio = sessions / max;
    if (ratio >= 0.75) return 'bg-indigo-600 text-white border-indigo-700/30';
    if (ratio >= 0.45) return 'bg-indigo-400 text-white border-indigo-500/30';
    if (ratio >= 0.2) return 'bg-indigo-200 text-indigo-900 border-indigo-300/50';
    return 'bg-indigo-100 text-indigo-800 border-indigo-200/60';
  };

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-[44px_repeat(6,minmax(0,1fr))] gap-1.5 text-center font-mono text-[10px] text-slate-500">
        <span />
        {blocks.map((b) => (
          <span key={b}>{b}</span>
        ))}
      </div>
      <div className="space-y-1.5">
        {days.map((day) => (
          <div
            key={day}
            className="grid grid-cols-[44px_repeat(6,minmax(0,1fr))] items-center gap-1.5"
          >
            <span className="font-mono text-xs text-slate-600">{day}</span>
            {blocks.map((block) => {
              const cell = cellMap.get(`${day}-${block}`) || {
                day,
                block,
                blockIndex: 0,
                sessions: 0,
                leads: 0,
              };
              return (
                <div
                  key={block}
                  className={`flex h-7 items-center justify-center rounded-md border font-mono text-[11px] font-medium transition-transform hover:scale-105 ${toneClass(
                    cell.sessions,
                    cell.leads
                  )}`}
                  title={`${day} ${block} UTC: ${cell.sessions} sessions, ${cell.leads} leads`}
                >
                  {cell.sessions > 0 ? cell.sessions : ''}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-3 font-mono text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-indigo-100" /> Low
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-indigo-600" /> Peak
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-orange-500" /> Lead Converted
        </span>
      </div>
    </div>
  );
}
