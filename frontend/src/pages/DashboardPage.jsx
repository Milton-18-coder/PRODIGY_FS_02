import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  UserCheck,
  UserX,
  Building2,
  UserPlus,
  Download,
  BarChart3,
  ArrowUpRight,
  Clock,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/common/Avatar';
import { ActionBadge, StatusBadge } from '../components/common/Badge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmployeeGrowthChart from '../components/charts/EmployeeGrowthChart';
import DepartmentDistributionChart from '../components/charts/DepartmentDistributionChart';
import { formatCurrency, formatDate, formatRelativeTime } from '../utils/formatters';

function getGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardPage() {
  const { admin } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.get('/dashboard/stats');
        if (active) setStats(res.data.data);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load dashboard metrics.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const res = await api.get('/employees/export/csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `stratahr_employees_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Employee directory exported to CSV.');
    } catch {
      toast.error('Failed to export employee CSV.');
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading workforce intelligence..." />;
  }

  const kpis = stats?.kpis || {
    total_employees: 0,
    active_employees: 0,
    inactive_employees: 0,
    total_departments: 0,
    active_payroll: 0,
    average_salary: 0,
  };

  const activeRate =
    kpis.total_employees > 0
      ? Math.round((kpis.active_employees / kpis.total_employees) * 100)
      : 0;
  const inactiveRate = kpis.total_employees > 0 ? 100 - activeRate : 0;

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Executive Welcome Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#07122E] via-[#0B1D4A] to-[#133884] text-white p-6 sm:p-7 shadow-card">
        <div className="absolute -right-12 -top-12 h-56 w-56 rounded-full bg-sky-400/20 blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 bottom-0 h-40 w-40 rounded-full bg-blue-500/20 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold text-sky-300">
              <Sparkles className="h-3 w-3" />
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {getGreeting()}, {admin?.name || 'Administrator'}
            </h2>
            <p className="text-sm text-blue-100/80 max-w-2xl">
              Your workforce is operating at <span className="font-bold text-white">{activeRate}%</span>{' '}
              active capacity across{' '}
              <span className="font-bold text-white">{kpis.total_departments}</span> departments with{' '}
              <span className="font-mono font-semibold text-sky-300">
                {formatCurrency(kpis.active_payroll)}
              </span>{' '}
              in active annual payroll.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/employees/new')}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-950 shadow-lg shadow-sky-500/25 hover:brightness-110 transition-all"
            >
              <UserPlus className="h-4 w-4" />
              Add Employee
            </button>

            <button
              type="button"
              onClick={() => navigate('/departments')}
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-white backdrop-blur-md transition-all"
            >
              <Building2 className="h-4 w-4 text-sky-300" />
              Departments
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={exporting}
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-white backdrop-blur-md transition-all disabled:opacity-60"
            >
              <Download className="h-4 w-4 text-sky-300" />
              {exporting ? 'Exporting...' : 'Export CSV'}
            </button>

            <button
              type="button"
              onClick={() => navigate('/reports')}
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-white backdrop-blur-md transition-all"
            >
              <BarChart3 className="h-4 w-4 text-sky-300" />
              Analytics
            </button>
          </div>
        </div>
      </section>

      {/* 4 KPI Stat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <div
          onClick={() => navigate('/employees')}
          className="enterprise-card p-5 hover:shadow-card-hover hover:-translate-y-0.5 cursor-pointer group"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Total Employees
              </p>
              <p className="text-3xl font-extrabold text-slate-900 dark:text-white mt-2 font-mono">
                {kpis.total_employees}
              </p>
            </div>
            <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 text-white flex items-center justify-center shadow-md shadow-blue-600/25 group-hover:scale-105 transition-transform">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-sky-400">
              <TrendingUp className="h-3.5 w-3.5" />
              Avg salary {formatCurrency(kpis.average_salary)}
            </span>
            <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-blue-500 transition-colors" />
          </div>
        </div>

        <div
          onClick={() => navigate('/employees?status=Active')}
          className="enterprise-card p-5 hover:shadow-card-hover hover:-translate-y-0.5 cursor-pointer group"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Active Employees
              </p>
              <p className="text-3xl font-extrabold text-slate-900 dark:text-white mt-2 font-mono">
                {kpis.active_employees}
              </p>
            </div>
            <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center shadow-md shadow-emerald-600/25 group-hover:scale-105 transition-transform">
              <UserCheck className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                {activeRate}% of workforce
              </span>
              <span className="text-slate-400">Active roster</span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                style={{ width: `${activeRate}%` }}
              />
            </div>
          </div>
        </div>

        <div
          onClick={() => navigate('/employees?status=Inactive')}
          className="enterprise-card p-5 hover:shadow-card-hover hover:-translate-y-0.5 cursor-pointer group"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Inactive Employees
              </p>
              <p className="text-3xl font-extrabold text-slate-900 dark:text-white mt-2 font-mono">
                {kpis.inactive_employees}
              </p>
            </div>
            <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-rose-500 to-orange-500 text-white flex items-center justify-center shadow-md shadow-rose-600/20 group-hover:scale-105 transition-transform">
              <UserX className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-rose-600 dark:text-rose-400 font-semibold">
                {inactiveRate}% on leave / offboarded
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-500 to-orange-400"
                style={{ width: `${inactiveRate}%` }}
              />
            </div>
          </div>
        </div>

        <div
          onClick={() => navigate('/departments')}
          className="enterprise-card p-5 hover:shadow-card-hover hover:-translate-y-0.5 cursor-pointer group"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Total Departments
              </p>
              <p className="text-3xl font-extrabold text-slate-900 dark:text-white mt-2 font-mono">
                {kpis.total_departments}
              </p>
            </div>
            <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/25 group-hover:scale-105 transition-transform">
              <Building2 className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs">
            <span className="font-semibold text-indigo-600 dark:text-indigo-400">
              Manage structure & budgets
            </span>
            <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-indigo-500 transition-colors" />
          </div>
        </div>
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 enterprise-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Employee Growth Trajectory
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                12-month cumulative headcount and monthly onboarding velocity
              </p>
            </div>
            <Link
              to="/reports"
              className="text-xs font-semibold text-blue-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1"
            >
              Full Report <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <EmployeeGrowthChart data={stats?.growth_chart || []} />
        </div>

        <div className="xl:col-span-5 enterprise-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Department Distribution
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click any department to filter employees
              </p>
            </div>
            <Link
              to="/departments"
              className="text-xs font-semibold text-blue-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1"
            >
              Manage <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <DepartmentDistributionChart data={stats?.department_distribution || []} />
        </div>
      </section>

      {/* Recently Added Employees + Activity History */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 enterprise-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Recently Added Employees
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Latest team members onboarded to the directory
              </p>
            </div>
            <Link
              to="/employees"
              className="text-xs font-semibold text-blue-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1"
            >
              View Directory <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {(stats?.recent_employees || []).map((emp) => (
              <Link
                key={emp.id}
                to={`/employees/${emp.id}`}
                className="flex items-center justify-between gap-4 py-3 px-2 -mx-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={emp.full_name} src={emp.profile_photo} size="md" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-sky-400 transition-colors">
                        {emp.full_name}
                      </p>
                      <span className="font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {emp.employee_id}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {emp.designation} • {emp.department_name}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="hidden sm:block text-xs text-slate-400">
                    Joined {formatDate(emp.joining_date)}
                  </span>
                  <StatusBadge status={emp.status} />
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="xl:col-span-5 enterprise-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-600 dark:text-sky-400" />
                Activity History
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Real-time audit log of system changes
              </p>
            </div>
            <Link
              to="/reports"
              className="text-xs font-semibold text-blue-600 dark:text-sky-400 hover:underline"
            >
              Audit Log
            </Link>
          </div>

          <div className="space-y-3">
            {(stats?.recent_activities || []).map((act) => (
              <div
                key={act.id}
                className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/80"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <ActionBadge action={act.action} />
                  <span className="text-[11px] text-slate-400">
                    {formatRelativeTime(act.created_at)}
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  {act.description}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">Actor: {act.admin_name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
