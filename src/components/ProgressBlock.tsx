import type { ProgressSummary } from '../types/tracker';
import { formatIterationNumber } from '../utils/progress';

interface ProgressBlockProps {
  label: string;
  summary: ProgressSummary;
}

export function ProgressBlock({ label, summary }: ProgressBlockProps) {
  const { completed, inProgress, notStarted, total, percentage, currentIteration } = summary;

  return (
    <div className="border border-zinc-200 rounded-lg bg-zinc-50/50 p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
        <div className="text-xs font-medium tracking-wider uppercase text-zinc-500">
          {label}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="text-zinc-900 font-medium">
            Completed: {completed} / {total}
          </span>
          <span className="text-zinc-600 font-mono text-xs sm:text-sm">
            Progress: {percentage}%
          </span>
        </div>
      </div>

      <div
        className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden"
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label} progress`}
      >
        <div
          className="h-full bg-emerald-700 transition-all duration-200"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="mt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 text-xs text-zinc-500">
        <div>
          {currentIteration ? (
            <span>
              Current:{' '}
              <span className="text-zinc-800 font-medium">
                {formatIterationNumber(currentIteration.number)} — {currentIteration.title}
              </span>{' '}
              ({currentIteration.status === 'in_progress' ? 'In Progress' : 'Next'})
            </span>
          ) : (
            <span className="text-emerald-700 font-medium">
              All {total} iterations completed
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span>In Progress: {inProgress}</span>
          <span>Not Started: {notStarted}</span>
        </div>
      </div>
    </div>
  );
}
