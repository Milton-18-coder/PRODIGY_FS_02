import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Building2,
  BarChart3,
  Settings,
  LogOut,
  X,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Avatar from '../common/Avatar';

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, end: true },
  { label: 'All Employees', to: '/employees', icon: Users, end: true },
  { label: 'Add Employee', to: '/employees/new', icon: UserPlus, end: true },
  { label: 'Departments', to: '/departments', icon: Building2, end: false },
  { label: 'Reports', to: '/reports', icon: BarChart3, end: false },
  { label: 'Settings', to: '/settings', icon: Settings, end: false },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const { admin, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.info('You have been securely signed out.', 'Session Ended');
    navigate('/login', { replace: true });
  };

  const sidebarContent = (
    <div className="flex flex-col h-full w-64 bg-gradient-to-b from-[#050C1F] via-[#091534] to-[#0D1E47] text-slate-200 border-r border-white/10 select-none">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-5 h-[72px] border-b border-white/10">
        <NavLink to="/" onClick={onClose} className="flex items-center gap-3 group">
          <div className="relative h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 via-blue-600 to-cyan-400 p-[1px] shadow-glow group-hover:scale-105 transition-transform">
            <div className="h-full w-full rounded-[11px] bg-[#07122D] flex items-center justify-center">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5 text-sky-400"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 2L3 7l9 5 9-5-9-5z" />
                <path d="M3 12l9 5 9-5" className="text-blue-400" />
                <path d="M3 17l9 5 9-5" className="text-cyan-300" />
              </svg>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-extrabold tracking-tight text-white">
                Strata<span className="text-sky-400">HR</span>
              </span>
            </div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-300/70">
              Workforce OS
            </p>
          </div>
        </NavLink>

        <button
          type="button"
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 px-3.5 py-6 space-y-1.5 overflow-y-auto">
        <p className="px-3 mb-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-blue-200/45">
          Workspace
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600/90 to-sky-500/80 text-white shadow-lg shadow-blue-600/30'
                    : 'text-slate-300/85 hover:text-white hover:bg-white/[0.07]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                      isActive ? 'text-white' : 'text-blue-300/75 group-hover:text-sky-300'
                    }`}
                  />
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-cyan-200 shadow-[0_0_8px_#67e8f9]" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* Admin Card & Logout */}
      <div className="p-3.5 border-t border-white/10 space-y-2.5 bg-black/15">
        {admin && (
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.05] border border-white/10">
            <Avatar name={admin.name} src={admin.avatar_url} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white truncate">{admin.name}</p>
              <div className="flex items-center gap-1 mt-0.5">
                <ShieldCheck className="h-3 w-3 text-sky-400 shrink-0" />
                <span className="text-[11px] text-blue-200/75 capitalize truncate">
                  {admin.role?.replace('_', ' ')}
                </span>
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-300 hover:text-white hover:bg-rose-500/20 border border-transparent hover:border-rose-500/30 transition-all"
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-30 w-64">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-navy-950/70 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="relative z-10 flex">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
