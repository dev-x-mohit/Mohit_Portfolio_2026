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
      <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-[var(--line)] bg-[#090D22]/40 font-mono text-xs text-[#A0A8C8]">
        No traffic recorded in this date window yet.
      </div>
    );
  }

  const width = 680;
  const height = 210;
  const padX = 28;
  const padY = 20;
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
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-56 w-full min-w-[460px]"
        role="img"
        aria-label="Traffic over time chart"
      >
        <defs>
          <linearGradient id="sessionsGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7279F7" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#7279F7" stopOpacity="0.02" />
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
              stroke="rgba(201,185,255,0.1)"
              strokeDasharray="3 4"
            />
          );
        })}

        <polygon points={areaSessions} fill="url(#sessionsGrad)" />
        <polyline
          fill="none"
          stroke="#7279F7"
          strokeWidth="2.5"
          strokeLinejoin="round"
          points={lineSessions}
        />
        <polyline
          fill="none"
          stroke="#91C9FF"
          strokeWidth="2"
          strokeDasharray="4 4"
          strokeLinejoin="round"
          points={lineUnique}
        />

        {points.map((p) => (
          <g key={p.date}>
            <circle cx={p.x} cy={p.ySessions} r="3.5" fill="#FFAA91">
              <title>
                {p.date}: {p.sessions} sessions, {p.uniqueVisitors} unique, {p.leads} leads
              </title>
            </circle>
          </g>
        ))}

        {/* X-axis start & end labels */}
        <text x={padX} y={height - 4} fill="#A0A8C8" fontSize="10" fontFamily="monospace">
          {data[0]?.date}
        </text>
        {data.length > 1 && (
          <text
            x={width - padX}
            y={height - 4}
            textAnchor="end"
            fill="#A0A8C8"
            fontSize="10"
            fontFamily="monospace"
          >
            {data[data.length - 1]?.date}
          </text>
        )}
      </svg>
      <div className="mt-2 flex items-center gap-5 font-mono text-[11px] text-[#A0A8C8]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#7279F7]" /> Sessions
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#91C9FF]" /> Unique Visitors
        </span>
      </div>
    </div>
  );
}

export function HorizontalBarList({
  items,
  emptyLabel = 'No data recorded yet.',
  accent = '#91C9FF',
}: {
  items: { label: string; value: number; sub?: string }[];
  emptyLabel?: string;
  accent?: string;
}) {
  if (!items || items.length === 0) {
    return (
      <div className="flex h-32 items-center justify-center rounded-xl border border-dashed border-[var(--line)] bg-[#090D22]/40 font-mono text-xs text-[#A0A8C8]">
        {emptyLabel}
      </div>
    );
  }

  const max = Math.max(1, ...items.map((i) => i.value));

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const pct = Math.max(4, Math.round((item.value / max) * 100));
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="truncate font-medium text-[#EAE9FF]">{item.label}</span>
              <span className="shrink-0 font-mono text-[#A0A8C8]">
                {item.value}
                {item.sub ? ` · ${item.sub}` : ''}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#090D22]">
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
      <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-[var(--line)] bg-[#090D22]/40 font-mono text-xs text-[#A0A8C8]">
        No Web Vitals samples recorded in this date window yet.
      </div>
    );
  }

  const width = 680;
  const height = 220;
  const padX = 36;
  const padY = 22;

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
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-56 w-full min-w-[460px]"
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
                stroke="rgba(201,185,255,0.1)"
                strokeDasharray="3 4"
              />
              <text
                x={padX - 6}
                y={y + 3}
                textAnchor="end"
                fill="#A0A8C8"
                fontSize="9"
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
            stroke="#FFAA91"
            strokeWidth="2.5"
            strokeLinejoin="round"
            points={lcpLine}
          />
        )}
        {fcpLine && (
          <polyline
            fill="none"
            stroke="#91C9FF"
            strokeWidth="2.2"
            strokeLinejoin="round"
            points={fcpLine}
          />
        )}
        {ttfbLine && (
          <polyline
            fill="none"
            stroke="#34D399"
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
                <circle cx={x} cy={toY(d.lcpMs)} r="3.5" fill="#FFAA91">
                  <title>
                    {d.date} · LCP P75: {d.lcpMs}ms ({d.samples} samples)
                  </title>
                </circle>
              )}
              {d.fcpMs !== null && (
                <circle cx={x} cy={toY(d.fcpMs)} r="3" fill="#91C9FF">
                  <title>
                    {d.date} · FCP P75: {d.fcpMs}ms
                  </title>
                </circle>
              )}
              {d.ttfbMs !== null && (
                <circle cx={x} cy={toY(d.ttfbMs)} r="3" fill="#34D399">
                  <title>
                    {d.date} · TTFB P75: {d.ttfbMs}ms
                  </title>
                </circle>
              )}
            </g>
          );
        })}

        <text x={padX} y={height - 4} fill="#A0A8C8" fontSize="10" fontFamily="monospace">
          {data[0]?.date}
        </text>
        {data.length > 1 && (
          <text
            x={width - padX}
            y={height - 4}
            textAnchor="end"
            fill="#A0A8C8"
            fontSize="10"
            fontFamily="monospace"
          >
            {data[data.length - 1]?.date}
          </text>
        )}
      </svg>

      <div className="mt-2 flex flex-wrap items-center gap-5 font-mono text-[11px] text-[#A0A8C8]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#FFAA91]" /> LCP P75 (ms)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#91C9FF]" /> FCP P75 (ms)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#34D399]" /> TTFB P75 (ms)
        </span>
      </div>
    </div>
  );
}
