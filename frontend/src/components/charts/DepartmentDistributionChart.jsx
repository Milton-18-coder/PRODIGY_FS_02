import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const FALLBACK_COLORS = ['#2563EB', '#0EA5E9', '#6366F1', '#0284C7', '#1D4ED8', '#38BDF8'];

export default function DepartmentDistributionChart({ data = [] }) {
  const [activeId, setActiveId] = useState(null);
  const navigate = useNavigate();

  const total = data.reduce((sum, item) => sum + (item.count || 0), 0);

  if (!data.length || total === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-sm text-slate-400">
        No department distribution data yet.
      </div>
    );
  }

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let cumulativePercent = 0;

  const segments = data.map((dept, idx) => {
    const pct = total > 0 ? dept.count / total : 0;
    const strokeLength = pct * circumference;
    const strokeOffset = -cumulativePercent * circumference;
    cumulativePercent += pct;
    return {
      ...dept,
      color: dept.accent_color || FALLBACK_COLORS[idx % FALLBACK_COLORS.length],
      strokeLength,
      strokeOffset,
    };
  });

  const activeDept = segments.find((s) => s.id === activeId);

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      {/* Interactive Donut */}
      <div className="relative h-44 w-44 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="currentColor"
            className="text-slate-100 dark:text-slate-800/80"
            strokeWidth="18"
          />
          {segments.map((seg) => {
            if (seg.count === 0) return null;
            const isActive = activeId === seg.id;
            return (
              <circle
                key={seg.id}
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={isActive ? 22 : 18}
                strokeDasharray={`${seg.strokeLength} ${circumference}`}
                strokeDashoffset={seg.strokeOffset}
                strokeLinecap="butt"
                onMouseEnter={() => setActiveId(seg.id)}
                onMouseLeave={() => setActiveId(null)}
                onClick={() => navigate(`/employees?department_id=${seg.id}`)}
                className="cursor-pointer transition-all duration-200"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
          <span className="text-2xl font-extrabold text-slate-900 dark:text-white leading-none">
            {activeDept ? activeDept.count : total}
          </span>
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1 truncate max-w-[96px]">
            {activeDept ? activeDept.code : 'Employees'}
          </span>
        </div>
      </div>

      {/* Legend Bars */}
      <div className="flex-1 w-full space-y-2.5">
        {segments.map((seg) => (
          <button
            key={seg.id}
            type="button"
            onMouseEnter={() => setActiveId(seg.id)}
            onMouseLeave={() => setActiveId(null)}
            onClick={() => navigate(`/employees?department_id=${seg.id}`)}
            className={`w-full text-left p-2 rounded-xl transition-all ${
              activeId === seg.id
                ? 'bg-slate-100/90 dark:bg-slate-800/70'
                : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
            }`}
          >
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2 truncate">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: seg.color }}
                />
                {seg.name}
              </span>
              <span className="font-mono font-semibold text-slate-600 dark:text-slate-300 shrink-0 ml-2">
                {seg.count} ({seg.percentage}%)
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.max(seg.percentage, seg.count > 0 ? 4 : 0)}%`,
                  backgroundColor: seg.color,
                }}
              />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
