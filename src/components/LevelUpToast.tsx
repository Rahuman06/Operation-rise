import { Award, CheckCircle2, ShieldAlert, TrendingUp, X } from 'lucide-react';
import type { NotificationBanner } from '../types/tracker';

interface LevelUpToastProps {
  notifications: NotificationBanner[];
  onDismiss: (id: string) => void;
}

export function LevelUpToast({ notifications, onDismiss }: LevelUpToastProps) {
  if (notifications.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      aria-live="polite"
    >
      {notifications.map((n) => (
        <div
          key={n.id}
          className={`pointer-events-auto animate-rise-event flex items-start gap-3 rounded-lg border px-4 py-3 shadow-xl ${
            n.kind === 'error'
              ? 'border-red-500/40 bg-zinc-900 text-red-200'
              : n.kind === 'level_up' || n.kind === 'achievement'
                ? 'border-emerald-500/50 bg-zinc-900 text-zinc-100'
                : 'border-zinc-700 bg-zinc-900 text-zinc-100'
          }`}
        >
          <span className="mt-0.5 shrink-0">
            {n.kind === 'level_up' ? (
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            ) : n.kind === 'achievement' ? (
              <Award className="w-4 h-4 text-emerald-400" />
            ) : n.kind === 'error' ? (
              <ShieldAlert className="w-4 h-4 text-red-400" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold tracking-wide text-zinc-100">
              {n.title}
            </div>
            <div className="text-xs text-zinc-400 mt-0.5">{n.detail}</div>
          </div>
          <button
            type="button"
            onClick={() => onDismiss(n.id)}
            className="p-0.5 text-zinc-500 hover:text-zinc-200"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
