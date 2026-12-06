import {
  AI_BASICS_TEMPLATES,
  FITNESS_TEMPLATES,
  MINDTALK_TEMPLATES,
  createId,
  createIterationsFromTemplates,
} from '../data/templates';
import type {
  AiTopic,
  Iteration,
  IterationStatus,
  MindTalkProject,
  TrackerData,
  VerificationItem,
} from '../types/tracker';

export const STORAGE_KEY = 'rise2028_tracker_v1';
export const DATA_SCHEMA_VERSION = 1;

export function createMindTalkProject(params: {
  videoId: string;
  title: string;
  description?: string;
}): MindTalkProject {
  const id = createId('mm');
  const now = new Date().toISOString();
  return {
    id,
    videoId: params.videoId.trim(),
    title: params.title.trim(),
    description: (params.description ?? '').trim(),
    iterations: createIterationsFromTemplates(MINDTALK_TEMPLATES, id),
    createdAt: now,
    updatedAt: now,
  };
}

export function createAiTopic(params: {
  title: string;
  description?: string;
}): AiTopic {
  const id = createId('ai');
  const now = new Date().toISOString();
  return {
    id,
    title: params.title.trim(),
    description: (params.description ?? '').trim(),
    iterations: createIterationsFromTemplates(AI_BASICS_TEMPLATES, id),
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
        description: 'Initial video production project.',
      }),
    ],
    fitness: {
      iterations: createIterationsFromTemplates(FITNESS_TEMPLATES, 'fit'),
      updatedAt: now,
    },
    aiBasics: [
      createAiTopic({
        title: 'AI Foundations',
        description: 'Core concepts, terminology, and mental models for AI.',
      }),
    ],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidStatus(value: unknown): value is IterationStatus {
  return value === 'not_started' || value === 'in_progress' || value === 'completed';
}

function normalizeChecklist(
  rawChecklist: unknown,
  fallbackLabels: string[],
  idPrefix: string
): VerificationItem[] {
  if (!Array.isArray(rawChecklist) || rawChecklist.length === 0) {
    return fallbackLabels.map((label, idx) => ({
      id: `${idPrefix}_chk_${idx + 1}`,
      label,
      checked: false,
    }));
  }

  return rawChecklist.map((item, idx) => {
    if (isRecord(item)) {
      return {
        id:
          typeof item.id === 'string' && item.id.trim()
            ? item.id
            : `${idPrefix}_chk_${idx + 1}`,
        label:
          typeof item.label === 'string' && item.label.trim()
            ? item.label
            : fallbackLabels[idx] ?? `Verification ${idx + 1}`,
        checked: Boolean(item.checked),
      };
    }
    return {
      id: `${idPrefix}_chk_${idx + 1}`,
      label: fallbackLabels[idx] ?? `Verification ${idx + 1}`,
      checked: false,
    };
  });
}

function normalizeIterations(
  rawIterations: unknown,
  templates: typeof MINDTALK_TEMPLATES,
  idPrefix: string
): Iteration[] {
  const now = new Date().toISOString();
  const byNumber = new Map<number, Record<string, unknown>>();

  if (Array.isArray(rawIterations)) {
    for (const item of rawIterations) {
      if (isRecord(item) && typeof item.number === 'number') {
        byNumber.set(item.number, item);
      }
    }
  }

  return templates.map((tpl) => {
    const raw = byNumber.get(tpl.number);
    const iterId =
      raw && typeof raw.id === 'string' && raw.id.trim()
        ? raw.id
        : `${idPrefix}_iter_${String(tpl.number).padStart(2, '0')}`;

    const checklist = normalizeChecklist(
      raw?.checklist,
      tpl.checklistLabels,
      iterId
    );
    const allChecked = checklist.length > 0 && checklist.every((c) => c.checked);

    let status: IterationStatus =
      raw && isValidStatus(raw.status) ? raw.status : 'not_started';
    // Enforce verification invariant even on imported/stored data
    if (status === 'completed' && !allChecked) {
      status = 'in_progress';
    }

    return {
      id: iterId,
      number: tpl.number,
      title: tpl.title,
      description:
        raw && typeof raw.description === 'string' && raw.description.trim()
          ? raw.description
          : tpl.description,
      status,
      notes: raw && typeof raw.notes === 'string' ? raw.notes : '',
      evidenceUrl:
        raw && typeof raw.evidenceUrl === 'string' ? raw.evidenceUrl : '',
      checklist,
      completedAt:
        status === 'completed' && raw && typeof raw.completedAt === 'string'
          ? raw.completedAt
          : null,
      updatedAt:
        raw && typeof raw.updatedAt === 'string' ? raw.updatedAt : now,
    };
  });
}

export function validateAndNormalizeTrackerData(
  raw: unknown
): { ok: true; data: TrackerData } | { ok: false; error: string } {
  if (!isRecord(raw)) {
    return { ok: false, error: 'Invalid JSON root: expected an object.' };
  }

  if (!Array.isArray(raw.mindtalk)) {
    return { ok: false, error: 'Invalid backup: missing "mindtalk" project list.' };
  }

  if (!isRecord(raw.fitness) || !Array.isArray(raw.fitness.iterations)) {
    return { ok: false, error: 'Invalid backup: missing "fitness" iterations.' };
  }

  if (!Array.isArray(raw.aiBasics)) {
    return { ok: false, error: 'Invalid backup: missing "aiBasics" topic list.' };
  }

  const now = new Date().toISOString();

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

    mindtalk.push({
      id,
      videoId,
      title,
      description,
      iterations: normalizeIterations(item.iterations, MINDTALK_TEMPLATES, id),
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

    aiBasics.push({
      id,
      title,
      description,
      iterations: normalizeIterations(item.iterations, AI_BASICS_TEMPLATES, id),
      createdAt: typeof item.createdAt === 'string' ? item.createdAt : now,
      updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : now,
    });
  }

  const normalized: TrackerData = {
    version: DATA_SCHEMA_VERSION,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : now,
    mindtalk,
    fitness: {
      iterations: normalizeIterations(
        raw.fitness.iterations,
        FITNESS_TEMPLATES,
        'fit'
      ),
      updatedAt:
        typeof raw.fitness.updatedAt === 'string' ? raw.fitness.updatedAt : now,
    },
    aiBasics,
  };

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
      return result.data;
    }
    const fallback = createInitialTrackerData();
    return fallback;
  } catch {
    return createInitialTrackerData();
  }
}

export function saveTrackerData(data: TrackerData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors cleanly in UI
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
  link.download = `rise-2028-backup-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
