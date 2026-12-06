import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  Award,
  Calendar,
  Download,
  Dumbbell,
  LayoutDashboard,
  Cpu,
  Upload,
  Video,
} from 'lucide-react';
import { AiBasicsSection } from './components/AiBasicsSection';
import { FitnessSection } from './components/FitnessSection';
import { LevelUpToast } from './components/LevelUpToast';
import { MindTalkSection } from './components/MindTalkSection';
import { MissionControlDashboard } from './components/MissionControlDashboard';
import { ProfileSection } from './components/ProfileSection';
import { ScheduleDailySection } from './components/ScheduleDailySection';
import { createId } from './data/templates';
import type {
  Iteration,
  NavSection,
  NotificationBanner,
  RecurringFitnessMission,
  SystemKey,
  TrackerData,
  WorkflowTemplate,
  WorkoutLogEntry,
  XpConfig,
  XpTransaction,
} from './types/tracker';
import { deriveContainerStatus } from './utils/progress';
import {
  calculateTotalXp,
  computeLevelProgress,
  reconcileProgressAndRewards,
} from './utils/progression';
import {
  createAiTopic,
  createMindTalkProject,
  downloadTrackerBackup,
  loadTrackerData,
  saveTrackerData,
  validateAndNormalizeTrackerData,
} from './utils/storage';

const NAV_ITEMS: { key: NavSection; label: string; icon: typeof LayoutDashboard }[] = [
  { key: 'mission_control', label: 'Mission Control', icon: LayoutDashboard },
  { key: 'mindtalk', label: 'Mr MindTalk', icon: Video },
  { key: 'fitness', label: 'Fitness', icon: Dumbbell },
  { key: 'ai_basics', label: 'AI Basics', icon: Cpu },
  { key: 'schedule', label: 'Schedule & Daily', icon: Calendar },
  { key: 'profile', label: 'Profile & Ranks', icon: Award },
];

export function App() {
  const [data, setData] = useState<TrackerData>(() => loadTrackerData());
  const [activeSection, setActiveSection] = useState<NavSection>('mission_control');
  const [selectedMindTalkId, setSelectedMindTalkId] = useState<string | null>(null);
  const [selectedAiTopicId, setSelectedAiTopicId] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<NotificationBanner[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    saveTrackerData(data);
  }, [data]);

  const pushNotifications = (items: NotificationBanner[]) => {
    if (items.length === 0) return;
    setNotifications((prev) => [...items, ...prev].slice(0, 4));
    for (const item of items) {
      window.setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== item.id));
      }, 6500);
    }
  };

  const commitUpdate = (updater: (prev: TrackerData) => TrackerData) => {
    setData((prev) => {
      const candidate = updater(prev);
      const { data: reconciled, notifications: events } =
        reconcileProgressAndRewards(prev, candidate);
      if (events.length > 0) {
        window.setTimeout(() => pushNotifications(events), 0);
      }
      return reconciled;
    });
  };

  const handleNavigate = (section: NavSection, projectId?: string | null) => {
    setActiveSection(section);
    if (section === 'mindtalk' && projectId !== undefined) {
      setSelectedMindTalkId(projectId);
    } else if (section === 'ai_basics' && projectId !== undefined) {
      setSelectedAiTopicId(projectId);
    }
  };

  const handleSelectNav = (section: NavSection) => {
    if (section === activeSection) {
      if (section === 'mindtalk') setSelectedMindTalkId(null);
      if (section === 'ai_basics') setSelectedAiTopicId(null);
    } else {
      setActiveSection(section);
    }
  };

  // MindTalk handlers
  const handleCreateMindTalk = (values: {
    videoId: string;
    title: string;
    description: string;
    category: string;
    targetDate: string;
    templateId?: string;
  }) => {
    const template = data.templates.find((t) => t.id === values.templateId);
    const project = createMindTalkProject({
      ...values,
      template,
    });
    commitUpdate((prev) => ({
      ...prev,
      mindtalk: [...prev.mindtalk, project],
    }));
    setSelectedMindTalkId(project.id);
  };

  const handleEditMindTalk = (
    projectId: string,
    values: {
      videoId: string;
      title: string;
      description: string;
      category: string;
      targetDate: string;
    }
  ) => {
    const now = new Date().toISOString();
    commitUpdate((prev) => ({
      ...prev,
      mindtalk: prev.mindtalk.map((p) =>
        p.id === projectId
          ? {
              ...p,
              videoId: values.videoId,
              title: values.title,
              description: values.description,
              category: values.category,
              targetDate: values.targetDate,
              updatedAt: now,
            }
          : p
      ),
    }));
  };

  const handleDeleteMindTalk = (projectId: string) => {
    commitUpdate((prev) => ({
      ...prev,
      mindtalk: prev.mindtalk.filter((p) => p.id !== projectId),
    }));
    if (selectedMindTalkId === projectId) {
      setSelectedMindTalkId(null);
    }
  };

  const handleChangeMindTalkIterations = (
    projectId: string,
    nextIterations: Iteration[]
  ) => {
    const now = new Date().toISOString();
    commitUpdate((prev) => ({
      ...prev,
      mindtalk: prev.mindtalk.map((p) =>
        p.id === projectId
          ? {
              ...p,
              iterations: nextIterations,
              status: deriveContainerStatus(nextIterations),
              updatedAt: now,
            }
          : p
      ),
    }));
  };

  const handleUpdateMindTalkIteration = (
    projectId: string,
    updated: Iteration
  ) => {
    const now = new Date().toISOString();
    commitUpdate((prev) => ({
      ...prev,
      mindtalk: prev.mindtalk.map((p) => {
        if (p.id !== projectId) return p;
        const nextIterations = p.iterations.map((iter) =>
          iter.id === updated.id ? updated : iter
        );
        return {
          ...p,
          iterations: nextIterations,
          status: deriveContainerStatus(nextIterations),
          updatedAt: now,
        };
      }),
    }));
  };

  // Fitness handlers
  const handleChangeFitnessIterations = (nextIterations: Iteration[]) => {
    const now = new Date().toISOString();
    commitUpdate((prev) => ({
      ...prev,
      fitness: {
        ...prev.fitness,
        iterations: nextIterations,
        updatedAt: now,
      },
    }));
  };

  const handleUpdateFitnessIteration = (updated: Iteration) => {
    const now = new Date().toISOString();
    commitUpdate((prev) => ({
      ...prev,
      fitness: {
        ...prev.fitness,
        iterations: prev.fitness.iterations.map((iter) =>
          iter.id === updated.id ? updated : iter
        ),
        updatedAt: now,
      },
    }));
  };

  const handleToggleRecurringCompletion = (
    missionId: string,
    periodKey: string
  ) => {
    const now = new Date().toISOString();
    commitUpdate((prev) => ({
      ...prev,
      fitness: {
        ...prev.fitness,
        updatedAt: now,
        recurringMissions: prev.fitness.recurringMissions.map((m) => {
          if (m.id !== missionId) return m;
          const exists = m.completionPeriods.includes(periodKey);
          return {
            ...m,
            completionPeriods: exists
              ? m.completionPeriods.filter((p) => p !== periodKey)
              : [...m.completionPeriods, periodKey],
            updatedAt: now,
          };
        }),
      },
    }));
  };

  const handleAddRecurringMission = (mission: RecurringFitnessMission) => {
    commitUpdate((prev) => ({
      ...prev,
      fitness: {
        ...prev.fitness,
        recurringMissions: [...prev.fitness.recurringMissions, mission],
      },
    }));
  };

  const handleDeleteRecurringMission = (missionId: string) => {
    commitUpdate((prev) => ({
      ...prev,
      fitness: {
        ...prev.fitness,
        recurringMissions: prev.fitness.recurringMissions.filter(
          (m) => m.id !== missionId
        ),
      },
    }));
  };

  const handleAddWorkoutLog = (entry: WorkoutLogEntry) => {
    commitUpdate((prev) => ({
      ...prev,
      fitness: {
        ...prev.fitness,
        workoutLogs: [entry, ...prev.fitness.workoutLogs],
      },
    }));
  };

  const handleDeleteWorkoutLog = (entryId: string) => {
    commitUpdate((prev) => ({
      ...prev,
      fitness: {
        ...prev.fitness,
        workoutLogs: prev.fitness.workoutLogs.filter((l) => l.id !== entryId),
      },
    }));
  };

  // AI Basics handlers
  const handleCreateAiTopic = (values: {
    title: string;
    description: string;
    category: string;
    targetDate: string;
    templateId?: string;
  }) => {
    const template = data.templates.find((t) => t.id === values.templateId);
    const topic = createAiTopic({ ...values, template });
    commitUpdate((prev) => ({
      ...prev,
      aiBasics: [...prev.aiBasics, topic],
    }));
    setSelectedAiTopicId(topic.id);
  };

  const handleEditAiTopic = (
    topicId: string,
    values: {
      title: string;
      description: string;
      category: string;
      targetDate: string;
    }
  ) => {
    const now = new Date().toISOString();
    commitUpdate((prev) => ({
      ...prev,
      aiBasics: prev.aiBasics.map((t) =>
        t.id === topicId
          ? {
              ...t,
              title: values.title,
              description: values.description,
              category: values.category,
              targetDate: values.targetDate,
              updatedAt: now,
            }
          : t
      ),
    }));
  };

  const handleDeleteAiTopic = (topicId: string) => {
    commitUpdate((prev) => ({
      ...prev,
      aiBasics: prev.aiBasics.filter((t) => t.id !== topicId),
    }));
    if (selectedAiTopicId === topicId) {
      setSelectedAiTopicId(null);
    }
  };

  const handleChangeAiIterations = (
    topicId: string,
    nextIterations: Iteration[]
  ) => {
    const now = new Date().toISOString();
    commitUpdate((prev) => ({
      ...prev,
      aiBasics: prev.aiBasics.map((t) =>
        t.id === topicId
          ? {
              ...t,
              iterations: nextIterations,
              status: deriveContainerStatus(nextIterations),
              updatedAt: now,
            }
          : t
      ),
    }));
  };

  const handleUpdateAiIteration = (topicId: string, updated: Iteration) => {
    const now = new Date().toISOString();
    commitUpdate((prev) => ({
      ...prev,
      aiBasics: prev.aiBasics.map((t) => {
        if (t.id !== topicId) return t;
        const nextIterations = t.iterations.map((iter) =>
          iter.id === updated.id ? updated : iter
        );
        return {
          ...t,
          iterations: nextIterations,
          status: deriveContainerStatus(nextIterations),
          updatedAt: now,
        };
      }),
    }));
  };

  // Unified Schedule updater
  const handleUpdateIterationInSystem = (
    system: SystemKey,
    containerId: string,
    updated: Iteration
  ) => {
    if (system === 'mindtalk') {
      handleUpdateMindTalkIteration(containerId, updated);
    } else if (system === 'fitness') {
      handleUpdateFitnessIteration(updated);
    } else {
      handleUpdateAiIteration(containerId, updated);
    }
  };

  // Template management (keeps existing projects/topics completely untouched)
  const handleSaveTemplates = (
    system: SystemKey,
    updatedForSystem: WorkflowTemplate[]
  ) => {
    commitUpdate((prev) => ({
      ...prev,
      templates: [
        ...prev.templates.filter((t) => t.system !== system),
        ...updatedForSystem,
      ],
    }));
    pushNotifications([
      {
        id: createId('notif'),
        kind: 'info',
        title: 'Templates Saved',
        detail: 'Updated templates will apply to future missions.',
      },
    ]);
  };

  // Profile XP adjustment & config
  const handleAdjustXp = (amount: number, note: string) => {
    const now = new Date().toISOString();
    const tx: XpTransaction = {
      id: createId('xp'),
      rewardKey: `manual:${createId('adj')}`,
      amount,
      reason: `Manual XP Adjustment (${amount >= 0 ? `+${amount}` : amount} XP)`,
      category: 'manual_adjustment',
      note,
      createdAt: now,
    };
    commitUpdate((prev) => ({
      ...prev,
      xpTransactions: [tx, ...prev.xpTransactions],
    }));
  };

  const handleUpdateXpConfig = (nextConfig: XpConfig) => {
    commitUpdate((prev) => ({
      ...prev,
      xpConfig: nextConfig,
    }));
    pushNotifications([
      {
        id: createId('notif'),
        kind: 'info',
        title: 'XP Configuration Updated',
        detail: 'New XP values apply to future completions.',
      },
    ]);
  };

  // Export / Import JSON
  const handleExport = () => {
    downloadTrackerBackup(data);
    pushNotifications([
      {
        id: createId('notif'),
        kind: 'info',
        title: 'Backup Exported',
        detail: 'Saved Operation RISE 2028 JSON backup.',
      },
    ]);
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const result = validateAndNormalizeTrackerData(parsed);
      if (!result.ok) {
        pushNotifications([
          {
            id: createId('notif'),
            kind: 'error',
            title: 'Import Failed',
            detail: result.error,
          },
        ]);
        return;
      }
      setData(result.data);
      setSelectedMindTalkId(null);
      setSelectedAiTopicId(null);
      pushNotifications([
        {
          id: createId('notif'),
          kind: 'info',
          title: 'Backup Imported',
          detail: 'All missions, XP ledger, and achievements restored.',
        },
      ]);
    } catch {
      pushNotifications([
        {
          id: createId('notif'),
          kind: 'error',
          title: 'Invalid File',
          detail: 'Please choose a valid RISE 2028 JSON backup file.',
        },
      ]);
    }
  };

  const totalXp = calculateTotalXp(data.xpTransactions);
  const levelInfo = computeLevelProgress(totalXp);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 bg-zinc-950/95 sticky top-0 z-30 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div>
                <h1 className="text-base sm:text-lg font-semibold tracking-tight text-zinc-100">
                  OPERATION RISE 2028
                </h1>
                <p className="text-xs text-zinc-500">
                  Mission &amp; Achievement Management System
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleNavigate('profile')}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-zinc-800 bg-zinc-900 text-xs font-mono text-zinc-200 hover:border-emerald-500/50 transition-colors"
              >
                <span className="text-emerald-400 font-semibold">
                  L{levelInfo.level}
                </span>
                <span>{levelInfo.rank}</span>
                <span className="text-zinc-500">·</span>
                <span>{totalXp.toLocaleString()} XP</span>
              </button>

              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-800 bg-zinc-900 text-xs font-medium text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Export JSON
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-800 bg-zinc-900 text-xs font-medium text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                Import JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="hidden"
                aria-label="Import JSON backup"
              />
            </div>
          </div>

          <nav
            aria-label="Primary Navigation"
            className="flex items-center gap-1 sm:gap-2 overflow-x-auto -mb-px pb-0"
          >
            {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
              const isActive = activeSection === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSelectNav(key)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 py-2.5 px-3 text-xs sm:text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                    isActive
                      ? 'border-emerald-500 text-emerald-400'
                      : 'border-transparent text-zinc-400 hover:text-zinc-100 hover:border-zinc-700'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-9">
        {activeSection === 'mission_control' && (
          <MissionControlDashboard data={data} onNavigate={handleNavigate} />
        )}

        {activeSection === 'mindtalk' && (
          <MindTalkSection
            projects={data.mindtalk}
            templates={data.templates}
            xpConfig={data.xpConfig}
            rewardLedger={data.rewardLedger}
            selectedProjectId={selectedMindTalkId}
            onSelectProject={setSelectedMindTalkId}
            onCreateProject={handleCreateMindTalk}
            onEditProject={handleEditMindTalk}
            onDeleteProject={handleDeleteMindTalk}
            onChangeIterations={handleChangeMindTalkIterations}
            onUpdateIteration={handleUpdateMindTalkIteration}
            onSaveTemplates={(updated) =>
              handleSaveTemplates('mindtalk', updated)
            }
          />
        )}

        {activeSection === 'fitness' && (
          <FitnessSection
            fitness={data.fitness}
            xpConfig={data.xpConfig}
            rewardLedger={data.rewardLedger}
            onChangeIterations={handleChangeFitnessIterations}
            onUpdateIteration={handleUpdateFitnessIteration}
            onToggleRecurringCompletion={handleToggleRecurringCompletion}
            onAddRecurringMission={handleAddRecurringMission}
            onDeleteRecurringMission={handleDeleteRecurringMission}
            onAddWorkoutLog={handleAddWorkoutLog}
            onDeleteWorkoutLog={handleDeleteWorkoutLog}
          />
        )}

        {activeSection === 'ai_basics' && (
          <AiBasicsSection
            topics={data.aiBasics}
            templates={data.templates}
            xpConfig={data.xpConfig}
            rewardLedger={data.rewardLedger}
            selectedTopicId={selectedAiTopicId}
            onSelectTopic={setSelectedAiTopicId}
            onCreateTopic={handleCreateAiTopic}
            onEditTopic={handleEditAiTopic}
            onDeleteTopic={handleDeleteAiTopic}
            onChangeIterations={handleChangeAiIterations}
            onUpdateIteration={handleUpdateAiIteration}
            onSaveTemplates={(updated) =>
              handleSaveTemplates('ai_basics', updated)
            }
          />
        )}

        {activeSection === 'schedule' && (
          <ScheduleDailySection
            data={data}
            onUpdateIterationInSystem={handleUpdateIterationInSystem}
            onToggleRecurringCompletion={handleToggleRecurringCompletion}
          />
        )}

        {activeSection === 'profile' && (
          <ProfileSection
            data={data}
            onAdjustXp={handleAdjustXp}
            onUpdateXpConfig={handleUpdateXpConfig}
          />
        )}
      </main>

      <LevelUpToast
        notifications={notifications}
        onDismiss={(id) =>
          setNotifications((prev) => prev.filter((n) => n.id !== id))
        }
      />
    </div>
  );
}

export default App;
