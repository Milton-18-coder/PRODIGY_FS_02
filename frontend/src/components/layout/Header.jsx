import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, Menu, Moon, Search, Sun, ArrowRight } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import Avatar from '../common/Avatar';
import { ActionBadge } from '../common/Badge';
import { formatRelativeTime } from '../../utils/formatters';

const ROUTE_TITLES = [
  { match: /^\/$/, title: 'Executive Dashboard', subtitle: 'Workforce metrics & live activity' },
  { match: /^\/employees\/new$/, title: 'Add Employee', subtitle: 'Onboard a new team member' },
  { match: /^\/employees\/\d+\/edit$/, title: 'Edit Employee', subtitle: 'Update employee details & role' },
  { match: /^\/employees\/\d+$/, title: 'Employee Profile', subtitle: 'Comprehensive personnel record' },
  { match: /^\/employees$/, title: 'All Employees', subtitle: 'Directory, filters & management' },
  { match: /^\/departments$/, title: 'Departments', subtitle: 'Organizational units & budgets' },
  { match: /^\/reports$/, title: 'Reports & Analytics', subtitle: 'Payroll, diversity & audit history' },
  { match: /^\/settings$/, title: 'Settings', subtitle: 'Account security, theme & RBAC' },
];

export default function Header({ onOpenMobileMenu }) {
  const { isDark, toggleTheme } = useTheme();
  const { admin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [quickQuery, setQuickQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [recentLogs, setRecentLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const popoverRef = useRef(null);

  const routeMeta =
    ROUTE_TITLES.find((r) => r.match.test(location.pathname)) || {
      title: 'StrataHR',
      subtitle: 'Employee Management System',
    };

  useEffect(() => {
    function handleClickOutside(e) {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggleNotifications = async () => {
    const next = !notifOpen;
    setNotifOpen(next);
    if (next) {
      setLoadingLogs(true);
      try {
        const res = await api.get('/activities?limit=6');
        setRecentLogs(res.data.data.logs || []);
      } catch {
        setRecentLogs([]);
      } finally {
        setLoadingLogs(false);
      }
    }
  };

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const q = quickQuery.trim();
    if (!q) {
      navigate('/employees');
    } else {
      navigate(`/employees?search=${encodeURIComponent(q)}`);
      setQuickQuery('');
    }
  };

  return (
    <header className="sticky top-0 z-20 h-[72px] glass-panel border-x-0 border-t-0 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
            {routeMeta.title}
          </h1>
          <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400 truncate">
            {routeMeta.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Global Quick Search */}
        <form onSubmit={handleQuickSearch} className="hidden md:flex items-center relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={quickQuery}
            onChange={(e) => setQuickQuery(e.target.value)}
            placeholder="Quick find employee or ID..."
            className="w-56 lg:w-64 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-900/70 pl-9 pr-3 py-2 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
          />
        </form>

        {/* Theme Switcher */}
        <button
          type="button"
          onClick={() => toggleTheme(true)}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="h-10 w-10 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900/70 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-sky-400 hover:border-blue-300 dark:hover:border-sky-500/40 transition-all"
          aria-label="Toggle color theme"
        >
          {isDark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
        </button>

        {/* Recent Activity Notifications */}
        <div className="relative" ref={popoverRef}>
          <button
            type="button"
            onClick={handleToggleNotifications}
            className="relative h-10 w-10 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900/70 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-sky-400 hover:border-blue-300 dark:hover:border-sky-500/40 transition-all"
            aria-label="Recent activity notifications"
          >
            <Bell className="h-[18px] w-[18px]" />
            <span className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-blue-600 ring-2 ring-white dark:ring-slate-900" />
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-[#0D1831] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden z-40 animate-fade-in-up">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Recent Audit Activity
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate('/reports');
                  }}
                  className="text-xs font-semibold text-blue-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1"
                >
                  View all <ArrowRight className="h-3 w-3" />
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/70">
                {loadingLogs ? (
                  <p className="py-6 text-center text-xs text-slate-400">Loading activity...</p>
                ) : recentLogs.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-400">No recent events.</p>
                ) : (
                  recentLogs.map((log) => (
                    <div key={log.id} className="px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <ActionBadge action={log.action} />
                        <span className="text-[11px] text-slate-400">
                          {formatRelativeTime(log.created_at)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-200 leading-snug">
                        {log.description}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1">by {log.admin_name}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Admin Avatar Pill */}
        {admin && (
          <button
            type="button"
            onClick={() => navigate('/settings')}
            className="hidden sm:flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-900/70 hover:border-blue-300 dark:hover:border-sky-500/40 transition-all"
          >
            <Avatar name={admin.name} src={admin.avatar_url} size="xs" />
            <div className="text-left">
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-tight">
                {admin.name}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                {admin.job_title || 'Administrator'}
              </p>
            </div>
          </button>
        )}
      </div>
    </header>
  );
}
