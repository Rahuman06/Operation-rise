import { useState, type FormEvent } from 'react';
import { Check, Dumbbell, Plus, Repeat, Trash2 } from 'lucide-react';
import { SYSTEM_META, createId } from '../data/templates';
import type {
  FitnessSystem,
  Iteration,
  IterationDifficulty,
  RecurringFitnessMission,
  RewardClaimRecord,
  WorkoutLogEntry,
  XpConfig,
} from '../types/tracker';
import { getIsoWeekKey, getTodayKey } from '../utils/date';
import { computeProgressSummary, getXpForDifficulty } from '../utils/progress';
import { ConfirmDialog } from './ConfirmDialog';
import { IterationDetailModal } from './IterationDetailModal';
import { IterationList } from './IterationList';
import { ProgressBlock } from './ProgressBlock';

interface FitnessSectionProps {
  fitness: FitnessSystem;
  xpConfig: XpConfig;
  rewardLedger: Record<string, RewardClaimRecord>;
  onChangeIterations: (nextIterations: Iteration[]) => void;
  onUpdateIteration: (updated: Iteration) => void;
  onToggleRecurringCompletion: (missionId: string, periodKey: string) => void;
  onAddRecurringMission: (mission: RecurringFitnessMission) => void;
  onDeleteRecurringMission: (missionId: string) => void;
  onAddWorkoutLog: (entry: WorkoutLogEntry) => void;
  onDeleteWorkoutLog: (entryId: string) => void;
}

export function FitnessSection({
  fitness,
  xpConfig,
  rewardLedger,
  onChangeIterations,
  onUpdateIteration,
  onToggleRecurringCompletion,
  onAddRecurringMission,
  onDeleteRecurringMission,
  onAddWorkoutLog,
  onDeleteWorkoutLog,
}: FitnessSectionProps) {
  const [subTab, setSubTab] = useState<'stages' | 'recurring' | 'logs'>('stages');
  const [activeIterationId, setActiveIterationId] = useState<string | null>(null);
  const [deleteLogTarget, setDeleteLogTarget] = useState<WorkoutLogEntry | null>(null);

  // Recurring Mission Form
  const [recTitle, setRecTitle] = useState('');
  const [recFreq, setRecFreq] = useState<'daily' | 'weekly'>('daily');
  const [recDiff, setRecDiff] = useState<IterationDifficulty>('small');

  // Workout Log Form
  const todayKey = getTodayKey();
  const weekKey = getIsoWeekKey(todayKey);
  const [logDate, setLogDate] = useState(todayKey);
  const [exercise, setExercise] = useState('');
  const [sets, setSets] = useState('');
  const [reps, setReps] = useState('');
  const [weight, setWeight] = useState('');
  const [duration, setDuration] = useState('');
  const [notes, setNotes] = useState('');

  const activeIteration =
    fitness.iterations.find((iter) => iter.id === activeIterationId) ?? null;

  const meta = SYSTEM_META.fitness;
  const summary = computeProgressSummary(
    fitness.iterations,
    xpConfig,
    rewardLedger
  );

  const handleCreateRecurring = (e: FormEvent) => {
    e.preventDefault();
    if (!recTitle.trim()) return;
    const now = new Date().toISOString();
    onAddRecurringMission({
      id: createId('rec'),
      title: recTitle.trim(),
      description: 'Sustainable fitness consistency mission.',
      frequency: recFreq,
      difficulty: recDiff,
      active: true,
      completionPeriods: [],
      createdAt: now,
      updatedAt: now,
    });
    setRecTitle('');
  };

  const handleCreateLog = (e: FormEvent) => {
    e.preventDefault();
    if (!exercise.trim()) return;
    onAddWorkoutLog({
      id: createId('wlog'),
      date: logDate || todayKey,
      exercise: exercise.trim(),
      sets: sets ? Number(sets) : null,
      reps: reps ? Number(reps) : null,
      weight: weight.trim(),
      durationMinutes: duration ? Number(duration) : null,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    });
    setExercise('');
    setSets('');
    setReps('');
    setWeight('');
    setDuration('');
    setNotes('');
  };

  return (
    <section aria-labelledby="fitness-heading" className="space-y-6">
      <div>
        <div className="text-xs font-mono uppercase tracking-wider text-emerald-400">
          Mission {meta.code}
        </div>
        <h2
          id="fitness-heading"
          className="text-2xl font-semibold text-zinc-100 mt-0.5"
        >
          {meta.name}
        </h2>
        <p className="text-sm text-zinc-400 mt-0.5">
          {meta.subtitle} — Sustainable training, recovery, and consistent discipline.
        </p>
      </div>

      <ProgressBlock label={meta.name} summary={summary} />

      <div className="flex flex-wrap gap-2 border-b border-zinc-800 pb-3">
        <button
          type="button"
          onClick={() => setSubTab('stages')}
          className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
            subTab === 'stages'
              ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
              : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Development Stages ({fitness.iterations.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('recurring')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
            subTab === 'recurring'
              ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
              : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Repeat className="w-3.5 h-3.5" />
          Recurring Missions ({fitness.recurringMissions.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('logs')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
            subTab === 'logs'
              ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
              : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Dumbbell className="w-3.5 h-3.5" />
          Workout Logbook ({fitness.workoutLogs.length})
        </button>
      </div>

      {subTab === 'stages' && (
        <IterationList
          iterations={fitness.iterations}
          xpConfig={xpConfig}
          onSelectIteration={(iter) => setActiveIterationId(iter.id)}
          onChangeIterations={onChangeIterations}
        />
      )}

      {subTab === 'recurring' && (
        <div className="space-y-4">
          <div className="border border-zinc-800 rounded-lg bg-zinc-900/50 p-4 text-xs text-zinc-400">
            Recurring missions reward steady daily and weekly consistency (capped once per day or week to encourage sustainable habits and proper recovery).
          </div>

          <form
            onSubmit={handleCreateRecurring}
            className="border border-zinc-800 rounded-lg bg-zinc-900/70 p-4 grid grid-cols-1 sm:grid-cols-6 gap-2.5"
          >
            <input
              type="text"
              value={recTitle}
              onChange={(e) => setRecTitle(e.target.value)}
              placeholder="New recurring mission (e.g., 8k Steps + Mobility)..."
              className="sm:col-span-3 rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
            />
            <select
              value={recFreq}
              onChange={(e) => setRecFreq(e.target.value as 'daily' | 'weekly')}
              className="rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-2 text-sm text-zinc-200"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
            </select>
            <select
              value={recDiff}
              onChange={(e) => setRecDiff(e.target.value as IterationDifficulty)}
              className="rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-2 text-sm text-zinc-200"
            >
              <option value="small">Small ({xpConfig.smallIteration} XP)</option>
              <option value="medium">Medium ({xpConfig.mediumIteration} XP)</option>
              <option value="major">Major ({xpConfig.majorIteration} XP)</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-md bg-emerald-500 text-zinc-950 text-xs font-semibold hover:bg-emerald-400"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </form>

          <div className="space-y-2">
            {fitness.recurringMissions.map((mission) => {
              const periodKey =
                mission.frequency === 'daily' ? todayKey : weekKey;
              const doneForPeriod = mission.completionPeriods.includes(periodKey);
              const xpVal = getXpForDifficulty(mission.difficulty, xpConfig);
              return (
                <div
                  key={mission.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 border rounded-lg p-3.5 ${
                    doneForPeriod
                      ? 'border-emerald-500/40 bg-emerald-950/15'
                      : 'border-zinc-800 bg-zinc-900/60'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] uppercase px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-zinc-300">
                        {mission.frequency}
                      </span>
                      <span className="text-sm font-medium text-zinc-100">
                        {mission.title}
                      </span>
                      <span className="font-mono text-xs text-emerald-400">
                        +{xpVal} XP
                      </span>
                    </div>
                    <div className="text-xs text-zinc-500 mt-1">
                      Total completions: {mission.completionPeriods.length} · Current period: {periodKey}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onToggleRecurringCompletion(mission.id, periodKey)
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                        doneForPeriod
                          ? 'border-emerald-500 bg-emerald-500 text-zinc-950 font-semibold'
                          : 'border-zinc-700 bg-zinc-950 text-zinc-200 hover:border-emerald-500/50'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      {doneForPeriod ? 'Completed' : 'Complete'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRecurringMission(mission.id)}
                      className="p-1.5 text-zinc-500 hover:text-red-400"
                      aria-label={`Delete recurring mission ${mission.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'logs' && (
        <div className="space-y-4">
          <form
            onSubmit={handleCreateLog}
            className="border border-zinc-800 rounded-xl bg-zinc-900/70 p-4 space-y-3"
          >
            <div className="text-xs font-mono uppercase tracking-wider text-zinc-400">
              Record Workout Entry
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={logDate}
                  onChange={(e) => setLogDate(e.target.value)}
                  className="w-full rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-100"
                />
              </div>
              <div className="col-span-1 sm:col-span-2">
                <label className="block text-[11px] text-zinc-500 mb-1">
                  Exercise
                </label>
                <input
                  type="text"
                  required
                  value={exercise}
                  onChange={(e) => setExercise(e.target.value)}
                  placeholder="Barbell Squat / Zone 2 Run"
                  className="w-full rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">
                  Sets
                </label>
                <input
                  type="number"
                  min={0}
                  value={sets}
                  onChange={(e) => setSets(e.target.value)}
                  placeholder="4"
                  className="w-full rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-100"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">
                  Reps
                </label>
                <input
                  type="number"
                  min={0}
                  value={reps}
                  onChange={(e) => setReps(e.target.value)}
                  placeholder="8"
                  className="w-full rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-100"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">
                  Weight
                </label>
                <input
                  type="text"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="80 kg / BW"
                  className="w-full rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-6 gap-2.5">
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">
                  Duration (min)
                </label>
                <input
                  type="number"
                  min={0}
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="45"
                  className="w-full rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-100"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="block text-[11px] text-zinc-500 mb-1">
                  Session Notes
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Form quality, energy, recovery notes..."
                  className="w-full rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full px-3 py-1.5 rounded bg-emerald-500 text-zinc-950 text-xs font-semibold hover:bg-emerald-400"
                >
                  Log Entry
                </button>
              </div>
            </div>
          </form>

          {fitness.workoutLogs.length === 0 ? (
            <div className="border border-dashed border-zinc-800 rounded-lg p-6 text-center text-sm text-zinc-400">
              No workout records yet. Log your sets, reps, weight, or duration above.
            </div>
          ) : (
            <div className="space-y-2">
              {fitness.workoutLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border border-zinc-800 rounded-lg bg-zinc-900/60 px-4 py-3"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-zinc-400">
                        {log.date}
                      </span>
                      <span className="text-sm font-medium text-zinc-100">
                        {log.exercise}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400 mt-1">
                      {log.sets !== null && <span>Sets: {log.sets}</span>}
                      {log.reps !== null && <span>Reps: {log.reps}</span>}
                      {log.weight && <span>Weight: {log.weight}</span>}
                      {log.durationMinutes !== null && (
                        <span>Duration: {log.durationMinutes} min</span>
                      )}
                      {log.notes && (
                        <span className="text-zinc-500">· {log.notes}</span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteLogTarget(log)}
                    className="p-1.5 text-zinc-500 hover:text-red-400 self-end sm:self-center"
                    aria-label={`Delete workout log ${log.exercise}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeIteration && (
        <IterationDetailModal
          iteration={activeIteration}
          contextLabel={meta.name}
          xpConfig={xpConfig}
          rewardClaim={rewardLedger[`iter:${activeIteration.id}`]}
          onClose={() => setActiveIterationId(null)}
          onUpdate={onUpdateIteration}
        />
      )}

      {deleteLogTarget && (
        <ConfirmDialog
          title="Delete Workout Entry"
          message={`Remove "${deleteLogTarget.exercise}" (${deleteLogTarget.date}) from your workout logbook?`}
          confirmLabel="Delete"
          onCancel={() => setDeleteLogTarget(null)}
          onConfirm={() => {
            onDeleteWorkoutLog(deleteLogTarget.id);
            setDeleteLogTarget(null);
          }}
        />
      )}
    </section>
  );
}
