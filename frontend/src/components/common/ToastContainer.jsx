import { AlertCircle, CheckCircle2, Info, X, AlertTriangle } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const STYLE_MAP = {
  success: {
    icon: CheckCircle2,
    accent: 'border-l-4 border-l-emerald-500',
    iconBg: 'bg-emerald-500/15 text-emerald-500',
  },
  error: {
    icon: AlertCircle,
    accent: 'border-l-4 border-l-rose-500',
    iconBg: 'bg-rose-500/15 text-rose-500',
  },
  warning: {
    icon: AlertTriangle,
    accent: 'border-l-4 border-l-amber-500',
    iconBg: 'bg-amber-500/15 text-amber-500',
  },
  info: {
    icon: Info,
    accent: 'border-l-4 border-l-blue-500',
    iconBg: 'bg-blue-500/15 text-blue-500',
  },
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-3 w-full max-w-sm pointer-events-none px-4 sm:px-0">
      {toasts.map((t) => {
        const cfg = STYLE_MAP[t.type] || STYLE_MAP.info;
        const Icon = cfg.icon;
        return (
          <div
            key={t.id}
            className={`pointer-events-auto glass-panel rounded-xl p-3.5 shadow-xl flex items-start gap-3 animate-slide-in-right ${cfg.accent}`}
          >
            <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${cfg.iconBg}`}>
              <Icon className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white">{t.title}</p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                {t.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => removeToast(t.id)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
