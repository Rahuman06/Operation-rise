import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Flame,
  Shield,
  Target,
} from 'lucide-react';
import { SYSTEM_META } from '../data/templates';
import type { NavSection, SystemKey, TrackerData } from '../types/tracker';
import { formatShortDate, getTodayKey, isDateOverdue } from '../utils/date';
import {
  computeProgressSummary,
  getAllIterationsWithContext,
} from '../utils/progress';
import {
  calculateTotalXp,
  computeDailyStreak,
  computeLevelProgress,
  isIterationScheduledForDate,
} from '../utils/progression';

interface MissionControlDashboardProps {
  data: TrackerData;
  onNavigate: (section: NavSection, projectId?: string | null) => void;
}

export function MissionControlDashboard({
  data,
  onNavigate,
}: MissionControlDashboardProps) {
  const todayKey = getTodayKey();
  const totalXp = calculateTotalXp(data.xpTransactions);
  const levelInfo = computeLevelProgress(totalXp);
  const { currentStreak } = computeDailyStreak(data.dailyActivity, todayKey);

  const allItems = getAllIterationsWithContext(data);
  const overallTotal = allItems.length;
  const overallCompleted = allItems.filter(
    (i) => i.iteration.status === 'completed'
  ).length;
  const overallActive = allItems.filter(
    (i) => i.iteration.status === 'in_progress'
  ).length;
  const overallPct =
    overallTotal > 0 ? Math.floor((overallCompleted / overallTotal) * 100) : 0;

  // Daily mission progress
  const todaysPlanned = allItems.filter((item) =>
    isIterationScheduledForDate(item.iteration, todayKey)
  );
  const todaysRecurring = data.fitness.recurringMissions.filter(
    (m) => m.active && m.frequency === 'daily'
  );
  const todaysTotal = todaysPlanned.length + todaysRecurring.length;
  const todaysDone =
    todaysPlanned.filter((i) => i.iteration.status === 'completed').length +
    todaysRecurring.filter((m) => m.completionPeriods.includes(todayKey)).length;
  const dailyPct =
    todaysTotal > 0 ? Math.floor((todaysDone / todaysTotal) * 100) : 0;

  // Upcoming deadlines (next 5 sorted by deadline)
  const upcomingDeadlines = allItems
    .filter((i) => i.iteration.status !== 'completed' && i.iteration.deadline)
    .sort((a, b) => a.iteration.deadline.localeCompare(b.iteration.deadline))
    .slice(0, 5);

  const recentAchievements = data.unlockedAchievements.slice(0, 4);

  // Per-system summary
  const mmIterations = data.mindtalk.flatMap((p) => p.iterations);
  const aiIterations = data.aiBasics.flatMap((t) => t.iterations);
  const systemStats: {
    key: SystemKey;
    nav: NavSection;
    summary: ReturnType<typeof computeProgressSummary>;
    extra: string;
  }[] = [
    {
      key: 'mindtalk',
      nav: 'mindtalk',
      summary: computeProgressSummary(mmIterations, data.xpConfig, data.rewardLedger),
      extra: `${data.mindtalk.length} video${data.mindtalk.length === 1 ? '' : 's'}`,
    },
    {
      key: 'fitness',
      nav: 'fitness',
      summary: computeProgressSummary(
        data.fitness.iterations,
        data.xpConfig,
        data.rewardLedger
      ),
      extra: `${data.fitness.workoutLogs.length} logged session${
        data.fitness.workoutLogs.length === 1 ? '' : 's'
      }`,
    },
    {
      key: 'ai_basics',
      nav: 'ai_basics',
      summary: computeProgressSummary(aiIterations, data.xpConfig, data.rewardLedger),
      extra: `${data.aiBasics.length} topic${data.aiBasics.length === 1 ? '' : 's'}`,
    },
  ];

  const completedVideos = data.mindtalk.filter(
    (p) => p.iterations.length > 0 && p.iterations.every((i) => i.status === 'completed')
  ).length;

  return (
    <section aria-labelledby="mc-heading" className="space-y-8">
      {/* Top Status Banner */}
      <div className="border border-zinc-800 rounded-xl bg-zinc-900/70 p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-400">
              <Shield className="w-3.5 h-3.5" />
              Operation Rise 2028 · Mission Control
            </div>
            <h2
              id="mc-heading"
              className="text-2xl sm:text-3xl font-semibold text-zinc-100 mt-1"
            >
              Level {levelInfo.level} — {levelInfo.rank}
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              {levelInfo.totalXp.toLocaleString()} Lifetime XP ·{' '}
              {levelInfo.xpNeededForNextLevel - levelInfo.xpIntoCurrentLevel} XP to Level{' '}
              {Math.min(100, levelInfo.level + 1)}
            </p>
          </div>

          <div className="w-full lg:w-80">
            <div className="flex items-center justify-between text-xs text-zinc-400 mb-1.5">
              <span>Level Progress</span>
              <span className="font-mono text-zinc-200">
                {levelInfo.xpIntoCurrentLevel} / {levelInfo.xpNeededForNextLevel} XP
              </span>
            </div>
            <div className="w-full h-2.5 bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${levelInfo.nextLevelPercentage}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-zinc-500">
              <span>{levelInfo.nextLevelPercentage}% to next level</span>
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="text-emerald-400 hover:underline font-medium"
              >
                View Profile &amp; Ranks →
              </button>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-zinc-800">
          <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-lg p-3">
            <div className="text-xs text-zinc-500">Overall Completion</div>
            <div className="text-xl font-semibold text-zinc-100 mt-0.5 font-mono">
              {overallPct}%
            </div>
            <div className="text-[11px] text-zinc-400 mt-0.5">
              {overallCompleted} / {overallTotal} steps
            </div>
          </div>
          <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-lg p-3">
            <div className="text-xs text-zinc-500">Active / Completed</div>
            <div className="text-xl font-semibold text-zinc-100 mt-0.5 font-mono">
              {overallActive} / {overallCompleted}
            </div>
            <div className="text-[11px] text-zinc-400 mt-0.5">
              {completedVideos} video{completedVideos === 1 ? '' : 's'} shipped
            </div>
          </div>
          <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-lg p-3">
            <div className="text-xs text-zinc-500">Daily Progress</div>
            <div className="text-xl font-semibold text-emerald-400 mt-0.5 font-mono">
              {dailyPct}%
            </div>
            <div className="text-[11px] text-zinc-400 mt-0.5">
              {todaysDone} / {todaysTotal} planned today
            </div>
          </div>
          <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-lg p-3">
            <div className="text-xs text-zinc-500 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-emerald-400" />
              Current Streak
            </div>
            <div className="text-xl font-semibold text-zinc-100 mt-0.5 font-mono">
              {currentStreak} day{currentStreak === 1 ? '' : 's'}
            </div>
            <div className="text-[11px] text-zinc-400 mt-0.5">
              Best: {data.bestStreak} day{data.bestStreak === 1 ? '' : 's'}
            </div>
          </div>
        </div>
      </div>

      {/* Three Primary Missions */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-400">
            Primary Missions
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {systemStats.map(({ key, nav, summary, extra }) => {
            const meta = SYSTEM_META[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => onNavigate(nav, null)}
                className="text-left border border-zinc-800 rounded-xl bg-zinc-900/60 hover:border-emerald-500/50 hover:bg-zinc-900 p-5 transition-colors flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-mono text-zinc-500">
                    <span className="text-emerald-400">MISSION {meta.code}</span>
                    <span>{extra}</span>
                  </div>
                  <h4 className="text-lg font-semibold text-zinc-100 mt-1 group-hover:text-emerald-400 transition-colors">
                    {meta.name}
                  </h4>
                  <p className="text-xs text-zinc-400 mt-1">{meta.focus}</p>
                </div>

                <div className="mt-5">
                  <div className="flex items-center justify-between text-xs text-zinc-400 mb-1.5">
                    <span>
                      {summary.completed} / {summary.total} steps
                    </span>
                    <span className="font-mono text-zinc-200">
                      {summary.percentage}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 transition-all duration-300"
                      style={{ width: `${summary.percentage}%` }}
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-zinc-400">
                    <span>Open Mission</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Grid: Deadlines + Daily Control + Recent Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Deadlines */}
        <div className="border border-zinc-800 rounded-xl bg-zinc-900/60 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-emerald-400" />
              Upcoming &amp; Overdue Deadlines
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('schedule')}
              className="text-xs text-emerald-400 hover:underline"
            >
              Open Schedule →
            </button>
          </div>

          {upcomingDeadlines.length === 0 ? (
            <p className="text-sm text-zinc-500 py-4">
              No scheduled deadlines yet. Open any iteration to assign a start date or deadline.
            </p>
          ) : (
            <div className="space-y-2">
              {upcomingDeadlines.map((item) => {
                const overdue = isDateOverdue(item.iteration.deadline, todayKey);
                return (
                  <button
                    key={item.iteration.id}
                    type="button"
                    onClick={() =>
                      onNavigate(
                        item.system,
                        item.system === 'fitness' ? null : item.containerId
                      )
                    }
                    className="w-full text-left flex items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-950/60 hover:border-zinc-700 px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-zinc-100 truncate">
                        {item.iteration.title}
                      </div>
                      <div className="text-xs text-zinc-500 truncate">
                        {item.containerLabel}
                      </div>
                    </div>
                    <span
                      className={`font-mono text-xs shrink-0 px-2 py-0.5 rounded border ${
                        overdue
                          ? 'border-red-500/40 bg-red-500/10 text-red-400'
                          : 'border-zinc-700 bg-zinc-900 text-zinc-300'
                      }`}
                    >
                      {overdue ? 'Overdue · ' : ''}
                      {formatShortDate(item.iteration.deadline)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Achievements & Daily Snapshot */}
        <div className="space-y-6">
          <div className="border border-zinc-800 rounded-xl bg-zinc-900/60 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-emerald-400" />
                Daily Mission Control
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('schedule')}
                className="text-xs text-emerald-400 hover:underline"
              >
                Manage Today →
              </button>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-300">
                {todaysTotal === 0
                  ? 'No missions scheduled for today yet.'
                  : `${todaysDone} of ${todaysTotal} daily missions completed`}
              </span>
              <span className="font-mono text-emerald-400">{dailyPct}%</span>
            </div>
          </div>

          <div className="border border-zinc-800 rounded-xl bg-zinc-900/60 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-emerald-400" />
                Recent Achievements
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="text-xs text-emerald-400 hover:underline"
              >
                All ({data.unlockedAchievements.length}) →
              </button>
            </div>

            {recentAchievements.length === 0 ? (
              <p className="text-sm text-zinc-500 py-2">
                Complete your first iteration or daily mission to unlock achievements.
              </p>
            ) : (
              <div className="space-y-2">
                {recentAchievements.map((ach) => (
                  <div
                    key={ach.id}
                    className="flex items-center gap-3 rounded-lg border border-emerald-500/25 bg-emerald-950/15 px-3 py-2"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-zinc-100 truncate">
                        {ach.title}
                      </div>
                      <div className="text-xs text-zinc-400 truncate">
                        {ach.description}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
