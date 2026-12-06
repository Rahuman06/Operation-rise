import { ChevronRight, Pencil, Trash2 } from 'lucide-react';
import type { Iteration } from '../types/tracker';
import { computeProgressSummary, formatIterationNumber } from '../utils/progress';

interface ProjectSummaryCardProps {
  code?: string;
  title: string;
  description: string;
  iterations: Iteration[];
  onOpen: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function ProjectSummaryCard({
  code,
  title,
  description,
  iterations,
  onOpen,
  onEdit,
  onDelete,
}: ProjectSummaryCardProps) {
  const summary = computeProgressSummary(iterations);

  return (
    <div className="border border-zinc-200 rounded-lg bg-white hover:border-zinc-300 transition-colors">
      <div className="flex items-start justify-between gap-3 p-4 sm:p-5">
        <button
          type="button"
          onClick={onOpen}
          className="flex-1 min-w-0 text-left focus:outline-none group"
        >
          <div className="flex flex-wrap items-center gap-2">
            {code && (
              <span className="font-mono text-xs font-medium px-2 py-0.5 rounded bg-zinc-100 text-zinc-800 border border-zinc-200">
                {code}
              </span>
            )}
            <h3 className="text-base font-semibold text-zinc-900 group-hover:underline underline-offset-4">
              {title}
            </h3>
          </div>

          {description && (
            <p className="text-sm text-zinc-500 mt-1 line-clamp-2">
              {description}
            </p>
          )}

          <div className="mt-4">
            <div className="flex items-center justify-between text-xs text-zinc-600 mb-1.5">
              <span>
                Completed: {summary.completed} / {summary.total}
              </span>
              <span className="font-mono">Progress: {summary.percentage}%</span>
            </div>
            <div className="w-full h-1.5 bg-zinc-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-700 transition-all duration-200"
                style={{ width: `${summary.percentage}%` }}
              />
            </div>
            <div className="mt-2 text-xs text-zinc-500">
              {summary.currentIteration ? (
                <span>
                  Current: {formatIterationNumber(summary.currentIteration.number)} —{' '}
                  {summary.currentIteration.title}
                </span>
              ) : (
                <span className="text-emerald-700 font-medium">
                  All {summary.total} iterations completed
                </span>
              )}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onEdit}
            className="p-2 rounded-md text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
            aria-label={`Edit ${title}`}
            title="Edit"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="p-2 rounded-md text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
            aria-label={`Delete ${title}`}
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onOpen}
            className="p-2 rounded-md text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
            aria-label={`Open ${title}`}
            title="Open iterations"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
