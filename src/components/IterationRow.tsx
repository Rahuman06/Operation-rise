import {
  ArrowDown,
  ArrowUp,
  Calendar,
  Check,
  Circle,
  Clock,
  Copy,
  FileText,
  GripVertical,
  Link as LinkIcon,
  Pause,
  Trash2,
} from 'lucide-react';
import type { Iteration, IterationStatus, XpConfig } from '../types/tracker';
import { formatShortDate, getTodayKey, isDateOverdue } from '../utils/date';
import {
  formatIterationNumber,
  getChecklistProgress,
  getXpForDifficulty,
} from '../utils/progress';

interface IterationRowProps {
  iteration: Iteration;
  index: number;
  totalCount: number;
  xpConfig: XpConfig;
  isDragging?: boolean;
  onSelect: (iteration: Iteration) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onToggleToday: () => void;
  onDragStart: () => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: () => void;
  onDragEnd: () => void;
}

const STATUS_LABELS: Record<IterationStatus, string> = {
  not_started: 'Pending',
  in_progress: 'In Progress',
  completed: 'Completed',
  on_hold: 'On Hold',
};

const DIFFICULTY_LABEL: Record<Iteration['difficulty'], string> = {
  small: 'Small',
  medium: 'Medium',
  major: 'Major',
};

export function IterationRow({
  iteration,
  index,
  totalCount,
  xpConfig,
  isDragging = false,
  onSelect,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onDelete,
  onToggleToday,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: IterationRowProps) {
  const todayKey = getTodayKey();
  const { checked, total } = getChecklistProgress(iteration.checklist);
  const isCompleted = iteration.status === 'completed';
  const isInProgress = iteration.status === 'in_progress';
  const isOnHold = iteration.status === 'on_hold';
  const overdue = !isCompleted && isDateOverdue(iteration.deadline, todayKey);
  const isPlannedToday =
    iteration.plannedForTodayDate === todayKey ||
    iteration.plannedStartDate === todayKey ||
    iteration.deadline === todayKey;

  const hasNotes = iteration.notes.trim().length > 0;
  const hasLinks =
    iteration.evidenceUrl.trim().length > 0 ||
    iteration.referenceLinks.length > 0;
  const xpAmount = getXpForDifficulty(iteration.difficulty, xpConfig);

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      className={`border rounded-lg transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-2 px-3 py-2.5 ${
        isDragging ? 'opacity-50 border-emerald-500' : ''
      } ${
        isCompleted
          ? 'border-emerald-500/30 bg-emerald-950/20 hover:bg-emerald-950/30'
          : overdue
            ? 'border-red-500/40 bg-zinc-900/90 hover:border-red-500/60'
            : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700 hover:bg-zinc-900'
      }`}
    >
      <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
        <span
          className="mt-1 sm:mt-0 text-zinc-600 hover:text-zinc-400 cursor-grab active:cursor-grabbing shrink-0"
          title="Drag to reorder"
          aria-hidden="true"
        >
          <GripVertical className="w-4 h-4" />
        </span>

        <button
          type="button"
          onClick={() => onSelect(iteration)}
          className="flex items-start sm:items-center gap-3 min-w-0 flex-1 text-left focus:outline-none group"
        >
          <span
            className={`mt-0.5 sm:mt-0 inline-flex items-center justify-center w-6 h-6 rounded-full shrink-0 border ${
              isCompleted
                ? 'bg-emerald-500 border-emerald-500 text-zinc-950'
                : isInProgress
                  ? 'bg-zinc-100 border-zinc-100 text-zinc-950'
                  : isOnHold
                    ? 'bg-amber-500/10 border-amber-500/50 text-amber-400'
                    : 'bg-zinc-950 border-zinc-700 text-zinc-500'
            }`}
            aria-hidden="true"
          >
            {isCompleted ? (
              <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
            ) : isInProgress ? (
              <Clock className="w-3.5 h-3.5" strokeWidth={2} />
            ) : isOnHold ? (
              <Pause className="w-3 h-3" strokeWidth={2} />
            ) : (
              <Circle className="w-3 h-3" strokeWidth={2} />
            )}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-zinc-500 shrink-0">
                {formatIterationNumber(iteration.number)}
              </span>
              <span className="text-sm font-medium text-zinc-100 group-hover:text-emerald-400 transition-colors truncate">
                {iteration.title}
              </span>
              <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-zinc-400">
                {DIFFICULTY_LABEL[iteration.difficulty]} · {xpAmount} XP
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-zinc-500">
              {iteration.description && (
                <span className="line-clamp-1 max-w-md">{iteration.description}</span>
              )}
              {iteration.deadline && (
                <span
                  className={`inline-flex items-center gap-1 font-mono text-[11px] ${
                    overdue ? 'text-red-400' : 'text-zinc-400'
                  }`}
                >
                  <Calendar className="w-3 h-3" />
                  {overdue ? 'Overdue: ' : 'Due: '}
                  {formatShortDate(iteration.deadline)}
                </span>
              )}
            </div>
          </div>
        </button>
      </div>

      <div className="flex items-center justify-between lg:justify-end gap-2 pl-7 lg:pl-0 shrink-0">
        <div className="flex items-center gap-1.5 text-xs text-zinc-500">
          {hasNotes && (
            <span title="Has notes" className="text-zinc-400">
              <FileText className="w-3.5 h-3.5" />
            </span>
          )}
          {hasLinks && (
            <span title="Has evidence or links" className="text-zinc-400">
              <LinkIcon className="w-3.5 h-3.5" />
            </span>
          )}
          {total > 0 && (
            <span className="font-mono text-[11px] text-zinc-400 mr-1">
              {checked}/{total}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleToday}
          title={isPlannedToday ? 'Scheduled for today' : 'Add to Today'}
          className={`px-2 py-1 rounded text-[11px] font-medium border transition-colors ${
            isPlannedToday
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
              : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
          }`}
        >
          {isPlannedToday ? 'Today' : '+Today'}
        </button>

        <span
          className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border ${
            isCompleted
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
              : isInProgress
                ? 'border-zinc-600 bg-zinc-800 text-zinc-100'
                : isOnHold
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                  : 'border-zinc-800 bg-zinc-950 text-zinc-400'
          }`}
        >
          {STATUS_LABELS[iteration.status]}
        </span>

        <div className="flex items-center gap-0.5 border-l border-zinc-800 pl-1.5">
          <button
            type="button"
            disabled={index === 0}
            onClick={onMoveUp}
            className="p-1 rounded text-zinc-500 hover:text-zinc-100 hover:bg-zinc-800 disabled:opacity-30 disabled:cursor-not-allowed"
            aria-label={`Move ${iteration.title} up`}
            title="Move up"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={index === totalCount - 1}
            onClick={onMoveDown}
            className="p-1 rounded text-zinc-500 hover:text-zinc-100 hover:bg-zinc-800 disabled:opacity-30 disabled:cursor-not-allowed"
            aria-label={`Move ${iteration.title} down`}
            title="Move down"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onDuplicate}
            className="p-1 rounded text-zinc-500 hover:text-zinc-100 hover:bg-zinc-800"
            aria-label={`Duplicate ${iteration.title}`}
            title="Duplicate step"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="p-1 rounded text-zinc-500 hover:text-red-400 hover:bg-zinc-800"
            aria-label={`Delete ${iteration.title}`}
            title="Delete step"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
