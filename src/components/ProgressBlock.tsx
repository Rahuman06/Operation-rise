import type { ProgressSummary } from '../types/tracker';
import { formatIterationNumber } from '../utils/progress';

interface ProgressBlockProps {
  label: string;
  summary: ProgressSummary;
}

export function ProgressBlock({ label, summary }: ProgressBlockProps) {
  const {
    total,
    completed,
    inProgress,
    pending,
    onHold,
    overdue,
    percentage,
    xpEarned,
    currentIteration,
  } = summary;

  return (
    <div className="border border-zinc-800 rounded-xl bg-zinc-900/70 p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
        <div className="text-xs font-mono uppercase tracking-wider text-zinc-400">
          {label}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm">
          <span className="text-zinc-100 font-medium">
            {completed} / {total} Completed
          </span>
          <span className="text-emerald-400 font-mono font-medium">
            {percentage}%
          </span>
          <span className="text-zinc-300 font-mono">
            {xpEarned} XP Earned
          </span>
        </div>
      </div>

      <div
        className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden"
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label} progress`}
      >
        <div
          className="h-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="mt-3.5 grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs">
        <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-md px-2.5 py-1.5">
          <span className="text-zinc-500 block">Total</span>
          <span className="font-mono text-zinc-100 font-medium">{total}</span>
        </div>
        <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-md px-2.5 py-1.5">
          <span className="text-zinc-500 block">Completed</span>
          <span className="font-mono text-emerald-400 font-medium">{completed}</span>
        </div>
        <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-md px-2.5 py-1.5">
          <span className="text-zinc-500 block">In Progress</span>
          <span className="font-mono text-zinc-100 font-medium">{inProgress}</span>
        </div>
        <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-md px-2.5 py-1.5">
          <span className="text-zinc-500 block">Pending</span>
          <span className="font-mono text-zinc-300 font-medium">{pending}</span>
        </div>
        <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-md px-2.5 py-1.5">
          <span className="text-zinc-500 block">On Hold</span>
          <span className="font-mono text-amber-400 font-medium">{onHold}</span>
        </div>
        <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-md px-2.5 py-1.5">
          <span className="text-zinc-500 block">Overdue</span>
          <span className={`font-mono font-medium ${overdue > 0 ? 'text-red-400' : 'text-zinc-400'}`}>
            {overdue}
          </span>
        </div>
      </div>

      <div className="mt-3 text-xs text-zinc-400">
        {currentIteration ? (
          <span>
            Active Focus:{' '}
            <span className="text-zinc-200 font-medium">
              {formatIterationNumber(currentIteration.number)} — {currentIteration.title}
            </span>
          </span>
        ) : total > 0 ? (
          <span className="text-emerald-400 font-medium">
            All {total} iterations completed
          </span>
        ) : (
          <span>No iterations yet — add steps to build this workflow.</span>
        )}
      </div>
    </div>
  );
}
