export type SystemKey = 'mindtalk' | 'fitness' | 'ai_basics';

export type NavSection =
  | 'mission_control'
  | 'mindtalk'
  | 'fitness'
  | 'ai_basics'
  | 'schedule'
  | 'profile';

export type IterationStatus =
  | 'not_started'
  | 'in_progress'
  | 'completed'
  | 'on_hold';

export type IterationDifficulty = 'small' | 'medium' | 'major';

export interface VerificationItem {
  id: string;
  label: string;
  checked: boolean;
}

export interface ReferenceLink {
  id: string;
  label: string;
  url: string;
}

export interface TemplateStep {
  id: string;
  title: string;
  description: string;
  difficulty: IterationDifficulty;
  checklistLabels: string[];
}

export interface WorkflowTemplate {
  id: string;
  system: SystemKey;
  name: string;
  description: string;
  isDefault: boolean;
  steps: TemplateStep[];
  createdAt: string;
  updatedAt: string;
}

export interface IterationTemplate {
  number: number;
  title: string;
  description: string;
  difficulty: IterationDifficulty;
  checklistLabels: string[];
}

export interface Iteration {
  id: string;
  number: number;
  title: string;
  description: string;
  difficulty: IterationDifficulty;
  status: IterationStatus;
  notes: string;
  evidenceUrl: string;
  referenceLinks: ReferenceLink[];
  checklist: VerificationItem[];
  plannedStartDate: string;
  deadline: string;
  startTime: string;
  endTime: string;
  estimatedMinutes: number | null;
  plannedForTodayDate: string;
  completedAt: string | null;
  updatedAt: string;
}

export interface MindTalkProject {
  id: string;
  videoId: string;
  title: string;
  description: string;
  category: string;
  templateId: string;
  targetDate: string;
  status: IterationStatus;
  iterations: Iteration[];
  createdAt: string;
  updatedAt: string;
}

export interface AiTopic {
  id: string;
  title: string;
  description: string;
  category: string;
  templateId: string;
  targetDate: string;
  status: IterationStatus;
  iterations: Iteration[];
  createdAt: string;
  updatedAt: string;
}

export interface RecurringFitnessMission {
  id: string;
  title: string;
  description: string;
  frequency: 'daily' | 'weekly';
  difficulty: IterationDifficulty;
  active: boolean;
  completionPeriods: string[];
  createdAt: string;
  updatedAt: string;
}

export interface WorkoutLogEntry {
  id: string;
  date: string;
  exercise: string;
  sets: number | null;
  reps: number | null;
  weight: string;
  durationMinutes: number | null;
  notes: string;
  createdAt: string;
}

export interface FitnessSystem {
  iterations: Iteration[];
  recurringMissions: RecurringFitnessMission[];
  workoutLogs: WorkoutLogEntry[];
  updatedAt: string;
}

export interface XpConfig {
  smallIteration: number;
  mediumIteration: number;
  majorIteration: number;
  videoCompletionBonus: number;
  dailyClearBonus: number;
  weeklyClearBonus: number;
  milestoneBonus: number;
}

export type XpCategory =
  | 'iteration'
  | 'video_bonus'
  | 'daily_bonus'
  | 'weekly_bonus'
  | 'milestone'
  | 'recurring'
  | 'manual_adjustment';

export interface XpTransaction {
  id: string;
  rewardKey: string;
  amount: number;
  reason: string;
  category: XpCategory;
  sourceId?: string;
  note?: string;
  createdAt: string;
}

export interface RewardClaimRecord {
  rewardKey: string;
  amount: number;
  claimedAt: string;
}

export type AchievementCategory =
  | 'mindtalk'
  | 'consistency'
  | 'fitness'
  | 'ai_basics'
  | 'overall';

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
}

export interface UnlockedAchievement {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  unlockedAt: string;
}

export type HistoryEventType =
  | 'achievement'
  | 'level_up'
  | 'rank_promotion'
  | 'milestone';

export interface HistoryEvent {
  id: string;
  type: HistoryEventType;
  title: string;
  detail: string;
  timestamp: string;
}

export interface DailyActivityRecord {
  date: string;
  hadPlanned: boolean;
  completedPlanned: boolean;
}

export interface TrackerData {
  version: number;
  updatedAt: string;
  mindtalk: MindTalkProject[];
  fitness: FitnessSystem;
  aiBasics: AiTopic[];
  templates: WorkflowTemplate[];
  xpConfig: XpConfig;
  xpTransactions: XpTransaction[];
  rewardLedger: Record<string, RewardClaimRecord>;
  unlockedAchievements: UnlockedAchievement[];
  achievementHistory: HistoryEvent[];
  dailyActivity: Record<string, DailyActivityRecord>;
  bestStreak: number;
}

export interface ProgressSummary {
  total: number;
  completed: number;
  inProgress: number;
  pending: number;
  onHold: number;
  overdue: number;
  percentage: number;
  xpEarned: number;
  currentIteration: Iteration | null;
}

export interface LevelProgressInfo {
  level: number;
  rank: string;
  totalXp: number;
  xpIntoCurrentLevel: number;
  xpNeededForNextLevel: number;
  nextLevelPercentage: number;
}

export interface ScheduledMissionRef {
  system: SystemKey;
  containerId: string;
  containerLabel: string;
  iteration: Iteration;
}

export interface NotificationBanner {
  id: string;
  kind: 'xp' | 'achievement' | 'level_up' | 'info' | 'error';
  title: string;
  detail: string;
}
