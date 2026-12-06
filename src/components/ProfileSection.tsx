import { useState, type FormEvent } from 'react';
import {
  Award,
  Flame,
  History,
  Lock,
  Settings,
  Shield,
  Sliders,
} from 'lucide-react';
import { ACHIEVEMENT_CATALOG } from '../data/templates';
import type { TrackerData, XpConfig } from '../types/tracker';
import { getTodayKey } from '../utils/date';
import { getAllIterationsWithContext } from '../utils/progress';
import {
  RANK_TIERS,
  calculateTotalXp,
  computeDailyStreak,
  computeLevelProgress,
} from '../utils/progression';

interface ProfileSectionProps {
  data: TrackerData;
  onAdjustXp: (amount: number, note: string) => void;
  onUpdateXpConfig: (nextConfig: XpConfig) => void;
}

export function ProfileSection({
  data,
  onAdjustXp,
  onUpdateXpConfig,
}: ProfileSectionProps) {
  const todayKey = getTodayKey();
  const totalXp = calculateTotalXp(data.xpTransactions);
  const levelInfo = computeLevelProgress(totalXp);
  const { currentStreak } = computeDailyStreak(data.dailyActivity, todayKey);

  const [adjAmount, setAdjAmount] = useState('');
  const [adjNote, setAdjNote] = useState('');
  const [configDraft, setConfigDraft] = useState<XpConfig>(data.xpConfig);
  const [showConfig, setShowConfig] = useState(false);

  const unlockedMap = new Map(
    data.unlockedAchievements.map((a) => [a.id, a])
  );
  const unlockedDefs = ACHIEVEMENT_CATALOG.filter((d) => unlockedMap.has(d.id));
  const lockedDefs = ACHIEVEMENT_CATALOG.filter((d) => !unlockedMap.has(d.id));

  const allItems = getAllIterationsWithContext(data);
  const completedMissions = allItems.filter(
    (i) => i.iteration.status === 'completed'
  ).length;
  const completedVideos = data.mindtalk.filter(
    (p) =>
      p.iterations.length > 0 &&
      p.iterations.every((i) => i.status === 'completed')
  ).length;
  const fitnessCompleted = allItems.filter(
    (i) => i.system === 'fitness' && i.iteration.status === 'completed'
  ).length;
  const aiCompleted = allItems.filter(
    (i) => i.system === 'ai_basics' && i.iteration.status === 'completed'
  ).length;
  const aiTopicsCompleted = data.aiBasics.filter(
    (t) =>
      t.iterations.length > 0 &&
      t.iterations.every((i) => i.status === 'completed')
  ).length;

  const handleManualAdjustment = (e: FormEvent) => {
    e.preventDefault();
    const num = Number.parseInt(adjAmount, 10);
    if (Number.isNaN(num) || num === 0 || !adjNote.trim()) return;
    onAdjustXp(num, adjNote.trim());
    setAdjAmount('');
    setAdjNote('');
  };

  const handleSaveXpConfig = (e: FormEvent) => {
    e.preventDefault();
    onUpdateXpConfig(configDraft);
    setShowConfig(false);
  };

  return (
    <section aria-labelledby="profile-heading" className="space-y-8">
      {/* Header & Rank Card */}
      <div className="border border-zinc-800 rounded-xl bg-zinc-900/70 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" />
              Global Achievement Profile
            </div>
            <h2
              id="profile-heading"
              className="text-2xl font-semibold text-zinc-100 mt-1"
            >
              Level {levelInfo.level} · {levelInfo.rank}
            </h2>
            <p className="text-sm text-zinc-400 mt-0.5">
              {totalXp.toLocaleString()} Total Lifetime XP
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setConfigDraft(data.xpConfig);
              setShowConfig((prev) => !prev);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-zinc-700 bg-zinc-950 text-xs font-medium text-zinc-200 hover:bg-zinc-800 self-start sm:self-auto"
          >
            <Settings className="w-3.5 h-3.5 text-emerald-400" />
            Configure XP Values
          </button>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between text-xs text-zinc-400 mb-1.5">
            <span>Progress to Level {Math.min(100, levelInfo.level + 1)}</span>
            <span className="font-mono text-zinc-200">
              {levelInfo.xpIntoCurrentLevel} / {levelInfo.xpNeededForNextLevel} XP (
              {levelInfo.nextLevelPercentage}%)
            </span>
          </div>
          <div className="w-full h-2.5 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${levelInfo.nextLevelPercentage}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5 mt-5 pt-5 border-t border-zinc-800 text-xs">
          <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-lg p-3">
            <div className="text-zinc-500 flex items-center gap-1">
              <Flame className="w-3 h-3 text-emerald-400" />
              Current Streak
            </div>
            <div className="text-base font-mono font-semibold text-zinc-100 mt-0.5">
              {currentStreak}d
            </div>
          </div>
          <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-lg p-3">
            <div className="text-zinc-500">Best Streak</div>
            <div className="text-base font-mono font-semibold text-zinc-100 mt-0.5">
              {data.bestStreak}d
            </div>
          </div>
          <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-lg p-3">
            <div className="text-zinc-500">Videos Done</div>
            <div className="text-base font-mono font-semibold text-emerald-400 mt-0.5">
              {completedVideos}
            </div>
          </div>
          <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-lg p-3">
            <div className="text-zinc-500">Fitness Stages</div>
            <div className="text-base font-mono font-semibold text-zinc-100 mt-0.5">
              {fitnessCompleted}
            </div>
          </div>
          <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-lg p-3">
            <div className="text-zinc-500">AI Milestones</div>
            <div className="text-base font-mono font-semibold text-zinc-100 mt-0.5">
              {aiCompleted} ({aiTopicsCompleted} topics)
            </div>
          </div>
          <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-lg p-3">
            <div className="text-zinc-500">Total Steps Done</div>
            <div className="text-base font-mono font-semibold text-zinc-100 mt-0.5">
              {completedMissions}
            </div>
          </div>
        </div>
      </div>

      {/* Configurable XP Values */}
      {showConfig && (
        <form
          onSubmit={handleSaveXpConfig}
          className="border border-zinc-700 rounded-xl bg-zinc-900 p-5 space-y-4"
        >
          <div className="text-xs font-mono uppercase tracking-wider text-emerald-400">
            XP Reward Configuration
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(
              [
                ['smallIteration', 'Small Iteration'],
                ['mediumIteration', 'Medium Iteration'],
                ['majorIteration', 'Major Iteration'],
                ['videoCompletionBonus', 'Video Bonus'],
                ['dailyClearBonus', 'Daily Clear Bonus'],
                ['weeklyClearBonus', 'Weekly Clear Bonus'],
                ['milestoneBonus', 'Milestone Bonus'],
              ] as [keyof XpConfig, string][]
            ).map(([field, label]) => (
              <div key={field}>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  {label}
                </label>
                <input
                  type="number"
                  min={0}
                  value={configDraft[field]}
                  onChange={(e) =>
                    setConfigDraft((c) => ({
                      ...c,
                      [field]: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="w-full rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-sm font-mono text-zinc-100"
                />
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowConfig(false)}
              className="px-3 py-1.5 rounded border border-zinc-700 text-xs text-zinc-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded bg-emerald-500 text-zinc-950 text-xs font-semibold"
            >
              Save XP Values
            </button>
          </div>
        </form>
      )}

      {/* Master Rank Tiers */}
      <div className="border border-zinc-800 rounded-xl bg-zinc-900/60 p-5 space-y-3">
        <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-400">
          Mastery Rank Ladder
        </h3>
        <div className="grid grid-cols-3 sm:grid-cols-9 gap-2">
          {RANK_TIERS.map((tier) => {
            const isCurrent = tier.name === levelInfo.rank;
            const unlocked = levelInfo.level >= tier.minLevel;
            return (
              <div
                key={tier.name}
                className={`rounded-lg border p-2 text-center ${
                  isCurrent
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                    : unlocked
                      ? 'border-zinc-700 bg-zinc-950 text-zinc-200'
                      : 'border-zinc-800/70 bg-zinc-950/40 text-zinc-600'
                }`}
              >
                <div className="text-xs font-medium truncate">{tier.name}</div>
                <div className="text-[10px] font-mono mt-0.5">
                  L{tier.minLevel}–{tier.maxLevel}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Achievements: Unlocked vs Locked */}
      <div className="space-y-6">
        <div className="space-y-3">
          <h3 className="text-xs font-mono uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
            <Award className="w-4 h-4" />
            Unlocked Achievements ({unlockedDefs.length} / {ACHIEVEMENT_CATALOG.length})
          </h3>
          {unlockedDefs.length === 0 ? (
            <div className="border border-dashed border-zinc-800 rounded-lg p-6 text-sm text-zinc-500">
              No achievements unlocked yet. Complete real missions and verified iterations to earn badges.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {unlockedDefs.map((def) => {
                const record = unlockedMap.get(def.id);
                return (
                  <div
                    key={def.id}
                    className="border border-emerald-500/40 bg-emerald-950/15 rounded-lg p-4 flex items-start gap-3"
                  >
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center shrink-0">
                      <Award className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-zinc-100">
                        {def.title}
                      </div>
                      <div className="text-xs text-zinc-400 mt-0.5">
                        {def.description}
                      </div>
                      {record && (
                        <div className="text-[10px] font-mono text-emerald-400 mt-1.5">
                          Unlocked {new Date(record.unlockedAt).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            Locked Achievements ({lockedDefs.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {lockedDefs.map((def) => (
              <div
                key={def.id}
                className="border border-zinc-800 bg-zinc-900/40 rounded-lg p-4 flex items-start gap-3 opacity-80"
              >
                <div className="w-8 h-8 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center shrink-0">
                  <Lock className="w-3.5 h-3.5 text-zinc-500" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-zinc-300">
                    {def.title}
                  </div>
                  <div className="text-xs text-zinc-500 mt-0.5">
                    {def.description}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Manual XP Adjustment + Transaction & Achievement History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Manual XP Correction & XP Ledger */}
        <div className="border border-zinc-800 rounded-xl bg-zinc-900/60 p-5 space-y-4">
          <div className="text-xs font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-emerald-400" />
            Manual XP Adjustment &amp; Ledger
          </div>

          <form onSubmit={handleManualAdjustment} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <input
              type="number"
              required
              value={adjAmount}
              onChange={(e) => setAdjAmount(e.target.value)}
              placeholder="+50 or -20"
              className="rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs font-mono text-zinc-100 placeholder:text-zinc-500"
            />
            <input
              type="text"
              required
              value={adjNote}
              onChange={(e) => setAdjNote(e.target.value)}
              placeholder="Reason for XP adjustment..."
              className="sm:col-span-2 rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-100"
            >
              Apply
            </button>
          </form>

          <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
            {data.xpTransactions.length === 0 ? (
              <p className="text-xs text-zinc-500 py-3">No XP transactions yet.</p>
            ) : (
              data.xpTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-start justify-between gap-3 border border-zinc-800/80 bg-zinc-950/60 rounded px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="text-zinc-200 truncate">{tx.reason}</div>
                    {tx.note && (
                      <div className="text-zinc-500 text-[11px] truncate">
                        Note: {tx.note}
                      </div>
                    )}
                    <div className="text-zinc-600 text-[10px]">
                      {new Date(tx.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <span
                    className={`font-mono font-semibold shrink-0 ${
                      tx.amount >= 0 ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} XP
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Chronological Achievement History */}
        <div className="border border-zinc-800 rounded-xl bg-zinc-900/60 p-5 space-y-4">
          <div className="text-xs font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <History className="w-3.5 h-3.5 text-emerald-400" />
            Chronological Achievement History
          </div>

          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {data.achievementHistory.length === 0 ? (
              <p className="text-xs text-zinc-500 py-3">
                Level-ups, rank promotions, and unlocked badges will be recorded here chronologically.
              </p>
            ) : (
              data.achievementHistory.map((evt) => (
                <div
                  key={evt.id}
                  className="border border-zinc-800/80 bg-zinc-950/60 rounded px-3 py-2.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-zinc-100">
                      {evt.title}
                    </span>
                    <span className="font-mono text-[10px] text-zinc-500">
                      {new Date(evt.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="text-zinc-400 mt-0.5">{evt.detail}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
