import { Check, Circle, Clock, FileText, Link as LinkIcon } from 'lucide-react';
import type { Iteration, IterationStatus } from '../types/tracker';
import { formatIterationNumber, getChecklistProgress } from '../utils/progress';

interface IterationRowProps {
  iteration: Iteration;
  onSelect: (iteration: Iteration) => void;
}

const STATUS_LABELS: Record<IterationStatus, string> = {
  not_started: 'Not Started',
  in_progress: 'In Progress',
  completed: 'Completed',
};

export function IterationRow({ iteration, onSelect }: IterationRowProps) {
  const { checked, total } = getChecklistProgress(iteration.checklist);
  const isCompleted = iteration.status === 'completed';
  const isInProgress = iteration.status === 'in_progress';
  const hasNotes = iteration.notes.trim().length > 0;
  const hasEvidence = iteration.evidenceUrl.trim().length > 0;

  return (
    <button
      type="button"
      onClick={() => onSelect(iteration)}
      className={`w-full text-left border rounded-lg px-4 py-3.5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 focus:outline-none focus:ring-2 focus:ring-zinc-900 ${
        isCompleted
          ? 'border-emerald-200 bg-emerald-50/40 hover:bg-emerald-50/70'
          : 'border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50/60'
      }`}
    >
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        <span
          className={`mt-0.5 sm:mt-0 inline-flex items-center justify-center w-6 h-6 rounded-full shrink-0 border ${
            isCompleted
              ? 'bg-emerald-700 border-emerald-700 text-white'
              : isInProgress
                ? 'bg-zinc-900 border-zinc-900 text-white'
                : 'bg-white border-zinc-300 text-zinc-400'
          }`}
          aria-hidden="true"
        >
          {isCompleted ? (
            <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
          ) : isInProgress ? (
            <Clock className="w-3.5 h-3.5" strokeWidth={2} />
          ) : (
            <Circle className="w-3 h-3" strokeWidth={2} />
          )}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2.5">
            <span className="font-mono text-xs text-zinc-400 shrink-0">
              {formatIterationNumber(iteration.number)}
            </span>
            <span
              className={`text-sm font-medium truncate ${
                isCompleted ? 'text-zinc-900' : 'text-zinc-900'
              }`}
            >
              {iteration.title}
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">
            {iteration.description}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-3 pl-9 sm:pl-0 shrink-0">
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          {hasNotes && (
            <span title="Has notes" className="inline-flex items-center text-zinc-500">
              <FileText className="w-3.5 h-3.5" />
            </span>
          )}
          {hasEvidence && (
            <span title="Has evidence link" className="inline-flex items-center text-zinc-500">
              <LinkIcon className="w-3.5 h-3.5" />
            </span>
          )}
          <span className="font-mono text-[11px] text-zinc-500">
            {checked}/{total}
          </span>
        </div>

        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium border ${
            isCompleted
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : isInProgress
                ? 'border-zinc-300 bg-zinc-100 text-zinc-900'
                : 'border-zinc-200 bg-white text-zinc-500'
          }`}
        >
          {STATUS_LABELS[iteration.status]}
        </span>
      </div>
    </button>
  );
}
