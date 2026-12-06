export type SystemKey = 'mindtalk' | 'fitness' | 'ai_basics';

export type IterationStatus = 'not_started' | 'in_progress' | 'completed';

export interface VerificationItem {
  id: string;
  label: string;
  checked: boolean;
}

export interface IterationTemplate {
  number: number;
  title: string;
  description: string;
  checklistLabels: string[];
}

export interface Iteration {
  id: string;
  number: number;
  title: string;
  description: string;
  status: IterationStatus;
  notes: string;
  evidenceUrl: string;
  checklist: VerificationItem[];
  completedAt: string | null;
  updatedAt: string;
}

export interface MindTalkProject {
  id: string;
  videoId: string;
  title: string;
  description: string;
  iterations: Iteration[];
  createdAt: string;
  updatedAt: string;
}

export interface AiTopic {
  id: string;
  title: string;
  description: string;
  iterations: Iteration[];
  createdAt: string;
  updatedAt: string;
}

export interface FitnessSystem {
  iterations: Iteration[];
  updatedAt: string;
}

export interface TrackerData {
  version: number;
  updatedAt: string;
  mindtalk: MindTalkProject[];
  fitness: FitnessSystem;
  aiBasics: AiTopic[];
}

export interface ProgressSummary {
  completed: number;
  inProgress: number;
  notStarted: number;
  total: number;
  percentage: number;
  currentIteration: Iteration | null;
}
