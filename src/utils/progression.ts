import { ACHIEVEMENT_CATALOG, createId } from '../data/templates';
import type {
  DailyActivityRecord,
  Iteration,
  LevelProgressInfo,
  NotificationBanner,
  RewardClaimRecord,
  TrackerData,
  UnlockedAchievement,
  XpCategory,
  XpConfig,
  XpTransaction,
} from '../types/tracker';
import {
  addDaysToKey,
  getIsoWeekKey,
  getTodayKey,
  getWeekDateKeys,
} from './date';
import { getAllIterationsWithContext, getXpForDifficulty } from './progress';

export const DEFAULT_XP_CONFIG: XpConfig = {
  smallIteration: 20,
  mediumIteration: 40,
  majorIteration: 75,
  videoCompletionBonus: 250,
  dailyClearBonus: 50,
  weeklyClearBonus: 200,
  milestoneBonus: 300,
};

export const RANK_TIERS: { name: string; minLevel: number; maxLevel: number }[] = [
  { name: 'Novice', minLevel: 1, maxLevel: 5 },
  { name: 'Apprentice', minLevel: 6, maxLevel: 10 },
  { name: 'Practitioner', minLevel: 11, maxLevel: 20 },
  { name: 'Specialist', minLevel: 21, maxLevel: 30 },
  { name: 'Expert', minLevel: 31, maxLevel: 40 },
  { name: 'Elite', minLevel: 41, maxLevel: 50 },
  { name: 'Master', minLevel: 51, maxLevel: 65 },
  { name: 'Grandmaster', minLevel: 66, maxLevel: 80 },
  { name: 'Legendary', minLevel: 81, maxLevel: 100 },
];

export function xpRequiredForLevelStep(level: number): number {
  return 100 + Math.max(0, level - 1) * 50;
}

export function getRankForLevel(level: number): string {
  for (const tier of RANK_TIERS) {
    if (level >= tier.minLevel && level <= tier.maxLevel) {
      return tier.name;
    }
  }
  return level > 100 ? 'Legendary' : 'Novice';
}

export function calculateTotalXp(transactions: XpTransaction[]): number {
  const sum = transactions.reduce((acc, tx) => acc + tx.amount, 0);
  return Math.max(0, sum);
}

export function computeLevelProgress(totalXp: number): LevelProgressInfo {
  const safeXp = Math.max(0, Math.floor(totalXp));
  let level = 1;
  let remaining = safeXp;

  while (level < 100) {
    const needed = xpRequiredForLevelStep(level);
    if (remaining < needed) {
      return {
        level,
        rank: getRankForLevel(level),
        totalXp: safeXp,
        xpIntoCurrentLevel: remaining,
        xpNeededForNextLevel: needed,
        nextLevelPercentage: Math.min(100, Math.floor((remaining / needed) * 100)),
      };
    }
    remaining -= needed;
    level += 1;
  }

  return {
    level: 100,
    rank: 'Legendary',
    totalXp: safeXp,
    xpIntoCurrentLevel: remaining,
    xpNeededForNextLevel: xpRequiredForLevelStep(100),
    nextLevelPercentage: 100,
  };
}

export function isIterationScheduledForDate(
  iter: Iteration,
  dateKey: string
): boolean {
  return (
    iter.plannedForTodayDate === dateKey ||
    iter.plannedStartDate === dateKey ||
    iter.deadline === dateKey
  );
}

export function computeDailyStreak(
  dailyActivity: Record<string, DailyActivityRecord>,
  todayKey: string = getTodayKey()
): { currentStreak: number; activeDaysTotal: number } {
  const keys = Object.keys(dailyActivity).sort();
  let activeDaysTotal = 0;
  for (const key of keys) {
    if (dailyActivity[key].completedPlanned) {
      activeDaysTotal += 1;
    }
  }

  if (keys.length === 0) {
    return { currentStreak: 0, activeDaysTotal: 0 };
  }

  const earliestKey = keys[0];
  let streak = 0;
  let cursor = todayKey;

  const todayRecord = dailyActivity[todayKey];
  if (!todayRecord || !todayRecord.completedPlanned) {
    // Today isn't completed yet (or nothing planned today); evaluate up to yesterday
    cursor = addDaysToKey(todayKey, -1);
  }

  // Walk backwards from cursor down to earliestKey (max 3650 days safety guard)
  let guard = 0;
  while (cursor >= earliestKey && guard < 3650) {
    guard += 1;
    const rec = dailyActivity[cursor];
    if (!rec || !rec.hadPlanned) {
      // Unscheduled days never punish or break streak
      cursor = addDaysToKey(cursor, -1);
      continue;
    }
    if (rec.completedPlanned) {
      streak += 1;
      cursor = addDaysToKey(cursor, -1);
    } else {
      break;
    }
  }

  return { currentStreak: streak, activeDaysTotal };
}

function grantRewardIfNew(
  ledger: Record<string, RewardClaimRecord>,
  transactions: XpTransaction[],
  params: {
    rewardKey: string;
    amount: number;
    reason: string;
    category: XpCategory;
    sourceId?: string;
    note?: string;
    now: string;
  }
): {
  awarded: boolean;
  ledger: Record<string, RewardClaimRecord>;
  transactions: XpTransaction[];
} {
  if (ledger[params.rewardKey] || params.amount <= 0) {
    return { awarded: false, ledger, transactions };
  }

  const claim: RewardClaimRecord = {
    rewardKey: params.rewardKey,
    amount: params.amount,
    claimedAt: params.now,
  };

  const tx: XpTransaction = {
    id: createId('xp'),
    rewardKey: params.rewardKey,
    amount: params.amount,
    reason: params.reason,
    category: params.category,
    sourceId: params.sourceId,
    note: params.note,
    createdAt: params.now,
  };

  return {
    awarded: true,
    ledger: { ...ledger, [params.rewardKey]: claim },
    transactions: [tx, ...transactions],
  };
}

export function reconcileProgressAndRewards(
  prevData: TrackerData,
  candidateData: TrackerData
): { data: TrackerData; notifications: NotificationBanner[] } {
  const now = new Date().toISOString();
  const todayKey = getTodayKey();
  const weekKey = getIsoWeekKey(todayKey);
  const weekDates = new Set(getWeekDateKeys(todayKey));

  const prevLevel = computeLevelProgress(calculateTotalXp(prevData.xpTransactions));

  let ledger = { ...candidateData.rewardLedger };
  let transactions = [...candidateData.xpTransactions];
  const notifications: NotificationBanner[] = [];
  let xpGainedThisAction = 0;

  const award = (params: {
    rewardKey: string;
    amount: number;
    reason: string;
    category: XpCategory;
    sourceId?: string;
  }) => {
    const res = grantRewardIfNew(ledger, transactions, { ...params, now });
    if (res.awarded) {
      ledger = res.ledger;
      transactions = res.transactions;
      xpGainedThisAction += params.amount;
    }
    return res.awarded;
  };

  // 1. Check all completed iterations across all 3 systems
  const allItems = getAllIterationsWithContext(candidateData);
  for (const item of allItems) {
    if (item.iteration.status === 'completed') {
      const amount = getXpForDifficulty(
        item.iteration.difficulty,
        candidateData.xpConfig
      );
      award({
        rewardKey: `iter:${item.iteration.id}`,
        amount,
        reason: `Completed "${item.iteration.title}" (${item.containerLabel})`,
        category: 'iteration',
        sourceId: item.iteration.id,
      });
    }
  }

  // 2. Check completed MindTalk videos (award bonus once per video)
  let completedVideosCount = 0;
  for (const project of candidateData.mindtalk) {
    if (
      project.iterations.length > 0 &&
      project.iterations.every((i) => i.status === 'completed')
    ) {
      completedVideosCount += 1;
      const gotBonus = award({
        rewardKey: `video_complete:${project.id}`,
        amount: candidateData.xpConfig.videoCompletionBonus,
        reason: `Video Completed: ${project.videoId} — ${project.title}`,
        category: 'video_bonus',
        sourceId: project.id,
      });
      if (gotBonus) {
        notifications.push({
          id: createId('notif'),
          kind: 'xp',
          title: `Video Production Complete (+${candidateData.xpConfig.videoCompletionBonus} XP)`,
          detail: `${project.videoId} — ${project.title}`,
        });
      }
    }
  }

  // 3. Check completed AI Basics topics (award milestone once per topic)
  let completedTopicsCount = 0;
  for (const topic of candidateData.aiBasics) {
    if (
      topic.iterations.length > 0 &&
      topic.iterations.every((i) => i.status === 'completed')
    ) {
      completedTopicsCount += 1;
      award({
        rewardKey: `topic_complete:${topic.id}`,
        amount: candidateData.xpConfig.milestoneBonus,
        reason: `AI Topic Mastered: ${topic.title}`,
        category: 'milestone',
        sourceId: topic.id,
      });
    }
  }

  // 4. Check recurring Fitness missions completions
  let totalRecurringCompletions = 0;
  for (const mission of candidateData.fitness.recurringMissions) {
    totalRecurringCompletions += mission.completionPeriods.length;
    for (const periodKey of mission.completionPeriods) {
      const amount = getXpForDifficulty(
        mission.difficulty,
        candidateData.xpConfig
      );
      award({
        rewardKey: `recurring:${mission.id}:${periodKey}`,
        amount,
        reason: `Fitness Recurring (${mission.frequency}): ${mission.title} [${periodKey}]`,
        category: 'recurring',
        sourceId: mission.id,
      });
    }
  }

  // 5. Daily scheduled missions + Daily Clear Bonus + Daily Activity Record
  const todaysPlanned = allItems.filter((item) =>
    isIterationScheduledForDate(item.iteration, todayKey)
  );
  const todaysRecurring = candidateData.fitness.recurringMissions.filter(
    (m) => m.active && m.frequency === 'daily'
  );
  const todaysRecurringDone = todaysRecurring.filter((m) =>
    m.completionPeriods.includes(todayKey)
  );

  const totalTodayPlannedCount = todaysPlanned.length + todaysRecurring.length;
  const totalTodayCompletedCount =
    todaysPlanned.filter((i) => i.iteration.status === 'completed').length +
    todaysRecurringDone.length;

  const dailyActivity: Record<string, DailyActivityRecord> = {
    ...candidateData.dailyActivity,
  };
  if (totalTodayPlannedCount > 0) {
    dailyActivity[todayKey] = {
      date: todayKey,
      hadPlanned: true,
      completedPlanned: totalTodayCompletedCount >= 1,
    };
  } else if (dailyActivity[todayKey]) {
    dailyActivity[todayKey] = {
      date: todayKey,
      hadPlanned: false,
      completedPlanned: false,
    };
  }

  if (
    totalTodayPlannedCount > 0 &&
    totalTodayCompletedCount === totalTodayPlannedCount
  ) {
    const gotDaily = award({
      rewardKey: `daily_clear:${todayKey}`,
      amount: candidateData.xpConfig.dailyClearBonus,
      reason: `All scheduled missions completed for ${todayKey}`,
      category: 'daily_bonus',
    });
    if (gotDaily) {
      notifications.push({
        id: createId('notif'),
        kind: 'xp',
        title: `Daily Missions Cleared (+${candidateData.xpConfig.dailyClearBonus} XP)`,
        detail: `Completed all ${totalTodayPlannedCount} planned missions today.`,
      });
    }
  }

  // 6. Weekly Clear Bonus
  const weeksPlanned = allItems.filter(
    (item) =>
      weekDates.has(item.iteration.plannedStartDate) ||
      weekDates.has(item.iteration.deadline) ||
      weekDates.has(item.iteration.plannedForTodayDate)
  );
  if (
    weeksPlanned.length > 0 &&
    weeksPlanned.every((item) => item.iteration.status === 'completed')
  ) {
    award({
      rewardKey: `weekly_clear:${weekKey}`,
      amount: candidateData.xpConfig.weeklyClearBonus,
      reason: `All planned missions completed for week ${weekKey}`,
      category: 'weekly_bonus',
    });
  }

  if (xpGainedThisAction > 0 && notifications.length === 0) {
    notifications.push({
      id: createId('notif'),
      kind: 'xp',
      title: `+${xpGainedThisAction} XP Earned`,
      detail: 'Mission accomplishment recorded.',
    });
  }

  // 7. Compute streak & level
  const { currentStreak, activeDaysTotal } = computeDailyStreak(
    dailyActivity,
    todayKey
  );
  const bestStreak = Math.max(candidateData.bestStreak, currentStreak);

  const nextTotalXp = calculateTotalXp(transactions);
  const nextLevel = computeLevelProgress(nextTotalXp);

  const history = [...candidateData.achievementHistory];

  if (nextLevel.level > prevLevel.level) {
    history.unshift({
      id: createId('evt'),
      type: 'level_up',
      title: `Reached Level ${nextLevel.level}`,
      detail: `Rank: ${nextLevel.rank} · ${nextTotalXp.toLocaleString()} Total XP`,
      timestamp: now,
    });
    notifications.push({
      id: createId('notif'),
      kind: 'level_up',
      title: `Level Up — Level ${nextLevel.level}`,
      detail: `${nextLevel.rank} · ${nextTotalXp.toLocaleString()} Total XP`,
    });
  }

  if (nextLevel.rank !== prevLevel.rank && nextLevel.level > prevLevel.level) {
    history.unshift({
      id: createId('evt'),
      type: 'rank_promotion',
      title: `Rank Promotion: ${nextLevel.rank}`,
      detail: `Advanced from ${prevLevel.rank} to ${nextLevel.rank} at Level ${nextLevel.level}`,
      timestamp: now,
    });
  }

  // 8. Evaluate Achievements
  const mmCompleted = allItems.filter(
    (i) => i.system === 'mindtalk' && i.iteration.status === 'completed'
  );
  const fitCompleted = allItems.filter(
    (i) => i.system === 'fitness' && i.iteration.status === 'completed'
  );
  const aiCompleted = allItems.filter(
    (i) => i.system === 'ai_basics' && i.iteration.status === 'completed'
  );

  const titleIncludes = (list: typeof allItems, keywords: string[]) =>
    list.some((item) =>
      keywords.some((kw) =>
        item.iteration.title.toLowerCase().includes(kw.toLowerCase())
      )
    );

  const conditions: Record<string, boolean> = {
    mm_first_mission: mmCompleted.length >= 1,
    mm_storyteller: titleIncludes(mmCompleted, ['script']),
    mm_behind_camera: titleIncludes(mmCompleted, ['video shooting', 'shooting']),
    mm_editor: titleIncludes(mmCompleted, ['rough cut', 'final editing', 'editing']),
    mm_first_production: completedVideosCount >= 1,
    mm_content_machine: completedVideosCount >= 5,
    mm_creators_journey: completedVideosCount >= 10,
    mm_production_master: completedVideosCount >= 25,
    con_first_day: activeDaysTotal >= 1,
    con_three_day: bestStreak >= 3,
    con_seven_day: bestStreak >= 7,
    con_monthly_discipline: activeDaysTotal >= 30,
    fit_foundation: fitCompleted.length >= 1,
    fit_logged_session: candidateData.fitness.workoutLogs.length >= 5,
    fit_consistent_athlete: totalRecurringCompletions >= 7,
    fit_system_complete:
      candidateData.fitness.iterations.length > 0 &&
      candidateData.fitness.iterations.every((i) => i.status === 'completed'),
    ai_first_concept: titleIncludes(aiCompleted, ['concept explanation', 'self-explanation']),
    ai_first_python: titleIncludes(aiCompleted, ['guided coding', 'independent experiment', 'python']),
    ai_first_ml_model: titleIncludes(aiCompleted, ['mini practical challenge', 'testing']),
    ai_first_app: titleIncludes(aiCompleted, ['real-world application']),
    ai_first_project: completedTopicsCount >= 1,
    xp_500: nextTotalXp >= 500,
    xp_1000: nextTotalXp >= 1000,
    xp_5000: nextTotalXp >= 5000,
    xp_10000: nextTotalXp >= 10000,
    rank_expert: nextLevel.level >= 31,
    rank_master: nextLevel.level >= 51,
    rank_grandmaster: nextLevel.level >= 66,
  };

  const unlockedMap = new Set(
    candidateData.unlockedAchievements.map((a) => a.id)
  );
  const unlockedList: UnlockedAchievement[] = [
    ...candidateData.unlockedAchievements,
  ];

  for (const def of ACHIEVEMENT_CATALOG) {
    if (!unlockedMap.has(def.id) && conditions[def.id]) {
      unlockedMap.add(def.id);
      const unlocked: UnlockedAchievement = {
        id: def.id,
        title: def.title,
        description: def.description,
        category: def.category,
        unlockedAt: now,
      };
      unlockedList.unshift(unlocked);
      history.unshift({
        id: createId('evt'),
        type: 'achievement',
        title: `Achievement Unlocked: ${def.title}`,
        detail: def.description,
        timestamp: now,
      });
      notifications.push({
        id: createId('notif'),
        kind: 'achievement',
        title: `Achievement Unlocked: ${def.title}`,
        detail: def.description,
      });
    }
  }

  return {
    data: {
      ...candidateData,
      updatedAt: now,
      xpTransactions: transactions,
      rewardLedger: ledger,
      unlockedAchievements: unlockedList,
      achievementHistory: history.slice(0, 250),
      dailyActivity,
      bestStreak,
    },
    notifications,
  };
}
