import { useEffect, useState } from 'react';
import {
  Calendar,
  Check,
  ExternalLink,
  Lock,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { createId } from '../data/templates';
import type {
  Iteration,
  IterationDifficulty,
  IterationStatus,
  RewardClaimRecord,
  XpConfig,
} from '../types/tracker';
import { getTodayKey } from '../utils/date';
import {
  areAllChecklistItemsChecked,
  formatIterationNumber,
  getChecklistProgress,
  getXpForDifficulty,
  isValidHttpUrl,
} from '../utils/progress';

interface IterationDetailModalProps {
  iteration: Iteration;
  contextLabel: string;
  xpConfig: XpConfig;
  rewardClaim?: RewardClaimRecord;
  onClose: () => void;
  onUpdate: (updated: Iteration) => void;
}

const STATUS_OPTIONS: { value: IterationStatus; label: string }[] = [
  { value: 'not_started', label: 'Pending' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'on_hold', label: 'On Hold' },
  { value: 'completed', label: 'Completed' },
];

const DIFFICULTY_OPTIONS: { value: IterationDifficulty; label: string }[] = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'major', label: 'Major' },
];

export function IterationDetailModal({
  iteration,
  contextLabel,
  xpConfig,
  rewardClaim,
  onClose,
  onUpdate,
}: IterationDetailModalProps) {
  const [newCheckLabel, setNewCheckLabel] = useState('');
  const [newRefLabel, setNewRefLabel] = useState('');
  const [newRefUrl, setNewRefUrl] = useState('');

  const allVerified = areAllChecklistItemsChecked(iteration.checklist);
  const { checked, total } = getChecklistProgress(iteration.checklist);
  const isCompleted = iteration.status === 'completed';
  const evidenceTrimmed = iteration.evidenceUrl.trim();
  const hasValidEvidenceUrl = isValidHttpUrl(evidenceTrimmed);
  const todayKey = getTodayKey();
  const isPlannedToday = iteration.plannedForTodayDate === todayKey;
  const xpValue = getXpForDifficulty(iteration.difficulty, xpConfig);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const patch = (fields: Partial<Iteration>) => {
    onUpdate({
      ...iteration,
      ...fields,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleToggleChecklistItem = (itemId: string) => {
    if (isCompleted) return;
    const nextChecklist = iteration.checklist.map((item) =>
      item.id === itemId ? { ...item, checked: !item.checked } : item
    );
    const anyChecked = nextChecklist.some((item) => item.checked);
    const nextStatus: IterationStatus =
      iteration.status === 'not_started' && anyChecked
        ? 'in_progress'
        : iteration.status;

    patch({ checklist: nextChecklist, status: nextStatus });
  };

  const handleAddChecklistItem = () => {
    if (isCompleted || !newCheckLabel.trim()) return;
    patch({
      checklist: [
        ...iteration.checklist,
        {
          id: createId('chk'),
          label: newCheckLabel.trim(),
          checked: false,
        },
      ],
    });
    setNewCheckLabel('');
  };

  const handleDeleteChecklistItem = (itemId: string) => {
    if (isCompleted) return;
    patch({
      checklist: iteration.checklist.filter((c) => c.id !== itemId),
    });
  };

  const handleStatusChange = (nextStatus: IterationStatus) => {
    if (nextStatus === 'completed' && !allVerified) return;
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

  const handleAddReferenceLink = () => {
    if (isCompleted || !newRefUrl.trim()) return;
    patch({
      referenceLinks: [
        ...iteration.referenceLinks,
        {
          id: createId('ref'),
          label: newRefLabel.trim() || 'Reference Link',
          url: newRefUrl.trim(),
        },
      ],
    });
    setNewRefLabel('');
    setNewRefUrl('');
  };

  const handleDeleteReferenceLink = (id: string) => {
    if (isCompleted) return;
    patch({
      referenceLinks: iteration.referenceLinks.filter((l) => l.id !== id),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="iteration-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl bg-zinc-900 border border-zinc-800 rounded-t-xl sm:rounded-xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-zinc-800">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono uppercase tracking-wider text-zinc-400">
              <span>
                {contextLabel} · Step {formatIterationNumber(iteration.number)}
              </span>
              <span className="text-emerald-400">· {xpValue} XP</span>
              {rewardClaim && (
                <span className="text-[11px] px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                  +{rewardClaim.amount} XP Credited
                </span>
              )}
            </div>
            <input
              id="iteration-modal-title"
              type="text"
              value={iteration.title}
              disabled={isCompleted}
              onChange={(e) => patch({ title: e.target.value })}
              className="mt-1 w-full bg-transparent text-lg font-semibold text-zinc-100 focus:outline-none focus:border-b focus:border-emerald-500 disabled:opacity-90"
            />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
            aria-label="Close iteration details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="p-5 space-y-6 overflow-y-auto">
          {isCompleted && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-emerald-500/40 bg-emerald-500/10 rounded-lg px-4 py-3">
              <div className="text-sm text-emerald-200">
                <span className="font-medium">Verified and Completed</span>
                {iteration.completedAt && (
                  <span className="text-emerald-400 text-xs block sm:inline sm:ml-2">
                    ({new Date(iteration.completedAt).toLocaleDateString()})
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleReopen}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-100 bg-zinc-900 border border-zinc-700 rounded-md hover:bg-zinc-800 transition-colors shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reopen Iteration
              </button>
            </div>
          )}

          {/* Description */}
          <div>
            <label
              htmlFor="iter-desc-input"
              className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-1.5"
            >
              Description
            </label>
            <textarea
              id="iter-desc-input"
              rows={2}
              value={iteration.description}
              disabled={isCompleted}
              onChange={(e) => patch({ description: e.target.value })}
              placeholder="Explain what needs to be accomplished..."
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500 disabled:opacity-75"
            />
          </div>

          {/* Difficulty & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">
                Effort / XP Tier
              </h3>
              <div className="grid grid-cols-3 gap-1.5">
                {DIFFICULTY_OPTIONS.map((opt) => {
                  const active = iteration.difficulty === opt.value;
                  const pts = getXpForDifficulty(opt.value, xpConfig);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={isCompleted}
                      onClick={() => patch({ difficulty: opt.value })}
                      className={`px-2 py-2 rounded-md text-xs font-medium border transition-colors ${
                        active
                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                          : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700'
                      } disabled:opacity-60`}
                    >
                      <div>{opt.label}</div>
                      <div className="text-[10px] font-mono opacity-80">
                        {pts} XP
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-400 mb-2">
                Status
              </h3>
              <div className="grid grid-cols-2 gap-1.5">
                {STATUS_OPTIONS.map((option) => {
                  const isSelected = iteration.status === option.value;
                  const isDisabled =
                    option.value === 'completed' && !allVerified;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      disabled={isDisabled}
                      onClick={() => handleStatusChange(option.value)}
                      className={`px-2.5 py-2 rounded-md text-xs font-medium border transition-colors ${
                        isSelected
                          ? option.value === 'completed'
                            ? 'border-emerald-500 bg-emerald-500 text-zinc-950 font-semibold'
                            : 'border-zinc-200 bg-zinc-100 text-zinc-950 font-semibold'
                          : isDisabled
                            ? 'border-zinc-800 bg-zinc-950 text-zinc-600 cursor-not-allowed'
                            : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {!allVerified && (
            <p className="flex items-center gap-1.5 text-xs text-zinc-400 -mt-2">
              <Lock className="w-3.5 h-3.5 shrink-0 text-zinc-500" />
              Complete all verification checklist items below before marking as Completed.
            </p>
          )}

          {/* Scheduling */}
          <div className="border border-zinc-800 rounded-lg bg-zinc-950/60 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                Mission Schedule
              </h3>
              <button
                type="button"
                onClick={() =>
                  patch({
                    plannedForTodayDate: isPlannedToday ? '' : todayKey,
                  })
                }
                className={`px-2.5 py-1 rounded text-xs font-medium border transition-colors ${
                  isPlannedToday
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                    : 'border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-zinc-600'
                }`}
              >
                {isPlannedToday ? 'Scheduled for Today' : 'Add to Today'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={iteration.plannedStartDate}
                  onChange={(e) => patch({ plannedStartDate: e.target.value })}
                  className="w-full rounded border border-zinc-800 bg-zinc-900 px-2 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">
                  Deadline
                </label>
                <input
                  type="date"
                  value={iteration.deadline}
                  onChange={(e) => patch({ deadline: e.target.value })}
                  className="w-full rounded border border-zinc-800 bg-zinc-900 px-2 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">
                  Start Time
                </label>
                <input
                  type="time"
                  value={iteration.startTime}
                  onChange={(e) => patch({ startTime: e.target.value })}
                  className="w-full rounded border border-zinc-800 bg-zinc-900 px-2 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">
                  End Time
                </label>
                <input
                  type="time"
                  value={iteration.endTime}
                  onChange={(e) => patch({ endTime: e.target.value })}
                  className="w-full rounded border border-zinc-800 bg-zinc-900 px-2 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-[11px] text-zinc-500 mb-1">
                  Est. Min
                </label>
                <input
                  type="number"
                  min={0}
                  value={iteration.estimatedMinutes ?? ''}
                  onChange={(e) =>
                    patch({
                      estimatedMinutes: e.target.value
                        ? Number(e.target.value)
                        : null,
                    })
                  }
                  placeholder="45"
                  className="w-full rounded border border-zinc-800 bg-zinc-900 px-2 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Verification Checklist */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-400">
                Verification Checklist
              </h3>
              <span className="text-xs font-mono text-zinc-400">
                {checked} / {total} verified
              </span>
            </div>

            <div className="space-y-2">
              {iteration.checklist.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-start justify-between gap-2 p-2.5 rounded-lg border transition-colors ${
                    isCompleted
                      ? 'border-emerald-500/30 bg-emerald-500/5'
                      : item.checked
                        ? 'border-zinc-700 bg-zinc-950'
                        : 'border-zinc-800 bg-zinc-950/60 hover:border-zinc-700'
                  }`}
                >
                  <label
                    className={`flex items-start gap-3 flex-1 min-w-0 ${
                      isCompleted ? 'cursor-default' : 'cursor-pointer'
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
                          ? 'bg-emerald-500 border-emerald-500 text-zinc-950'
                          : 'bg-zinc-900 border-zinc-700'
                      }`}
                      aria-hidden="true"
                    >
                      {item.checked && (
                        <Check className="w-3 h-3" strokeWidth={3} />
                      )}
                    </span>
                    <span
                      className={`text-sm leading-snug ${
                        item.checked ? 'text-zinc-100' : 'text-zinc-300'
                      }`}
                    >
                      {item.label}
                    </span>
                  </label>
                  {!isCompleted && (
                    <button
                      type="button"
                      onClick={() => handleDeleteChecklistItem(item.id)}
                      className="p-1 text-zinc-600 hover:text-red-400 shrink-0"
                      aria-label={`Remove verification item ${item.label}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}

              {!isCompleted && (
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newCheckLabel}
                    onChange={(e) => setNewCheckLabel(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddChecklistItem();
                      }
                    }}
                    placeholder="Add custom verification condition..."
                    className="flex-1 rounded-md border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddChecklistItem}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-zinc-700 bg-zinc-900 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Notes */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="iteration-notes"
                className="text-xs font-mono uppercase tracking-wider text-zinc-400"
              >
                Notes &amp; Progress Updates
              </label>
              <span className="text-[11px] text-zinc-500">
                {isCompleted ? 'Reopen to edit' : 'Saved automatically'}
              </span>
            </div>
            <textarea
              id="iteration-notes"
              rows={3}
              value={iteration.notes}
              disabled={isCompleted}
              onChange={(e) => patch({ notes: e.target.value })}
              placeholder="Record progress updates, blockers, or key decisions..."
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500 disabled:opacity-70"
            />
          </div>

          {/* Primary Evidence & Reference Links */}
          <div className="space-y-3">
            <div>
              <label
                htmlFor="iteration-evidence"
                className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-1.5"
              >
                Primary Evidence Link
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="iteration-evidence"
                  type="url"
                  value={iteration.evidenceUrl}
                  disabled={isCompleted}
                  onChange={(e) => patch({ evidenceUrl: e.target.value })}
                  placeholder="https://drive.google.com/... or https://github.com/..."
                  className="flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500 disabled:opacity-70"
                />
                {hasValidEvidenceUrl && (
                  <a
                    href={evidenceTrimmed}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-zinc-700 bg-zinc-900 text-xs font-medium text-emerald-400 hover:bg-zinc-800 transition-colors shrink-0"
                  >
                    Open Link
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                Additional Reference Links
              </div>
              {iteration.referenceLinks.length > 0 && (
                <div className="space-y-1.5 mb-2">
                  {iteration.referenceLinks.map((link) => (
                    <div
                      key={link.id}
                      className="flex items-center justify-between gap-2 px-3 py-1.5 rounded border border-zinc-800 bg-zinc-950 text-xs"
                    >
                      <div className="min-w-0 flex items-center gap-2">
                        <span className="text-zinc-300 font-medium truncate">
                          {link.label}
                        </span>
                        {isValidHttpUrl(link.url) ? (
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-400 hover:underline truncate inline-flex items-center gap-1"
                          >
                            {link.url}
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        ) : (
                          <span className="text-zinc-500 truncate">{link.url}</span>
                        )}
                      </div>
                      {!isCompleted && (
                        <button
                          type="button"
                          onClick={() => handleDeleteReferenceLink(link.id)}
                          className="p-1 text-zinc-500 hover:text-red-400 shrink-0"
                          aria-label={`Remove link ${link.label}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {!isCompleted && (
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                  <input
                    type="text"
                    value={newRefLabel}
                    onChange={(e) => setNewRefLabel(e.target.value)}
                    placeholder="Label (e.g., Research Doc)"
                    className="sm:col-span-2 rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
                  />
                  <input
                    type="url"
                    value={newRefUrl}
                    onChange={(e) => setNewRefUrl(e.target.value)}
                    placeholder="https://..."
                    className="sm:col-span-2 rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddReferenceLink}
                    className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-md border border-zinc-700 bg-zinc-900 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Link
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-zinc-800 bg-zinc-950/80 flex items-center justify-between">
          <span className="text-xs text-zinc-500">
            Updated {new Date(iteration.updatedAt).toLocaleString()}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-md bg-emerald-500 text-zinc-950 text-sm font-semibold hover:bg-emerald-400 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
