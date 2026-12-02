import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Loader2,
  ArrowRight,
  Users,
  BarChart3,
  Sparkles,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const { login } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      next.email = 'Please enter a valid administrator email.';
    }
    if (!password) {
      next.password = 'Password is required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const admin = await login(email.trim(), password);
      toast.success(`Welcome back, ${admin.name}!`, 'Authenticated');
      navigate('/', { replace: true });
    } catch (err) {
      const apiMsg = err.response?.data?.message || 'Unable to sign in. Verify your credentials.';
      const apiErrors = err.response?.data?.errors || {};
      setErrors({ ...apiErrors, form: apiMsg });
      toast.error(apiMsg, 'Authentication Failed');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCredentials = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setErrors({});
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-[#F4F7FB] dark:bg-[#050B18]">
      {/* Left Deep Navy Architectural Hero */}
      <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative overflow-hidden bg-gradient-to-br from-[#040916] via-[#09183B] to-[#0E2963] text-white p-12 flex-col justify-between">
        {/* Ambient Electric Blue Glows */}
        <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-blue-600/25 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 h-[420px] w-[420px] rounded-full bg-sky-400/20 blur-3xl pointer-events-none" />
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.8) 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* Brand */}
        <div className="relative z-10 flex items-center gap-3.5">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 p-[1px] shadow-glow">
            <div className="h-full w-full rounded-[15px] bg-[#07122D] flex items-center justify-center">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-6 w-6 text-sky-400"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 2L3 7l9 5 9-5-9-5z" />
                <path d="M3 12l9 5 9-5" />
                <path d="M3 17l9 5 9-5" />
              </svg>
            </div>
          </div>
          <div>
            <span className="text-2xl font-extrabold tracking-tight">
              Strata<span className="text-sky-400">HR</span>
            </span>
            <p className="text-[11px] uppercase tracking-[0.22em] text-blue-200/70 font-semibold">
              Workforce Operations Platform
            </p>
          </div>
        </div>

        {/* Center Narrative */}
        <div className="relative z-10 max-w-xl space-y-6 my-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs font-semibold text-sky-300">
            <Sparkles className="h-3.5 w-3.5" />
            Enterprise People & Organization Command
          </div>

          <h2 className="text-4xl xl:text-5xl font-extrabold leading-[1.12] tracking-tight">
            Precision workforce management,{' '}
            <span className="bg-gradient-to-r from-sky-300 via-blue-300 to-cyan-200 bg-clip-text text-transparent">
              engineered for clarity.
            </span>
          </h2>

          <p className="text-base text-blue-100/80 leading-relaxed">
            Manage employee directories, department budgets, compensation analytics, and live audit
            trails inside one unified, JWT-secured workspace.
          </p>

          <div className="grid grid-cols-3 gap-4 pt-4">
            <div className="p-4 rounded-2xl bg-white/[0.06] border border-white/10 backdrop-blur-md">
              <Users className="h-5 w-5 text-sky-400 mb-2" />
              <p className="text-sm font-bold">Full Lifecycle</p>
              <p className="text-xs text-blue-200/70 mt-0.5">Onboarding to audit history</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/[0.06] border border-white/10 backdrop-blur-md">
              <BarChart3 className="h-5 w-5 text-cyan-300 mb-2" />
              <p className="text-sm font-bold">Live Analytics</p>
              <p className="text-xs text-blue-200/70 mt-0.5">Growth & payroll insights</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/[0.06] border border-white/10 backdrop-blur-md">
              <ShieldCheck className="h-5 w-5 text-blue-300 mb-2" />
              <p className="text-sm font-bold">RBAC Security</p>
              <p className="text-xs text-blue-200/70 mt-0.5">Bcrypt + JWT protection</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 flex items-center justify-between text-xs text-blue-200/60">
          <span>StrataHR Enterprise Suite v2.0</span>
          <span>MySQL • Express • React • Tailwind</span>
        </div>
      </div>

      {/* Right Authentication Panel */}
      <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-center px-6 sm:px-12 py-10 relative">
        <button
          type="button"
          onClick={() => toggleTheme(false)}
          className="absolute top-6 right-6 h-10 w-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-sky-400 transition-colors"
          aria-label="Toggle theme"
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <div className="w-full max-w-md mx-auto">
          {/* Mobile Brand */}
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-400 flex items-center justify-center text-white font-bold">
              S
            </div>
            <span className="text-xl font-extrabold text-slate-900 dark:text-white">
              Strata<span className="text-blue-600 dark:text-sky-400">HR</span>
            </span>
          </div>

          <div className="mb-8">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400 mb-2">
              <ShieldCheck className="h-3.5 w-3.5" />
              Administrator Console
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Sign in to continue
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
              Enter your administrator credentials to manage personnel records.
            </p>
          </div>

          <div className="enterprise-card p-6 sm:p-8">
            {errors.form && (
              <div className="mb-5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs font-medium text-rose-700 dark:text-rose-300">
                {errors.form}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Administrator Email
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrors((p) => ({ ...p, email: undefined, form: undefined }));
                    }}
                    placeholder="admin@stratahr.io"
                    className={`enterprise-input pl-10 ${
                      errors.email ? 'border-rose-500 focus:border-rose-500' : ''
                    }`}
                  />
                </div>
                {errors.email && (
                  <p className="text-xs font-medium text-rose-500 mt-1">{errors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrors((p) => ({ ...p, password: undefined, form: undefined }));
                    }}
                    placeholder="Enter your password"
                    className={`enterprise-input pl-10 pr-10 ${
                      errors.password ? 'border-rose-500 focus:border-rose-500' : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-2.5 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs font-medium text-rose-500 mt-1">{errors.password}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="enterprise-btn-primary w-full py-3"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to Dashboard</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {/* Quick-fill Demo Helper */}
            <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                Seeded Demo Accounts
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => fillDemoCredentials('admin@stratahr.io', 'Admin@1234')}
                  className="text-left p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/70 hover:border-blue-400 dark:hover:border-sky-500/50 bg-slate-50/70 dark:bg-slate-900/50 transition-all"
                >
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    Super Admin
                  </p>
                  <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                    admin@stratahr.io
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemoCredentials('elena.vance@stratahr.io', 'HrAdmin@1234')}
                  className="text-left p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/70 hover:border-blue-400 dark:hover:border-sky-500/50 bg-slate-50/70 dark:bg-slate-900/50 transition-all"
                >
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100">HR Admin</p>
                  <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                    elena.vance@stratahr.io
                  </p>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
