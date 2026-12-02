import { useCallback, useEffect, useState } from 'react';
import {
  Download,
  IndianRupee,
  Users,
  TrendingUp,
  Activity,
  ChevronLeft,
  ChevronRight,
  Search,
} from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import BreakdownBarChart from '../components/charts/BreakdownBarChart';
import { ActionBadge } from '../components/common/Badge';
import { formatCurrency, formatRelativeTime } from '../utils/formatters';

export default function ReportsPage() {
  const { toast } = useToast();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const [logs, setLogs] = useState([]);
  const [logPagination, setLogPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [logFilters, setLogFilters] = useState({ action: 'all', entity_type: 'all', search: '' });
  const [logPage, setLogPage] = useState(1);
  const [loadingLogs, setLoadingLogs] = useState(false);

  useEffect(() => {
    api
      .get('/reports/analytics')
      .then((res) => setReport(res.data.data))
      .catch((err) => toast.error(err.response?.data?.message || 'Failed to load analytics.'))
      .finally(() => setLoading(false));
  }, []);

  const fetchLogs = useCallback(async () => {
    setLoadingLogs(true);
    try {
      const params = { page: logPage, limit: 10 };
      if (logFilters.action !== 'all') params.action = logFilters.action;
      if (logFilters.entity_type !== 'all') params.entity_type = logFilters.entity_type;
      if (logFilters.search.trim()) params.search = logFilters.search.trim();

      const res = await api.get('/activities', { params });
      setLogs(res.data.data.logs || []);
      setLogPagination(res.data.data.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
    } catch {
      // silent fallback
    } finally {
      setLoadingLogs(false);
    }
  }, [logFilters, logPage]);

  useEffect(() => {
    const t = setTimeout(fetchLogs, 200);
    return () => clearTimeout(t);
  }, [fetchLogs]);

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const res = await api.get('/employees/export/csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `stratahr_full_report_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Workforce report exported as CSV.');
    } catch {
      toast.error('Failed to export report.');
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Generating workforce & compensation analytics..." />;
  }

  const ov = report?.overview || {};

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Reports, Analytics & Audit History
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Department payroll benchmarks, workforce demographics, and complete system activity log
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={exporting}
          className="enterprise-btn-primary py-2"
        >
          <Download className="h-4 w-4" />
          <span>{exporting ? 'Exporting...' : 'Export Workforce CSV'}</span>
        </button>
      </div>

      {/* Compensation Summary KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="enterprise-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Annual Payroll
            </span>
            <IndianRupee className="h-4 w-4 text-blue-600 dark:text-sky-400" />
          </div>
          <p className="text-2xl font-extrabold font-mono text-slate-900 dark:text-white mt-2">
            {formatCurrency(ov.total_payroll)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Across {ov.total_employees} employees
          </p>
        </div>

        <div className="enterprise-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Mean Salary
            </span>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-extrabold font-mono text-slate-900 dark:text-white mt-2">
            {formatCurrency(ov.average_salary)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Organization-wide average
          </p>
        </div>

        <div className="enterprise-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Compensation Spread
            </span>
            <Users className="h-4 w-4 text-indigo-500" />
          </div>
          <p className="text-lg font-extrabold font-mono text-slate-900 dark:text-white mt-2">
            {formatCurrency(ov.min_salary)} – {formatCurrency(ov.max_salary)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Min to max base pay</p>
        </div>

        <div className="enterprise-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Active Retention Ratio
            </span>
            <Activity className="h-4 w-4 text-sky-500" />
          </div>
          <p className="text-2xl font-extrabold font-mono text-slate-900 dark:text-white mt-2">
            {ov.total_employees > 0
              ? `${Math.round((ov.active_employees / ov.total_employees) * 100)}%`
              : '0%'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {ov.active_employees} active / {ov.inactive_employees} inactive
          </p>
        </div>
      </section>

      {/* Demographic & Employment Breakdowns */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="enterprise-card p-6">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
            Employment Type Mix
          </h3>
          <BreakdownBarChart
            items={report?.employment_type_breakdown || []}
            accentClass="from-blue-600 to-cyan-400"
          />
        </div>

        <div className="enterprise-card p-6">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
            Gender Diversity
          </h3>
          <BreakdownBarChart
            items={report?.gender_breakdown || []}
            accentClass="from-indigo-600 to-sky-400"
          />
        </div>

        <div className="enterprise-card p-6">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
            Workforce Tenure
          </h3>
          <BreakdownBarChart
            items={report?.tenure_breakdown || []}
            accentClass="from-sky-500 to-emerald-400"
          />
        </div>
      </section>

      {/* Department Payroll Matrix */}
      <section className="enterprise-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Department Payroll & Budget Matrix
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time compensation breakdown aggregated from MySQL employee records
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3 px-5">Department</th>
                <th className="py-3 px-4">Headcount</th>
                <th className="py-3 px-4">Avg Salary</th>
                <th className="py-3 px-4">Total Payroll</th>
                <th className="py-3 px-4">Annual Budget</th>
                <th className="py-3 px-5">Utilization</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-sm">
              {(report?.department_analytics || []).map((dept) => {
                const util =
                  dept.annual_budget > 0
                    ? Math.round((dept.total_payroll / dept.annual_budget) * 100)
                    : 0;
                return (
                  <tr key={dept.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: dept.accent_color || '#2563EB' }}
                        />
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">{dept.name}</p>
                          <p className="text-xs text-slate-400">Lead: {dept.manager_name || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {dept.total_count}
                      </span>{' '}
                      <span className="text-emerald-600 dark:text-emerald-400">
                        ({dept.active_count} active)
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-700 dark:text-slate-200">
                      {formatCurrency(dept.avg_salary)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs font-bold text-slate-900 dark:text-white">
                      {formatCurrency(dept.total_payroll)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-500 dark:text-slate-400">
                      {formatCurrency(dept.annual_budget)}
                    </td>
                    <td className="py-3.5 px-5 w-44">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.min(100, util)}%`,
                              backgroundColor: dept.accent_color || '#2563EB',
                            }}
                          />
                        </div>
                        <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-300 w-10 text-right">
                          {util}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Complete Activity History Log */}
      <section className="enterprise-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              System Activity History
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Complete audit log of employee, department, and authentication events
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={logFilters.search}
                onChange={(e) => {
                  setLogPage(1);
                  setLogFilters((p) => ({ ...p, search: e.target.value }));
                }}
                placeholder="Search logs..."
                className="enterprise-input py-1.5 pl-8 text-xs w-44"
              />
            </div>

            <select
              value={logFilters.action}
              onChange={(e) => {
                setLogPage(1);
                setLogFilters((p) => ({ ...p, action: e.target.value }));
              }}
              className="enterprise-input py-1.5 text-xs w-32"
            >
              <option value="all">All Actions</option>
              <option value="CREATE">CREATE</option>
              <option value="UPDATE">UPDATE</option>
              <option value="DELETE">DELETE</option>
              <option value="EXPORT">EXPORT</option>
              <option value="LOGIN">LOGIN</option>
            </select>

            <select
              value={logFilters.entity_type}
              onChange={(e) => {
                setLogPage(1);
                setLogFilters((p) => ({ ...p, entity_type: e.target.value }));
              }}
              className="enterprise-input py-1.5 text-xs w-36"
            >
              <option value="all">All Entities</option>
              <option value="employee">Employees</option>
              <option value="department">Departments</option>
              <option value="admin">Admins</option>
            </select>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
          {loadingLogs ? (
            <LoadingSpinner label="Loading activity logs..." />
          ) : logs.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-400">
              No activity log entries match your filter.
            </p>
          ) : (
            logs.map((log) => (
              <div
                key={log.id}
                className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
              >
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <ActionBadge action={log.action} />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-800 dark:text-slate-100">
                      {log.description}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Actor: <span className="font-semibold">{log.admin_name}</span> • Target:{' '}
                      <span className="capitalize">{log.entity_type}</span>
                      {log.entity_label ? ` (${log.entity_label})` : ''}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] text-slate-400 shrink-0">
                  {formatRelativeTime(log.created_at)}
                </span>
              </div>
            ))
          )}
        </div>

        {logPagination.totalPages > 1 && (
          <div className="px-6 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">
              Page {logPagination.page} of {logPagination.totalPages} ({logPagination.total} events)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={logPagination.page <= 1}
                onClick={() => setLogPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={logPagination.page >= logPagination.totalPages}
                onClick={() => setLogPage((p) => Math.min(logPagination.totalPages, p + 1))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
