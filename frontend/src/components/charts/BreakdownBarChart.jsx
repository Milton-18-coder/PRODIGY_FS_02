export default function BreakdownBarChart({ items = [], accentClass = 'from-blue-600 to-sky-400' }) {
  const total = items.reduce((sum, i) => sum + (i.count || 0), 0);

  if (!items.length || total === 0) {
    return <p className="text-sm text-slate-400 py-6 text-center">No data available.</p>;
  }

  return (
    <div className="space-y-3.5">
      {items.map((item) => {
        const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
        return (
          <div key={item.label} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {item.label}
              </span>
              <span className="font-mono text-slate-500 dark:text-slate-400">
                {item.count} <span className="text-slate-400">({pct}%)</span>
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${accentClass} transition-all duration-500`}
                style={{ width: `${Math.max(pct, item.count > 0 ? 4 : 0)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
