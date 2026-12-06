import type { Iteration, ProgressSummary, VerificationItem } from '../types/tracker';

export function areAllChecklistItemsChecked(checklist: VerificationItem[]): boolean {
  return checklist.length > 0 && checklist.every((item) => item.checked);
}

export function getChecklistProgress(checklist: VerificationItem[]): {
  checked: number;
  total: number;
} {
  const checked = checklist.filter((item) => item.checked).length;
  return { checked, total: checklist.length };
}

export function computeProgressSummary(iterations: Iteration[]): ProgressSummary {
  const total = iterations.length;
  let completed = 0;
  let inProgress = 0;
  let notStarted = 0;

  for (const iter of iterations) {
    if (iter.status === 'completed') {
      completed += 1;
    } else if (iter.status === 'in_progress') {
      inProgress += 1;
    } else {
      notStarted += 1;
    }
  }

  const percentage = total > 0 ? Math.floor((completed / total) * 100) : 0;

  // Prefer the first in-progress iteration; otherwise the first not-started iteration.
  const currentIteration =
    iterations.find((iter) => iter.status === 'in_progress') ??
    iterations.find((iter) => iter.status === 'not_started') ??
    null;

  return {
    completed,
    inProgress,
    notStarted,
    total,
    percentage,
    currentIteration,
  };
}

export function formatIterationNumber(num: number): string {
  return String(num).padStart(2, '0');
}

export function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
