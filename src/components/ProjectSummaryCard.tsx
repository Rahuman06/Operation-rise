import { Calendar, ChevronRight, Pencil, Trash2 } from 'lucide-react';
import type {
  Iteration,
  RewardClaimRecord,
  XpConfig,
} from '../types/tracker';
import { formatShortDate } from '../utils/date';
import { computeProgressSummary, formatIterationNumber } from '../utils/progress';

interface ProjectSummaryCardProps {
  code?: string;
  title: string;
  description: string;
  category: string;
  createdAt: string;
  targetDate: string;
  iterations: Iteration[];
  xpConfig: XpConfig;
  rewardLedger: Record<string, RewardClaimRecord>;
  projectBonusKey?: string;
  onOpen: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function ProjectSummaryCard({
  code,
  title,
  description,
  category,
  createdAt,
  targetDate,
  iterations,
  xpConfig,
  rewardLedger,
  projectBonusKey,
  onOpen,
  onEdit,
  onDelete,
}: ProjectSummaryCardProps) {
  const summary = computeProgressSummary(
    iterations,
    xpConfig,
    rewardLedger,
    projectBonusKey
  );
  const isComplete = summary.total > 0 && summary.completed === summary.total;

  return (
    <div
      className={`border rounded-xl transition-colors ${
        isComplete
          ? 'border-emerald-500/40 bg-emerald-950/15 hover:border-emerald-500/60'
          : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700'
      }`}
    >
      <div className="flex items-start justify-between gap-3 p-4 sm:p-5">
        <button
          type="button"
          onClick={onOpen}
          className="flex-1 min-w-0 text-left focus:outline-none group"
        >
          <div className="flex flex-wrap items-center gap-2">
            {code && (
              <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-zinc-950 text-emerald-400 border border-zinc-800">
                {code}
              </span>
            )}
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-zinc-800/80 text-zinc-300">
              {category}
            </span>
            <h3 className="text-base font-semibold text-zinc-100 group-hover:text-emerald-400 transition-colors">
              {title}
            </h3>
          </div>

          {description && (
            <p className="text-sm text-zinc-400 mt-1 line-clamp-2">
              {description}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500">
            <span>Created {new Date(createdAt).toLocaleDateString()}</span>
            {targetDate && (
              <span className="inline-flex items-center gap-1 text-zinc-300">
                <Calendar className="w-3 h-3 text-emerald-400" />
                Target: {formatShortDate(targetDate)}
              </span>
            )}
            <span className="font-mono text-emerald-400">
              {summary.xpEarned} XP
            </span>
          </div>

          <div className="mt-3.5">
            <div className="flex items-center justify-between text-xs text-zinc-400 mb-1.5">
              <span>
                {summary.completed} / {summary.total} Steps Completed
                {summary.overdue > 0 && (
                  <span className="text-red-400 ml-2">
                    ({summary.overdue} overdue)
                  </span>
                )}
              </span>
              <span className="font-mono text-zinc-200">
                {summary.percentage}%
              </span>
            </div>
            <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${summary.percentage}%` }}
              />
            </div>
            <div className="mt-2 text-xs text-zinc-500">
              {summary.currentIteration ? (
                <span>
                  Current: {formatIterationNumber(summary.currentIteration.number)} —{' '}
                  {summary.currentIteration.title}
                </span>
              ) : summary.total > 0 ? (
                <span className="text-emerald-400 font-medium">
                  Mission Complete
                </span>
              ) : (
                <span>Blank workflow (0 steps)</span>
              )}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onEdit}
            className="p-2 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
            aria-label={`Edit ${title}`}
            title="Edit"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="p-2 rounded-md text-zinc-400 hover:text-red-400 hover:bg-zinc-800 transition-colors"
            aria-label={`Delete ${title}`}
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onOpen}
            className="p-2 rounded-md text-zinc-400 hover:text-emerald-400 hover:bg-zinc-800 transition-colors"
            aria-label={`Open ${title}`}
            title="Open workflow"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
