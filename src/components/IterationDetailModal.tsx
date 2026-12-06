import { useEffect } from 'react';
import {
  Check,
  ExternalLink,
  Lock,
  RotateCcw,
  X,
} from 'lucide-react';
import type { Iteration, IterationStatus } from '../types/tracker';
import {
  areAllChecklistItemsChecked,
  formatIterationNumber,
  getChecklistProgress,
  isValidHttpUrl,
} from '../utils/progress';

interface IterationDetailModalProps {
  iteration: Iteration;
  contextLabel: string;
  onClose: () => void;
  onUpdate: (updated: Iteration) => void;
}

const STATUS_OPTIONS: { value: IterationStatus; label: string }[] = [
  { value: 'not_started', label: 'Not Started' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

export function IterationDetailModal({
  iteration,
  contextLabel,
  onClose,
  onUpdate,
}: IterationDetailModalProps) {
  const allVerified = areAllChecklistItemsChecked(iteration.checklist);
  const { checked, total } = getChecklistProgress(iteration.checklist);
  const isCompleted = iteration.status === 'completed';
  const evidenceTrimmed = iteration.evidenceUrl.trim();
  const hasValidEvidenceUrl = isValidHttpUrl(evidenceTrimmed);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleToggleChecklistItem = (itemId: string) => {
    if (isCompleted) return;
    const now = new Date().toISOString();
    const nextChecklist = iteration.checklist.map((item) =>
      item.id === itemId ? { ...item, checked: !item.checked } : item
    );
    const anyChecked = nextChecklist.some((item) => item.checked);
    const nextStatus: IterationStatus =
      iteration.status === 'not_started' && anyChecked
        ? 'in_progress'
        : iteration.status;

    onUpdate({
      ...iteration,
      checklist: nextChecklist,
      status: nextStatus,
      updatedAt: now,
    });
  };

  const handleStatusChange = (nextStatus: IterationStatus) => {
    if (nextStatus === 'completed' && !allVerified) {
      return;
    }
    const now = new Date().toISOString();
    onUpdate({
      ...iteration,
      status: nextStatus,
      completedAt: nextStatus === 'completed' ? now : null,
      updatedAt: now,
    });
  };

  const handleReopen = () => {
    const now = new Date().toISOString();
    onUpdate({
      ...iteration,
      status: 'in_progress',
      completedAt: null,
      updatedAt: now,
    });
  };

  const handleNotesChange = (notes: string) => {
    if (isCompleted) return;
    onUpdate({
      ...iteration,
      notes,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleEvidenceChange = (evidenceUrl: string) => {
    if (isCompleted) return;
    onUpdate({
      ...iteration,
      evidenceUrl,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-zinc-950/40 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="iteration-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl bg-white border border-zinc-200 rounded-t-xl sm:rounded-xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-zinc-200">
          <div className="min-w-0">
            <div className="text-xs font-mono uppercase tracking-wider text-zinc-500">
              {contextLabel} · Iteration {formatIterationNumber(iteration.number)}
            </div>
            <h2
              id="iteration-modal-title"
              className="text-lg font-semibold text-zinc-900 mt-0.5"
            >
              {iteration.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
            aria-label="Close iteration details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="p-5 space-y-6 overflow-y-auto">
          {/* Completed Banner + Reopen */}
          {isCompleted && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-emerald-200 bg-emerald-50/60 rounded-lg px-4 py-3">
              <div className="text-sm text-emerald-900">
                <span className="font-medium">Verified and Completed</span>
                {iteration.completedAt && (
                  <span className="text-emerald-700 text-xs block sm:inline sm:ml-2">
                    ({new Date(iteration.completedAt).toLocaleDateString()})
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleReopen}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-900 bg-white border border-zinc-300 rounded-md hover:bg-zinc-50 transition-colors shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reopen Iteration
              </button>
            </div>
          )}

          {/* Description */}
          <div>
            <h3 className="text-xs font-medium uppercase tracking-wider text-zinc-500 mb-1.5">
              Description
            </h3>
            <p className="text-sm text-zinc-700 leading-relaxed">
              {iteration.description}
            </p>
          </div>

          {/* Status Selector */}
          <div>
            <h3 className="text-xs font-medium uppercase tracking-wider text-zinc-500 mb-2">
              Status
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {STATUS_OPTIONS.map((option) => {
                const isSelected = iteration.status === option.value;
                const isDisabled = option.value === 'completed' && !allVerified;

                return (
                  <button
                    key={option.value}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => handleStatusChange(option.value)}
                    className={`px-3 py-2 rounded-md text-xs sm:text-sm font-medium border transition-colors ${
                      isSelected
                        ? option.value === 'completed'
                          ? 'border-emerald-700 bg-emerald-700 text-white'
                          : 'border-zinc-900 bg-zinc-900 text-white'
                        : isDisabled
                          ? 'border-zinc-200 bg-zinc-50 text-zinc-400 cursor-not-allowed'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
            {!allVerified && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-zinc-500">
                <Lock className="w-3.5 h-3.5 shrink-0 text-zinc-400" />
                Complete all verification checklist items below before marking as Completed.
              </p>
            )}
          </div>

          {/* Verification Checklist */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                Verification Checklist
              </h3>
              <span className="text-xs font-mono text-zinc-500">
                {checked} / {total} verified
              </span>
            </div>

            <div className="space-y-2">
              {iteration.checklist.map((item) => (
                <label
                  key={item.id}
                  className={`flex items-start gap-3 p-3 rounded-lg border transition-colors ${
                    isCompleted
                      ? 'border-emerald-200/80 bg-emerald-50/30 cursor-default'
                      : item.checked
                        ? 'border-zinc-300 bg-zinc-50 cursor-pointer'
                        : 'border-zinc-200 bg-white hover:border-zinc-300 cursor-pointer'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={item.checked}
                    disabled={isCompleted}
                    onChange={() => handleToggleChecklistItem(item.id)}
                    className="sr-only"
                  />
                  <span
                    className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                      item.checked
                        ? isCompleted
                          ? 'bg-emerald-700 border-emerald-700 text-white'
                          : 'bg-zinc-900 border-zinc-900 text-white'
                        : 'bg-white border-zinc-300'
                    }`}
                    aria-hidden="true"
                  >
                    {item.checked && <Check className="w-3 h-3" strokeWidth={3} />}
                  </span>
                  <span
                    className={`text-sm leading-snug ${
                      item.checked ? 'text-zinc-900' : 'text-zinc-700'
                    }`}
                  >
                    {item.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="iteration-notes"
                className="text-xs font-medium uppercase tracking-wider text-zinc-500"
              >
                Notes
              </label>
              <span className="text-[11px] text-zinc-400">
                {isCompleted ? 'Reopen to edit' : 'Saved automatically'}
              </span>
            </div>
            <textarea
              id="iteration-notes"
              rows={4}
              value={iteration.notes}
              disabled={isCompleted}
              onChange={(e) => handleNotesChange(e.target.value)}
              placeholder="Record what you completed, key observations, or next adjustments..."
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 disabled:bg-zinc-50 disabled:text-zinc-600"
            />
          </div>

          {/* Evidence */}
          <div>
            <label
              htmlFor="iteration-evidence"
              className="block text-xs font-medium uppercase tracking-wider text-zinc-500 mb-1.5"
            >
              Evidence (Optional Link)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="iteration-evidence"
                type="url"
                value={iteration.evidenceUrl}
                disabled={isCompleted}
                onChange={(e) => handleEvidenceChange(e.target.value)}
                placeholder="https://drive.google.com/... or https://github.com/..."
                className="flex-1 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 disabled:bg-zinc-50 disabled:text-zinc-600"
              />
              {hasValidEvidenceUrl && (
                <a
                  href={evidenceTrimmed}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-800 hover:bg-zinc-100 transition-colors shrink-0"
                >
                  Open Link
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
            {evidenceTrimmed.length > 0 && !hasValidEvidenceUrl && (
              <p className="mt-1.5 text-xs text-zinc-500">
                Enter a full URL starting with http:// or https:// to enable direct link opening.
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-zinc-200 bg-zinc-50/70 flex items-center justify-between">
          <span className="text-xs text-zinc-500">
            Last updated {new Date(iteration.updatedAt).toLocaleString()}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-md bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
