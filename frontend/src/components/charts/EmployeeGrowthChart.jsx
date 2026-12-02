import { useState } from 'react';

export default function EmployeeGrowthChart({ data = [] }) {
  const [hoverIdx, setHoverIdx] = useState(null);

  if (!data.length) {
    return (
      <div className="h-64 flex items-center justify-center text-sm text-slate-400">
        No workforce growth data available yet.
      </div>
    );
  }

  const width = 680;
  const height = 240;
  const padLeft = 36;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 34;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const totals = data.map((d) => d.total);
  const maxVal = Math.max(...totals, 5);
  const minVal = Math.max(0, Math.min(...totals) - 2);
  const range = Math.max(1, maxVal - minVal);

  const points = data.map((d, i) => {
    const x = padLeft + (data.length === 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
    const y = padTop + innerH - ((d.total - minVal) / range) * innerH;
    return { ...d, x, y };
  });

  // Smooth cubic bezier path
  const linePath = points.reduce((acc, p, idx, arr) => {
    if (idx === 0) return `M ${p.x} ${p.y}`;
    const prev = arr[idx - 1];
    const cx = (prev.x + p.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
  }, '');

  const areaPath = `${linePath} L ${points[points.length - 1].x} ${padTop + innerH} L ${points[0].x} ${padTop + innerH} Z`;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
    y: padTop + innerH - t * innerH,
    value: Math.round(minVal + t * range),
  }));

  const activePoint = hoverIdx !== null ? points[hoverIdx] : points[points.length - 1];

  return (
    <div className="relative">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
            <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-400" />
            Total Headcount ({activePoint?.label}: {activePoint?.total})
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <span className="h-2 w-2 rounded-sm bg-sky-400/70" />
            Monthly Hires (+{activePoint?.hires})
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-56 overflow-visible select-none"
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id="growthAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.01" />
          </linearGradient>
          <linearGradient id="growthLineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines */}
        {yTicks.map((tick, idx) => (
          <g key={idx}>
            <line
              x1={padLeft}
              y1={tick.y}
              x2={width - padRight}
              y2={tick.y}
              stroke="currentColor"
              className="text-slate-200 dark:text-slate-800"
              strokeDasharray="4 4"
            />
            <text
              x={padLeft - 8}
              y={tick.y + 4}
              textAnchor="end"
              className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono"
            >
              {tick.value}
            </text>
          </g>
        ))}

        {/* Area & Line */}
        <path d={areaPath} fill="url(#growthAreaGrad)" />
        <path
          d={linePath}
          fill="none"
          stroke="url(#growthLineGrad)"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Points & Interactive Hit Targets */}
        {points.map((p, idx) => {
          const isHovered = hoverIdx === idx;
          return (
            <g key={p.month} onMouseEnter={() => setHoverIdx(idx)} className="cursor-pointer">
              {isHovered && (
                <line
                  x1={p.x}
                  y1={padTop}
                  x2={p.x}
                  y2={padTop + innerH}
                  stroke="#38BDF8"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
              )}
              <circle
                cx={p.x}
                cy={p.y}
                r={isHovered ? 6 : 3.5}
                className="fill-white dark:fill-slate-950 stroke-blue-600 dark:stroke-sky-400 transition-all duration-150"
                strokeWidth={isHovered ? 3 : 2}
              />
              <text
                x={p.x}
                y={height - 10}
                textAnchor="middle"
                className={`text-[10px] font-medium ${
                  isHovered
                    ? 'fill-blue-600 dark:fill-sky-400 font-bold'
                    : 'fill-slate-400 dark:fill-slate-500'
                }`}
              >
                {idx % 2 === 0 || isHovered || idx === points.length - 1 ? p.label : ''}
              </text>
              <rect
                x={p.x - innerW / (points.length * 2)}
                y={padTop}
                width={innerW / points.length}
                height={innerH + 24}
                fill="transparent"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
