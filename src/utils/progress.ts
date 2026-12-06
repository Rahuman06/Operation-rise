import type {
  Iteration,
  IterationDifficulty,
  IterationStatus,
  ProgressSummary,
  RewardClaimRecord,
  VerificationItem,
  XpConfig,
} from '../types/tracker';
import { getTodayKey, isDateOverdue } from './date';

export function areAllChecklistItemsChecked(checklist: VerificationItem[]): boolean {
  if (checklist.length === 0) return true;
  return checklist.every((item) => item.checked);
}

export function getChecklistProgress(checklist: VerificationItem[]): {
  checked: number;
  total: number;
} {
  const checked = checklist.filter((item) => item.checked).length;
  return { checked, total: checklist.length };
}

export function getXpForDifficulty(
  difficulty: IterationDifficulty,
  xpConfig: XpConfig
): number {
  switch (difficulty) {
    case 'small':
      return xpConfig.smallIteration;
    case 'medium':
      return xpConfig.mediumIteration;
    case 'major':
      return xpConfig.majorIteration;
  }
}

export function computeProgressSummary(
  iterations: Iteration[],
  xpConfig?: XpConfig,
  rewardLedger?: Record<string, RewardClaimRecord>,
  projectBonusKey?: string
): ProgressSummary {
  const total = iterations.length;
  const todayKey = getTodayKey();
  let completed = 0;
  let inProgress = 0;
  let pending = 0;
  let onHold = 0;
  let overdue = 0;
  let xpEarned = 0;

  for (const iter of iterations) {
    if (iter.status === 'completed') {
      completed += 1;
    } else if (iter.status === 'in_progress') {
      inProgress += 1;
    } else if (iter.status === 'on_hold') {
      onHold += 1;
    } else {
      pending += 1;
    }

    if (iter.status !== 'completed' && isDateOverdue(iter.deadline, todayKey)) {
      overdue += 1;
    }

    const ledgerEntry = rewardLedger?.[`iter:${iter.id}`];
    if (ledgerEntry) {
      xpEarned += ledgerEntry.amount;
    } else if (iter.status === 'completed' && xpConfig) {
      xpEarned += getXpForDifficulty(iter.difficulty, xpConfig);
    }
  }

  if (projectBonusKey && rewardLedger?.[projectBonusKey]) {
    xpEarned += rewardLedger[projectBonusKey].amount;
  }

  const percentage = total > 0 ? Math.floor((completed / total) * 100) : 0;

  const currentIteration =
    iterations.find((iter) => iter.status === 'in_progress') ??
    iterations.find((iter) => iter.status === 'not_started') ??
    iterations.find((iter) => iter.status === 'on_hold') ??
    null;

  return {
    total,
    completed,
    inProgress,
    pending,
    onHold,
    overdue,
    percentage,
    xpEarned,
    currentIteration,
  };
}

export function deriveContainerStatus(iterations: Iteration[]): IterationStatus {
  if (iterations.length === 0) return 'not_started';
  if (iterations.every((i) => i.status === 'completed')) return 'completed';
  if (
    iterations.some(
      (i) => i.status === 'completed' || i.status === 'in_progress'
    )
  ) {
    return 'in_progress';
  }
  if (iterations.every((i) => i.status === 'on_hold')) return 'on_hold';
  return 'not_started';
}

export function formatIterationNumber(num: number): string {
  return String(num).padStart(2, '0');
}

export function renumberIterations(iterations: Iteration[]): Iteration[] {
  return iterations.map((iter, idx) => ({
    ...iter,
    number: idx + 1,
  }));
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

export function getAllIterationsWithContext(data: {
  mindtalk: { id: string; videoId: string; title: string; iterations: Iteration[] }[];
  fitness: { iterations: Iteration[] };
  aiBasics: { id: string; title: string; iterations: Iteration[] }[];
}) {
  const list: {
    system: 'mindtalk' | 'fitness' | 'ai_basics';
    containerId: string;
    containerLabel: string;
    iteration: Iteration;
  }[] = [];

  for (const project of data.mindtalk) {
    for (const iteration of project.iterations) {
      list.push({
        system: 'mindtalk',
        containerId: project.id,
        containerLabel: `${project.videoId} · ${project.title}`,
        iteration,
      });
    }
  }

  for (const iteration of data.fitness.iterations) {
    list.push({
      system: 'fitness',
      containerId: 'fitness',
      containerLabel: 'Fitness System',
      iteration,
    });
  }

  for (const topic of data.aiBasics) {
    for (const iteration of topic.iterations) {
      list.push({
        system: 'ai_basics',
        containerId: topic.id,
        containerLabel: `AI Basics · ${topic.title}`,
        iteration,
      });
    }
  }

  return list;
}
