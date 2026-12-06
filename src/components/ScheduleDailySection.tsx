import { useState } from 'react';
import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Plus,
  X,
} from 'lucide-react';
import type {
  Iteration,
  ScheduledMissionRef,
  SystemKey,
  TrackerData,
} from '../types/tracker';
import {
  addDaysToKey,
  formatShortDate,
  formatWeekdayShort,
  getMonthGridDays,
  getTodayKey,
  getWeekDateKeys,
  isDateOverdue,
  toLocalDateKey,
} from '../utils/date';
import { getAllIterationsWithContext, getXpForDifficulty } from '../utils/progress';
import { computeDailyStreak, isIterationScheduledForDate } from '../utils/progression';
import { IterationDetailModal } from './IterationDetailModal';

interface ScheduleDailySectionProps {
  data: TrackerData;
  onUpdateIterationInSystem: (
    system: SystemKey,
    containerId: string,
    updated: Iteration
  ) => void;
  onToggleRecurringCompletion: (missionId: string, periodKey: string) => void;
}

type ScheduleTab =
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'upcoming'
  | 'overdue'
  | 'completed';

export function ScheduleDailySection({
  data,
  onUpdateIterationInSystem,
  onToggleRecurringCompletion,
}: ScheduleDailySectionProps) {
  const todayKey = getTodayKey();
  const [tab, setTab] = useState<ScheduleTab>('daily');
  const [weekAnchor, setWeekAnchor] = useState(todayKey);
  const [monthCursor, setMonthCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [selectedDay, setSelectedDay] = useState(todayKey);
  const [showPicker, setShowPicker] = useState(false);
  const [activeRef, setActiveRef] = useState<{
    system: SystemKey;
    containerId: string;
    containerLabel: string;
    iterationId: string;
  } | null>(null);

  const allItems: ScheduledMissionRef[] = getAllIterationsWithContext(data);

  const activeItem = activeRef
    ? allItems.find((i) => i.iteration.id === activeRef.iterationId) ?? null
    : null;

  const { currentStreak } = computeDailyStreak(data.dailyActivity, todayKey);

  // Daily stats
  const todaysPlanned = allItems.filter((item) =>
    isIterationScheduledForDate(item.iteration, todayKey)
  );
  const todaysRecurring = data.fitness.recurringMissions.filter(
    (m) => m.active && m.frequency === 'daily'
  );
  const todaysCompletedCount =
    todaysPlanned.filter((i) => i.iteration.status === 'completed').length +
    todaysRecurring.filter((m) => m.completionPeriods.includes(todayKey)).length;
  const todaysTotalCount = todaysPlanned.length + todaysRecurring.length;
  const todaysPendingCount = Math.max(0, todaysTotalCount - todaysCompletedCount);
  const dailyPct =
    todaysTotalCount > 0
      ? Math.floor((todaysCompletedCount / todaysTotalCount) * 100)
      : 0;

  // XP earned today from transaction log
  const xpEarnedToday = data.xpTransactions
    .filter((tx) => toLocalDateKey(new Date(tx.createdAt)) === todayKey)
    .reduce((sum, tx) => sum + tx.amount, 0);

  const upcomingItems = allItems
    .filter(
      (i) =>
        i.iteration.status !== 'completed' &&
        (i.iteration.plannedStartDate >= todayKey ||
          i.iteration.deadline >= todayKey)
    )
    .sort((a, b) =>
      (a.iteration.deadline || a.iteration.plannedStartDate).localeCompare(
        b.iteration.deadline || b.iteration.plannedStartDate
      )
    );

  const overdueItems = allItems
    .filter(
      (i) =>
        i.iteration.status !== 'completed' &&
        isDateOverdue(i.iteration.deadline, todayKey)
    )
    .sort((a, b) => a.iteration.deadline.localeCompare(b.iteration.deadline));

  const completedItems = allItems
    .filter((i) => i.iteration.status === 'completed')
    .sort((a, b) =>
      (b.iteration.completedAt ?? '').localeCompare(a.iteration.completedAt ?? '')
    );

  const weekKeys = getWeekDateKeys(weekAnchor);
  const monthCells = getMonthGridDays(monthCursor.year, monthCursor.month);
  const monthTitle = new Date(
    monthCursor.year,
    monthCursor.month,
    1
  ).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  const renderMissionCard = (item: ScheduledMissionRef) => {
    const isCompleted = item.iteration.status === 'completed';
    const overdue =
      !isCompleted && isDateOverdue(item.iteration.deadline, todayKey);
    const xpVal = getXpForDifficulty(item.iteration.difficulty, data.xpConfig);

    return (
      <button
        key={item.iteration.id}
        type="button"
        onClick={() =>
          setActiveRef({
            system: item.system,
            containerId: item.containerId,
            containerLabel: item.containerLabel,
            iterationId: item.iteration.id,
          })
        }
        className={`w-full text-left border rounded-lg px-4 py-3 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
          isCompleted
            ? 'border-emerald-500/35 bg-emerald-950/15'
            : overdue
              ? 'border-red-500/40 bg-zinc-900/70'
              : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700'
        }`}
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono uppercase px-1.5 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-zinc-400">
              {item.containerLabel}
            </span>
            <span className="text-sm font-medium text-zinc-100">
              {item.iteration.title}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400 mt-1">
            <span className="font-mono text-emerald-400">{xpVal} XP</span>
            {item.iteration.startTime && (
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {item.iteration.startTime}
                {item.iteration.endTime ? `–${item.iteration.endTime}` : ''}
              </span>
            )}
            {item.iteration.deadline && (
              <span className={overdue ? 'text-red-400' : 'text-zinc-400'}>
                Due {formatShortDate(item.iteration.deadline)}
              </span>
            )}
          </div>
        </div>

        <span
          className={`self-start sm:self-center text-xs px-2.5 py-0.5 rounded border font-medium ${
            isCompleted
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
              : overdue
                ? 'border-red-500/40 bg-red-500/10 text-red-300'
                : 'border-zinc-700 bg-zinc-950 text-zinc-300'
          }`}
        >
          {isCompleted ? 'Completed' : overdue ? 'Overdue' : 'Open / Verify'}
        </span>
      </button>
    );
  };

  return (
    <section aria-labelledby="schedule-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-emerald-400">
            Mission Control · Schedule
          </div>
          <h2
            id="schedule-heading"
            className="text-2xl font-semibold text-zinc-100 mt-0.5"
          >
            Daily Control &amp; Calendar
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Plan daily priorities, manage deadlines, and build sustainable streaks.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowPicker(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-emerald-500 text-zinc-950 text-xs sm:text-sm font-semibold hover:bg-emerald-400 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Choose Today&apos;s Missions
        </button>
      </div>

      {/* Daily Mission Control Summary */}
      <div className="border border-zinc-800 rounded-xl bg-zinc-900/70 p-4 sm:p-5">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-lg p-3">
            <div className="text-xs text-zinc-500">Scheduled Today</div>
            <div className="text-lg font-mono font-semibold text-zinc-100">
              {todaysTotalCount}
            </div>
          </div>
          <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-lg p-3">
            <div className="text-xs text-zinc-500">Completed</div>
            <div className="text-lg font-mono font-semibold text-emerald-400">
              {todaysCompletedCount}
            </div>
          </div>
          <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-lg p-3">
            <div className="text-xs text-zinc-500">Pending</div>
            <div className="text-lg font-mono font-semibold text-zinc-200">
              {todaysPendingCount}
            </div>
          </div>
          <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-lg p-3">
            <div className="text-xs text-zinc-500">XP Today</div>
            <div className="text-lg font-mono font-semibold text-emerald-400">
              +{xpEarnedToday}
            </div>
          </div>
          <div className="col-span-2 sm:col-span-1 bg-zinc-950/70 border border-zinc-800/80 rounded-lg p-3">
            <div className="text-xs text-zinc-500 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-emerald-400" />
              Streak
            </div>
            <div className="text-lg font-mono font-semibold text-zinc-100">
              {currentStreak}d
            </div>
          </div>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-xs text-zinc-400 mb-1.5">
            <span>Daily Completion ({todayKey})</span>
            <span className="font-mono text-emerald-400">{dailyPct}%</span>
          </div>
          <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${dailyPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* View Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-zinc-800 pb-3">
        {(
          [
            ['daily', `Daily (${todaysTotalCount})`],
            ['weekly', 'Weekly'],
            ['monthly', 'Monthly Calendar'],
            ['upcoming', `Upcoming (${upcomingItems.length})`],
            ['overdue', `Overdue (${overdueItems.length})`],
            ['completed', `Completed (${completedItems.length})`],
          ] as [ScheduleTab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
              tab === key
                ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Daily Tab */}
      {tab === 'daily' && (
        <div className="space-y-4">
          {todaysTotalCount === 0 ? (
            <div className="border border-dashed border-zinc-800 rounded-xl p-8 text-center">
              <p className="text-sm text-zinc-400">
                No missions scheduled for today. Rest days with zero scheduled missions never break your streak.
              </p>
              <button
                type="button"
                onClick={() => setShowPicker(true)}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-emerald-500 text-zinc-950 text-xs font-semibold hover:bg-emerald-400"
              >
                <Plus className="w-4 h-4" />
                Select Missions for Today
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {todaysRecurring.map((m) => {
                const done = m.completionPeriods.includes(todayKey);
                return (
                  <div
                    key={m.id}
                    className={`flex items-center justify-between gap-3 border rounded-lg px-4 py-3 ${
                      done
                        ? 'border-emerald-500/35 bg-emerald-950/15'
                        : 'border-zinc-800 bg-zinc-900/60'
                    }`}
                  >
                    <div>
                      <span className="text-[11px] font-mono uppercase px-1.5 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-zinc-400 mr-2">
                        Fitness Daily
                      </span>
                      <span className="text-sm font-medium text-zinc-100">
                        {m.title}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleRecurringCompletion(m.id, todayKey)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-medium border ${
                        done
                          ? 'border-emerald-500 bg-emerald-500 text-zinc-950 font-semibold'
                          : 'border-zinc-700 bg-zinc-950 text-zinc-200'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      {done ? 'Done' : 'Complete'}
                    </button>
                  </div>
                );
              })}

              {todaysPlanned.map((item) => renderMissionCard(item))}
            </div>
          )}
        </div>
      )}

      {/* Weekly Tab */}
      {tab === 'weekly' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setWeekAnchor(addDaysToKey(weekAnchor, -7))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-zinc-800 bg-zinc-900 text-xs text-zinc-300 hover:bg-zinc-800"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Prev Week
            </button>
            <span className="text-xs font-mono text-zinc-300">
              {formatShortDate(weekKeys[0])} – {formatShortDate(weekKeys[6])}
            </span>
            <button
              type="button"
              onClick={() => setWeekAnchor(addDaysToKey(weekAnchor, 7))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-zinc-800 bg-zinc-900 text-xs text-zinc-300 hover:bg-zinc-800"
            >
              Next Week
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-7 gap-2.5">
            {weekKeys.map((dayKey) => {
              const dayItems = allItems.filter((item) =>
                isIterationScheduledForDate(item.iteration, dayKey)
              );
              const isToday = dayKey === todayKey;
              return (
                <div
                  key={dayKey}
                  className={`border rounded-lg p-3 min-h-32 flex flex-col gap-2 ${
                    isToday
                      ? 'border-emerald-500/50 bg-emerald-950/10'
                      : 'border-zinc-800 bg-zinc-900/50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-200">
                      {formatWeekdayShort(dayKey)}
                    </span>
                    <span className="font-mono text-zinc-400">
                      {formatShortDate(dayKey)}
                    </span>
                  </div>
                  {dayItems.length === 0 ? (
                    <span className="text-[11px] text-zinc-600">No tasks</span>
                  ) : (
                    <div className="space-y-1.5">
                      {dayItems.map((item) => (
                        <button
                          key={item.iteration.id}
                          type="button"
                          onClick={() =>
                            setActiveRef({
                              system: item.system,
                              containerId: item.containerId,
                              containerLabel: item.containerLabel,
                              iterationId: item.iteration.id,
                            })
                          }
                          className={`w-full text-left text-[11px] rounded px-2 py-1 border truncate ${
                            item.iteration.status === 'completed'
                              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                              : 'border-zinc-700 bg-zinc-950 text-zinc-200 hover:border-zinc-600'
                          }`}
                          title={`${item.containerLabel}: ${item.iteration.title}`}
                        >
                          {item.iteration.title}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Monthly Calendar Tab */}
      {tab === 'monthly' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() =>
                setMonthCursor((c) =>
                  c.month === 0
                    ? { year: c.year - 1, month: 11 }
                    : { year: c.year, month: c.month - 1 }
                )
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-zinc-800 bg-zinc-900 text-xs text-zinc-300 hover:bg-zinc-800"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Prev
            </button>
            <span className="text-sm font-semibold text-zinc-100">
              {monthTitle}
            </span>
            <button
              type="button"
              onClick={() =>
                setMonthCursor((c) =>
                  c.month === 11
                    ? { year: c.year + 1, month: 0 }
                    : { year: c.year, month: c.month + 1 }
                )
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-zinc-800 bg-zinc-900 text-xs text-zinc-300 hover:bg-zinc-800"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-mono text-zinc-500">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {monthCells.map((cell) => {
              const count = allItems.filter((item) =>
                isIterationScheduledForDate(item.iteration, cell.dateKey)
              ).length;
              const isSelected = selectedDay === cell.dateKey;
              const isToday = cell.dateKey === todayKey;

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => setSelectedDay(cell.dateKey)}
                  className={`min-h-14 sm:min-h-16 rounded-lg border p-1.5 flex flex-col items-start justify-between text-left transition-colors ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : isToday
                        ? 'border-zinc-500 bg-zinc-900'
                        : cell.inMonth
                          ? 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700'
                          : 'border-zinc-900 bg-zinc-950/40 opacity-45'
                  }`}
                >
                  <span className="font-mono text-xs text-zinc-300">
                    {Number(cell.dateKey.slice(8, 10))}
                  </span>
                  {count > 0 && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="border border-zinc-800 rounded-xl bg-zinc-900/60 p-4 space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-emerald-400" />
              Missions on {selectedDay}
            </div>
            {allItems.filter((item) =>
              isIterationScheduledForDate(item.iteration, selectedDay)
            ).length === 0 ? (
              <p className="text-xs text-zinc-500 py-2">
                No missions scheduled on this date.
              </p>
            ) : (
              allItems
                .filter((item) =>
                  isIterationScheduledForDate(item.iteration, selectedDay)
                )
                .map((item) => renderMissionCard(item))
            )}
          </div>
        </div>
      )}

      {tab === 'upcoming' && (
        <div className="space-y-2">
          {upcomingItems.length === 0 ? (
            <p className="text-sm text-zinc-500 py-4">No upcoming scheduled missions.</p>
          ) : (
            upcomingItems.map((item) => renderMissionCard(item))
          )}
        </div>
      )}

      {tab === 'overdue' && (
        <div className="space-y-2">
          {overdueItems.length === 0 ? (
            <p className="text-sm text-zinc-500 py-4">Zero overdue missions.</p>
          ) : (
            overdueItems.map((item) => renderMissionCard(item))
          )}
        </div>
      )}

      {tab === 'completed' && (
        <div className="space-y-2">
          {completedItems.length === 0 ? (
            <p className="text-sm text-zinc-500 py-4">No completed missions yet.</p>
          ) : (
            completedItems.map((item) => renderMissionCard(item))
          )}
        </div>
      )}

      {/* Picker Modal for Choosing Today's Missions */}
      {showPicker && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowPicker(false)}
        >
          <div
            className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-xl max-h-[85vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
              <div>
                <h3 className="text-base font-semibold text-zinc-100">
                  Choose Missions for Today ({todayKey})
                </h3>
                <p className="text-xs text-zinc-400">
                  Toggle any mission across Mr MindTalk, Fitness, or AI Basics.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPicker(false)}
                className="p-1 text-zinc-400 hover:text-zinc-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-2 overflow-y-auto">
              {allItems
                .filter((item) => item.iteration.status !== 'completed')
                .map((item) => {
                  const selected =
                    item.iteration.plannedForTodayDate === todayKey;
                  return (
                    <button
                      key={item.iteration.id}
                      type="button"
                      onClick={() =>
                        onUpdateIterationInSystem(item.system, item.containerId, {
                          ...item.iteration,
                          plannedForTodayDate: selected ? '' : todayKey,
                          updatedAt: new Date().toISOString(),
                        })
                      }
                      className={`w-full text-left flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 transition-colors ${
                        selected
                          ? 'border-emerald-500 bg-emerald-500/10'
                          : 'border-zinc-800 bg-zinc-950/60 hover:border-zinc-700'
                      }`}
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
                        className={`text-xs font-medium px-2.5 py-1 rounded border shrink-0 ${
                          selected
                            ? 'border-emerald-500 bg-emerald-500 text-zinc-950 font-semibold'
                            : 'border-zinc-700 text-zinc-300'
                        }`}
                      >
                        {selected ? 'Selected' : 'Select'}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {activeItem && (
        <IterationDetailModal
          iteration={activeItem.iteration}
          contextLabel={activeItem.containerLabel}
          xpConfig={data.xpConfig}
          rewardClaim={data.rewardLedger[`iter:${activeItem.iteration.id}`]}
          onClose={() => setActiveRef(null)}
          onUpdate={(updated) =>
            onUpdateIterationInSystem(
              activeItem.system,
              activeItem.containerId,
              updated
            )
          }
        />
      )}
    </section>
  );
}
