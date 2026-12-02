export function StatusBadge({ status }) {
  const isActive = status === 'Active';
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold tracking-tight ${
        isActive
          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
          : 'bg-rose-50 text-rose-700 border border-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isActive ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
        }`}
      />
      {status}
    </span>
  );
}

export function EmploymentTypeBadge({ type }) {
  const styles = {
    'Full-Time':
      'bg-blue-50 text-blue-700 border-blue-200/80 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
    'Part-Time':
      'bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
    Contract:
      'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
    Intern:
      'bg-indigo-50 text-indigo-700 border-indigo-200/80 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-medium border ${
        styles[type] || styles['Full-Time']
      }`}
    >
      {type}
    </span>
  );
}

export function ActionBadge({ action }) {
  const styles = {
    CREATE: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30',
    UPDATE: 'bg-blue-500/15 text-blue-600 dark:text-blue-300 border-blue-500/30',
    DELETE: 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30',
    LOGIN: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border-indigo-500/30',
    LOGOUT: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30',
    EXPORT: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border-cyan-500/30',
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold tracking-wider border ${
        styles[action] || styles.UPDATE
      }`}
    >
      {action}
    </span>
  );
}
