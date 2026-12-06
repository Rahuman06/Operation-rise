import {
  AI_BASICS_TEMPLATES,
  FITNESS_TEMPLATES,
  MINDTALK_TEMPLATES,
  createDefaultTemplates,
  createId,
  createIterationsFromSteps,
  createIterationsFromTemplates,
} from '../data/templates';
import type {
  AiTopic,
  DailyActivityRecord,
  HistoryEvent,
  Iteration,
  IterationDifficulty,
  IterationStatus,
  MindTalkProject,
  RecurringFitnessMission,
  ReferenceLink,
  RewardClaimRecord,
  SystemKey,
  TemplateStep,
  TrackerData,
  UnlockedAchievement,
  VerificationItem,
  WorkflowTemplate,
  WorkoutLogEntry,
  XpConfig,
  XpTransaction,
} from '../types/tracker';
import { deriveContainerStatus } from './progress';
import { DEFAULT_XP_CONFIG, reconcileProgressAndRewards } from './progression';

export const STORAGE_KEY = 'rise2028_tracker_v1';
export const DATA_SCHEMA_VERSION = 2;

export function getNextMindTalkVideoId(projects: MindTalkProject[]): string {
  let maxNum = 0;
  for (const project of projects) {
    const match = /^MM(\d+)$/i.exec(project.videoId.trim());
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (!Number.isNaN(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }
  const next = maxNum + 1;
  return `MM${String(next).padStart(3, '0')}`;
}

export function createMindTalkProject(params: {
  videoId: string;
  title: string;
  description?: string;
  category?: string;
  targetDate?: string;
  template?: WorkflowTemplate;
}): MindTalkProject {
  const id = createId('mm');
  const now = new Date().toISOString();
  const iterations = params.template
    ? createIterationsFromSteps(params.template.steps, id)
    : createIterationsFromTemplates(MINDTALK_TEMPLATES, id);

  return {
    id,
    videoId: params.videoId.trim(),
    title: params.title.trim(),
    description: (params.description ?? '').trim(),
    category: (params.category ?? 'General').trim() || 'General',
    templateId: params.template?.id ?? 'tpl_mindtalk_default_15',
    targetDate: (params.targetDate ?? '').trim(),
    status: 'not_started',
    iterations,
    createdAt: now,
    updatedAt: now,
  };
}

export function createAiTopic(params: {
  title: string;
  description?: string;
  category?: string;
  targetDate?: string;
  template?: WorkflowTemplate;
}): AiTopic {
  const id = createId('ai');
  const now = new Date().toISOString();
  const iterations = params.template
    ? createIterationsFromSteps(params.template.steps, id)
    : createIterationsFromTemplates(AI_BASICS_TEMPLATES, id);

  return {
    id,
    title: params.title.trim(),
    description: (params.description ?? '').trim(),
    category: (params.category ?? 'Core AI').trim() || 'Core AI',
    templateId: params.template?.id ?? 'tpl_ai_default_15',
    targetDate: (params.targetDate ?? '').trim(),
    status: 'not_started',
    iterations,
    createdAt: now,
    updatedAt: now,
  };
}

export function createInitialTrackerData(): TrackerData {
  const now = new Date().toISOString();
  return {
    version: DATA_SCHEMA_VERSION,
    updatedAt: now,
    mindtalk: [
      createMindTalkProject({
        videoId: 'MM001',
        title: 'Episode 01',
        description: 'Initial video production mission.',
        category: 'Core Series',
      }),
    ],
    fitness: {
      iterations: createIterationsFromTemplates(FITNESS_TEMPLATES, 'fit'),
      recurringMissions: [
        {
          id: 'rec_fit_daily_training',
          title: 'Daily Movement & Mobility Check',
          description: 'Complete planned training or active recovery movement safely.',
          frequency: 'daily',
          difficulty: 'small',
          active: true,
          completionPeriods: [],
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 'rec_fit_weekly_review',
          title: 'Weekly Training & Recovery Review',
          description: 'Review weekly workout adherence, sleep, and nutrition consistency.',
          frequency: 'weekly',
          difficulty: 'medium',
          active: true,
          completionPeriods: [],
          createdAt: now,
          updatedAt: now,
        },
      ],
      workoutLogs: [],
      updatedAt: now,
    },
    aiBasics: [
      createAiTopic({
        title: 'AI Foundations',
        description: 'Core concepts, terminology, and mental models for AI.',
        category: 'Foundations',
      }),
    ],
    templates: createDefaultTemplates(),
    xpConfig: { ...DEFAULT_XP_CONFIG },
    xpTransactions: [],
    rewardLedger: {},
    unlockedAchievements: [],
    achievementHistory: [],
    dailyActivity: {},
    bestStreak: 0,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidStatus(value: unknown): value is IterationStatus {
  return (
    value === 'not_started' ||
    value === 'in_progress' ||
    value === 'completed' ||
    value === 'on_hold'
  );
}

function isValidDifficulty(value: unknown): value is IterationDifficulty {
  return value === 'small' || value === 'medium' || value === 'major';
}

function isValidSystem(value: unknown): value is SystemKey {
  return value === 'mindtalk' || value === 'fitness' || value === 'ai_basics';
}

function normalizeChecklist(
  rawChecklist: unknown,
  iterId: string
): VerificationItem[] {
  if (!Array.isArray(rawChecklist)) {
    return [];
  }
  return rawChecklist
    .filter((item) => isRecord(item))
    .map((item, idx) => ({
      id:
        typeof item.id === 'string' && item.id.trim()
          ? item.id
          : `${iterId}_chk_${idx + 1}`,
      label:
        typeof item.label === 'string' && item.label.trim()
          ? item.label
          : `Verification ${idx + 1}`,
      checked: Boolean(item.checked),
    }));
}

function normalizeReferenceLinks(rawLinks: unknown): ReferenceLink[] {
  if (!Array.isArray(rawLinks)) return [];
  return rawLinks
    .filter((item) => isRecord(item) && typeof item.url === 'string')
    .map((item, idx) => ({
      id:
        typeof item.id === 'string' && item.id.trim()
          ? item.id
          : createId(`ref_${idx}`),
      label:
        typeof item.label === 'string' && item.label.trim()
          ? item.label.trim()
          : 'Reference',
      url: String(item.url).trim(),
    }));
}

function normalizeCustomIterations(
  rawIterations: unknown,
  fallbackTemplates: typeof MINDTALK_TEMPLATES,
  idPrefix: string
): Iteration[] {
  const now = new Date().toISOString();

  // If rawIterations is explicitly an array (including empty array for Blank workflow), preserve custom items
  if (Array.isArray(rawIterations)) {
    return rawIterations
      .filter((item) => isRecord(item))
      .map((raw, idx) => {
        const number = idx + 1;
        const iterId =
          typeof raw.id === 'string' && raw.id.trim()
            ? raw.id
            : `${idPrefix}_iter_${String(number).padStart(2, '0')}`;

        const matchingFallback = fallbackTemplates.find(
          (t) => t.number === raw.number
        );

        const checklist = Array.isArray(raw.checklist)
          ? normalizeChecklist(raw.checklist, iterId)
          : matchingFallback
            ? matchingFallback.checklistLabels.map((label, cIdx) => ({
                id: `${iterId}_chk_${cIdx + 1}`,
                label,
                checked: false,
              }))
            : [];

        const allChecked =
          checklist.length === 0 || checklist.every((c) => c.checked);

        let status: IterationStatus = isValidStatus(raw.status)
          ? raw.status
          : 'not_started';
        if (status === 'completed' && !allChecked) {
          status = 'in_progress';
        }

        const difficulty: IterationDifficulty = isValidDifficulty(raw.difficulty)
          ? raw.difficulty
          : matchingFallback?.difficulty ?? 'medium';

        return {
          id: iterId,
          number,
          title:
            typeof raw.title === 'string' && raw.title.trim()
              ? raw.title.trim()
              : matchingFallback?.title ?? `Iteration ${number}`,
          description:
            typeof raw.description === 'string'
              ? raw.description
              : matchingFallback?.description ?? '',
          difficulty,
          status,
          notes: typeof raw.notes === 'string' ? raw.notes : '',
          evidenceUrl:
            typeof raw.evidenceUrl === 'string' ? raw.evidenceUrl : '',
          referenceLinks: normalizeReferenceLinks(raw.referenceLinks),
          checklist,
          plannedStartDate:
            typeof raw.plannedStartDate === 'string'
              ? raw.plannedStartDate
              : '',
          deadline: typeof raw.deadline === 'string' ? raw.deadline : '',
          startTime: typeof raw.startTime === 'string' ? raw.startTime : '',
          endTime: typeof raw.endTime === 'string' ? raw.endTime : '',
          estimatedMinutes:
            typeof raw.estimatedMinutes === 'number' &&
            Number.isFinite(raw.estimatedMinutes)
              ? raw.estimatedMinutes
              : null,
          plannedForTodayDate:
            typeof raw.plannedForTodayDate === 'string'
              ? raw.plannedForTodayDate
              : '',
          completedAt:
            status === 'completed' && typeof raw.completedAt === 'string'
              ? raw.completedAt
              : null,
          updatedAt:
            typeof raw.updatedAt === 'string' ? raw.updatedAt : now,
        };
      });
  }

  return createIterationsFromTemplates(fallbackTemplates, idPrefix);
}

function normalizeTemplates(rawTemplates: unknown): WorkflowTemplate[] {
  const defaults = createDefaultTemplates();
  if (!Array.isArray(rawTemplates) || rawTemplates.length === 0) {
    return defaults;
  }

  const parsed: WorkflowTemplate[] = [];
  for (const raw of rawTemplates) {
    if (!isRecord(raw) || !isValidSystem(raw.system)) continue;
    const now = new Date().toISOString();
    const id =
      typeof raw.id === 'string' && raw.id.trim() ? raw.id : createId('tpl');
    const steps: TemplateStep[] = Array.isArray(raw.steps)
      ? raw.steps
          .filter((s) => isRecord(s))
          .map((s, idx) => ({
            id:
              typeof s.id === 'string' && s.id.trim()
                ? s.id
                : `${id}_step_${idx + 1}`,
            title:
              typeof s.title === 'string' && s.title.trim()
                ? s.title.trim()
                : `Step ${idx + 1}`,
            description:
              typeof s.description === 'string' ? s.description : '',
            difficulty: isValidDifficulty(s.difficulty)
              ? s.difficulty
              : 'medium',
            checklistLabels: Array.isArray(s.checklistLabels)
              ? s.checklistLabels
                  .filter((l): l is string => typeof l === 'string' && l.trim().length > 0)
              : [],
          }))
      : [];

    parsed.push({
      id,
      system: raw.system,
      name:
        typeof raw.name === 'string' && raw.name.trim()
          ? raw.name.trim()
          : 'Custom Template',
      description:
        typeof raw.description === 'string' ? raw.description : '',
      isDefault: Boolean(raw.isDefault),
      steps,
      createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : now,
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : now,
    });
  }

  return parsed.length > 0 ? parsed : defaults;
}

function normalizeXpConfig(raw: unknown): XpConfig {
  if (!isRecord(raw)) return { ...DEFAULT_XP_CONFIG };
  const num = (val: unknown, fallback: number) =>
    typeof val === 'number' && Number.isFinite(val) && val >= 0
      ? Math.round(val)
      : fallback;

  return {
    smallIteration: num(raw.smallIteration, DEFAULT_XP_CONFIG.smallIteration),
    mediumIteration: num(raw.mediumIteration, DEFAULT_XP_CONFIG.mediumIteration),
    majorIteration: num(raw.majorIteration, DEFAULT_XP_CONFIG.majorIteration),
    videoCompletionBonus: num(
      raw.videoCompletionBonus,
      DEFAULT_XP_CONFIG.videoCompletionBonus
    ),
    dailyClearBonus: num(raw.dailyClearBonus, DEFAULT_XP_CONFIG.dailyClearBonus),
    weeklyClearBonus: num(raw.weeklyClearBonus, DEFAULT_XP_CONFIG.weeklyClearBonus),
    milestoneBonus: num(raw.milestoneBonus, DEFAULT_XP_CONFIG.milestoneBonus),
  };
}

function normalizeRecurringMissions(raw: unknown): RecurringFitnessMission[] {
  if (!Array.isArray(raw)) return createInitialTrackerData().fitness.recurringMissions;
  const now = new Date().toISOString();
  return raw
    .filter((item) => isRecord(item))
    .map((item) => ({
      id:
        typeof item.id === 'string' && item.id.trim()
          ? item.id
          : createId('rec'),
      title:
        typeof item.title === 'string' && item.title.trim()
          ? item.title.trim()
          : 'Recurring Mission',
      description:
        typeof item.description === 'string' ? item.description : '',
      frequency: item.frequency === 'weekly' ? 'weekly' : 'daily',
      difficulty: isValidDifficulty(item.difficulty)
        ? item.difficulty
        : 'small',
      active: item.active !== false,
      completionPeriods: Array.isArray(item.completionPeriods)
        ? item.completionPeriods.filter((p): p is string => typeof p === 'string')
        : [],
      createdAt: typeof item.createdAt === 'string' ? item.createdAt : now,
      updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : now,
    }));
}

function normalizeWorkoutLogs(raw: unknown): WorkoutLogEntry[] {
  if (!Array.isArray(raw)) return [];
  const now = new Date().toISOString();
  return raw
    .filter((item) => isRecord(item))
    .map((item) => ({
      id:
        typeof item.id === 'string' && item.id.trim()
          ? item.id
          : createId('wlog'),
      date: typeof item.date === 'string' ? item.date : now.slice(0, 10),
      exercise:
        typeof item.exercise === 'string' && item.exercise.trim()
          ? item.exercise.trim()
          : 'Training Session',
      sets:
        typeof item.sets === 'number' && Number.isFinite(item.sets)
          ? item.sets
          : null,
      reps:
        typeof item.reps === 'number' && Number.isFinite(item.reps)
          ? item.reps
          : null,
      weight: typeof item.weight === 'string' ? item.weight : '',
      durationMinutes:
        typeof item.durationMinutes === 'number' &&
        Number.isFinite(item.durationMinutes)
          ? item.durationMinutes
          : null,
      notes: typeof item.notes === 'string' ? item.notes : '',
      createdAt: typeof item.createdAt === 'string' ? item.createdAt : now,
    }));
}

export function validateAndNormalizeTrackerData(
  raw: unknown
): { ok: true; data: TrackerData } | { ok: false; error: string } {
  if (!isRecord(raw)) {
    return { ok: false, error: 'Invalid JSON root: expected an object.' };
  }

  if (!Array.isArray(raw.mindtalk)) {
    return {
      ok: false,
      error: 'Invalid backup: missing "mindtalk" project list.',
    };
  }

  if (!isRecord(raw.fitness) || !Array.isArray(raw.fitness.iterations)) {
    return {
      ok: false,
      error: 'Invalid backup: missing "fitness" iterations.',
    };
  }

  if (!Array.isArray(raw.aiBasics)) {
    return {
      ok: false,
      error: 'Invalid backup: missing "aiBasics" topic list.',
    };
  }

  const now = new Date().toISOString();
  const isV1Migration = raw.version === 1 || raw.version === undefined;

  const mindtalk: MindTalkProject[] = [];
  for (const item of raw.mindtalk) {
    if (!isRecord(item)) {
      return { ok: false, error: 'Invalid MindTalk project entry in backup.' };
    }
    const id =
      typeof item.id === 'string' && item.id.trim() ? item.id : createId('mm');
    const videoId =
      typeof item.videoId === 'string' && item.videoId.trim()
        ? item.videoId.trim()
        : 'MM000';
    const title =
      typeof item.title === 'string' && item.title.trim()
        ? item.title.trim()
        : videoId;
    const description =
      typeof item.description === 'string' ? item.description : '';
    const iterations = normalizeCustomIterations(
      item.iterations,
      MINDTALK_TEMPLATES,
      id
    );

    mindtalk.push({
      id,
      videoId,
      title,
      description,
      category:
        typeof item.category === 'string' && item.category.trim()
          ? item.category.trim()
          : 'Core Series',
      templateId:
        typeof item.templateId === 'string'
          ? item.templateId
          : 'tpl_mindtalk_default_15',
      targetDate: typeof item.targetDate === 'string' ? item.targetDate : '',
      status: isValidStatus(item.status)
        ? item.status
        : deriveContainerStatus(iterations),
      iterations,
      createdAt: typeof item.createdAt === 'string' ? item.createdAt : now,
      updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : now,
    });
  }

  const aiBasics: AiTopic[] = [];
  for (const item of raw.aiBasics) {
    if (!isRecord(item)) {
      return { ok: false, error: 'Invalid AI Basics topic entry in backup.' };
    }
    const id =
      typeof item.id === 'string' && item.id.trim() ? item.id : createId('ai');
    const title =
      typeof item.title === 'string' && item.title.trim()
        ? item.title.trim()
        : 'Untitled Topic';
    const description =
      typeof item.description === 'string' ? item.description : '';
    const iterations = normalizeCustomIterations(
      item.iterations,
      AI_BASICS_TEMPLATES,
      id
    );

    aiBasics.push({
      id,
      title,
      description,
      category:
        typeof item.category === 'string' && item.category.trim()
          ? item.category.trim()
          : 'Core AI',
      templateId:
        typeof item.templateId === 'string'
          ? item.templateId
          : 'tpl_ai_default_15',
      targetDate: typeof item.targetDate === 'string' ? item.targetDate : '',
      status: isValidStatus(item.status)
        ? item.status
        : deriveContainerStatus(iterations),
      iterations,
      createdAt: typeof item.createdAt === 'string' ? item.createdAt : now,
      updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : now,
    });
  }

  const xpTransactions: XpTransaction[] = Array.isArray(raw.xpTransactions)
    ? raw.xpTransactions
        .filter((tx): tx is XpTransaction => isRecord(tx) && typeof tx.amount === 'number')
        .map((tx) => ({
          id: typeof tx.id === 'string' ? tx.id : createId('xp'),
          rewardKey:
            typeof tx.rewardKey === 'string' ? tx.rewardKey : createId('key'),
          amount: Math.round(tx.amount),
          reason: typeof tx.reason === 'string' ? tx.reason : 'XP Reward',
          category: tx.category ?? 'iteration',
          sourceId: typeof tx.sourceId === 'string' ? tx.sourceId : undefined,
          note: typeof tx.note === 'string' ? tx.note : undefined,
          createdAt: typeof tx.createdAt === 'string' ? tx.createdAt : now,
        }))
    : [];

  const rewardLedger: Record<string, RewardClaimRecord> = {};
  if (isRecord(raw.rewardLedger)) {
    for (const [k, v] of Object.entries(raw.rewardLedger)) {
      if (isRecord(v) && typeof v.amount === 'number') {
        rewardLedger[k] = {
          rewardKey: typeof v.rewardKey === 'string' ? v.rewardKey : k,
          amount: Math.round(v.amount),
          claimedAt: typeof v.claimedAt === 'string' ? v.claimedAt : now,
        };
      }
    }
  }

  const unlockedAchievements: UnlockedAchievement[] = Array.isArray(
    raw.unlockedAchievements
  )
    ? raw.unlockedAchievements.filter(
        (a): a is UnlockedAchievement =>
          isRecord(a) && typeof a.id === 'string' && typeof a.title === 'string'
      )
    : [];

  const achievementHistory: HistoryEvent[] = Array.isArray(
    raw.achievementHistory
  )
    ? raw.achievementHistory.filter(
        (e): e is HistoryEvent =>
          isRecord(e) && typeof e.id === 'string' && typeof e.title === 'string'
      )
    : [];

  const dailyActivity: Record<string, DailyActivityRecord> = {};
  if (isRecord(raw.dailyActivity)) {
    for (const [k, v] of Object.entries(raw.dailyActivity)) {
      if (isRecord(v)) {
        dailyActivity[k] = {
          date: typeof v.date === 'string' ? v.date : k,
          hadPlanned: Boolean(v.hadPlanned),
          completedPlanned: Boolean(v.completedPlanned),
        };
      }
    }
  }

  let normalized: TrackerData = {
    version: DATA_SCHEMA_VERSION,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : now,
    mindtalk,
    fitness: {
      iterations: normalizeCustomIterations(
        raw.fitness.iterations,
        FITNESS_TEMPLATES,
        'fit'
      ),
      recurringMissions: normalizeRecurringMissions(
        raw.fitness.recurringMissions
      ),
      workoutLogs: normalizeWorkoutLogs(raw.fitness.workoutLogs),
      updatedAt:
        typeof raw.fitness.updatedAt === 'string' ? raw.fitness.updatedAt : now,
    },
    aiBasics,
    templates: normalizeTemplates(raw.templates),
    xpConfig: normalizeXpConfig(raw.xpConfig),
    xpTransactions,
    rewardLedger,
    unlockedAchievements,
    achievementHistory,
    dailyActivity,
    bestStreak:
      typeof raw.bestStreak === 'number' && Number.isFinite(raw.bestStreak)
        ? Math.max(0, Math.floor(raw.bestStreak))
        : 0,
  };

  // If migrating from v1 where user already had completed iterations, credit them cleanly once
  if (isV1Migration) {
    const emptyBase = createInitialTrackerData();
    normalized = reconcileProgressAndRewards(emptyBase, normalized).data;
  }

  return { ok: true, data: normalized };
}

export function loadTrackerData(): TrackerData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialTrackerData();
      saveTrackerData(initial);
      return initial;
    }
    const parsed: unknown = JSON.parse(raw);
    const result = validateAndNormalizeTrackerData(parsed);
    if (result.ok) {
      saveTrackerData(result.data);
      return result.data;
    }
    return createInitialTrackerData();
  } catch {
    return createInitialTrackerData();
  }
}

export function saveTrackerData(data: TrackerData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function exportTrackerDataToJson(data: TrackerData): string {
  return JSON.stringify(data, null, 2);
}

export function downloadTrackerBackup(data: TrackerData): void {
  const json = exportTrackerDataToJson(data);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.download = `operation-rise-2028-backup-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
