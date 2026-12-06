import { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Layers,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { SYSTEM_META } from '../data/templates';
import type {
  Iteration,
  MindTalkProject,
  RewardClaimRecord,
  WorkflowTemplate,
  XpConfig,
} from '../types/tracker';
import { formatShortDate } from '../utils/date';
import { computeProgressSummary } from '../utils/progress';
import { getNextMindTalkVideoId } from '../utils/storage';
import { ConfirmDialog } from './ConfirmDialog';
import { IterationDetailModal } from './IterationDetailModal';
import { IterationList } from './IterationList';
import { ProgressBlock } from './ProgressBlock';
import { ProjectFormModal } from './ProjectFormModal';
import { ProjectSummaryCard } from './ProjectSummaryCard';
import { TemplateManagerModal } from './TemplateManagerModal';

interface MindTalkSectionProps {
  projects: MindTalkProject[];
  templates: WorkflowTemplate[];
  xpConfig: XpConfig;
  rewardLedger: Record<string, RewardClaimRecord>;
  selectedProjectId: string | null;
  onSelectProject: (id: string | null) => void;
  onCreateProject: (values: {
    videoId: string;
    title: string;
    description: string;
    category: string;
    targetDate: string;
    templateId?: string;
  }) => void;
  onEditProject: (
    projectId: string,
    values: {
      videoId: string;
      title: string;
      description: string;
      category: string;
      targetDate: string;
    }
  ) => void;
  onDeleteProject: (projectId: string) => void;
  onChangeIterations: (projectId: string, nextIterations: Iteration[]) => void;
  onUpdateIteration: (projectId: string, updated: Iteration) => void;
  onSaveTemplates: (updatedForSystem: WorkflowTemplate[]) => void;
}

export function MindTalkSection({
  projects,
  templates,
  xpConfig,
  rewardLedger,
  selectedProjectId,
  onSelectProject,
  onCreateProject,
  onEditProject,
  onDeleteProject,
  onChangeIterations,
  onUpdateIteration,
  onSaveTemplates,
}: MindTalkSectionProps) {
  const [formState, setFormState] = useState<
    | { mode: 'create' }
    | { mode: 'edit'; project: MindTalkProject }
    | null
  >(null);
  const [showTemplates, setShowTemplates] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MindTalkProject | null>(null);
  const [activeIterationId, setActiveIterationId] = useState<string | null>(null);

  const systemTemplates = templates.filter((t) => t.system === 'mindtalk');
  const selectedProject =
    projects.find((p) => p.id === selectedProjectId) ?? null;
  const activeIteration =
    selectedProject?.iterations.find((i) => i.id === activeIterationId) ?? null;

  const meta = SYSTEM_META.mindtalk;

  if (selectedProject) {
    const summary = computeProgressSummary(
      selectedProject.iterations,
      xpConfig,
      rewardLedger,
      `video_complete:${selectedProject.id}`
    );

    return (
      <section aria-labelledby="mindtalk-project-heading" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveIterationId(null);
              onSelectProject(null);
            }}
            className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-100 self-start"
          >
            <ArrowLeft className="w-4 h-4" />
            All Video Missions
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setFormState({ mode: 'edit', project: selectedProject })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-700 bg-zinc-900 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit Video
            </button>
            <button
              type="button"
              onClick={() => setDeleteTarget(selectedProject)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-700 bg-zinc-900 text-xs font-medium text-zinc-200 hover:text-red-400 hover:bg-zinc-800"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono uppercase tracking-wider text-zinc-400">
            <span className="text-emerald-400">
              {meta.name} — {selectedProject.videoId}
            </span>
            <span>· {selectedProject.category}</span>
            {selectedProject.targetDate && (
              <span className="inline-flex items-center gap-1 text-zinc-300">
                · <Calendar className="w-3 h-3" /> Target{' '}
                {formatShortDate(selectedProject.targetDate)}
              </span>
            )}
          </div>
          <h2
            id="mindtalk-project-heading"
            className="text-2xl font-semibold text-zinc-100 mt-1"
          >
            {selectedProject.title}
          </h2>
          {selectedProject.description && (
            <p className="text-sm text-zinc-400 mt-1">
              {selectedProject.description}
            </p>
          )}
        </div>

        <ProgressBlock
          label={`${meta.name} — ${selectedProject.videoId}`}
          summary={summary}
        />

        <IterationList
          iterations={selectedProject.iterations}
          xpConfig={xpConfig}
          onSelectIteration={(iter) => setActiveIterationId(iter.id)}
          onChangeIterations={(next) =>
            onChangeIterations(selectedProject.id, next)
          }
        />

        {activeIteration && (
          <IterationDetailModal
            iteration={activeIteration}
            contextLabel={`${meta.name} · ${selectedProject.videoId}`}
            xpConfig={xpConfig}
            rewardClaim={rewardLedger[`iter:${activeIteration.id}`]}
            onClose={() => setActiveIterationId(null)}
            onUpdate={(updated) =>
              onUpdateIteration(selectedProject.id, updated)
            }
          />
        )}

        {formState && formState.mode === 'edit' && (
          <ProjectFormModal
            mode="edit"
            kind="mindtalk"
            initialVideoId={formState.project.videoId}
            initialTitle={formState.project.title}
            initialDescription={formState.project.description}
            initialCategory={formState.project.category}
            initialTargetDate={formState.project.targetDate}
            onClose={() => setFormState(null)}
            onSubmit={(values) => {
              onEditProject(formState.project.id, {
                videoId: values.videoId ?? formState.project.videoId,
                title: values.title,
                description: values.description,
                category: values.category,
                targetDate: values.targetDate,
              });
              setFormState(null);
            }}
          />
        )}

        {deleteTarget && (
          <ConfirmDialog
            title="Delete Video Mission"
            message={`Delete "${deleteTarget.videoId} — ${deleteTarget.title}"? Its workflow and notes will be removed (historical XP earned remains preserved).`}
            confirmLabel="Delete"
            onCancel={() => setDeleteTarget(null)}
            onConfirm={() => {
              onDeleteProject(deleteTarget.id);
              setDeleteTarget(null);
              onSelectProject(null);
            }}
          />
        )}
      </section>
    );
  }

  return (
    <section aria-labelledby="mindtalk-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-emerald-400">
            Mission {meta.code}
          </div>
          <h2
            id="mindtalk-heading"
            className="text-2xl font-semibold text-zinc-100 mt-0.5"
          >
            {meta.name}
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            {meta.subtitle} — {meta.focus}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowTemplates(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-zinc-700 bg-zinc-900 text-xs sm:text-sm font-medium text-zinc-200 hover:bg-zinc-800 transition-colors"
          >
            <Layers className="w-4 h-4 text-emerald-400" />
            Manage Templates
          </button>
          <button
            type="button"
            onClick={() => setFormState({ mode: 'create' })}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-emerald-500 text-zinc-950 text-xs sm:text-sm font-semibold hover:bg-emerald-400 transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Video Mission
          </button>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="border border-dashed border-zinc-800 rounded-xl p-8 text-center">
          <p className="text-sm text-zinc-400">
            No video missions yet. Create your first video to launch its workflow.
          </p>
          <button
            type="button"
            onClick={() => setFormState({ mode: 'create' })}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-emerald-500 text-zinc-950 text-sm font-semibold hover:bg-emerald-400"
          >
            <Plus className="w-4 h-4" />
            Create Video Mission
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((project) => (
            <ProjectSummaryCard
              key={project.id}
              code={project.videoId}
              title={project.title}
              description={project.description}
              category={project.category}
              createdAt={project.createdAt}
              targetDate={project.targetDate}
              iterations={project.iterations}
              xpConfig={xpConfig}
              rewardLedger={rewardLedger}
              projectBonusKey={`video_complete:${project.id}`}
              onOpen={() => onSelectProject(project.id)}
              onEdit={() => setFormState({ mode: 'edit', project })}
              onDelete={() => setDeleteTarget(project)}
            />
          ))}
        </div>
      )}

      {formState && (
        <ProjectFormModal
          mode={formState.mode}
          kind="mindtalk"
          templates={systemTemplates}
          defaultVideoId={getNextMindTalkVideoId(projects)}
          initialVideoId={
            formState.mode === 'edit' ? formState.project.videoId : ''
          }
          initialTitle={
            formState.mode === 'edit' ? formState.project.title : ''
          }
          initialDescription={
            formState.mode === 'edit' ? formState.project.description : ''
          }
          initialCategory={
            formState.mode === 'edit' ? formState.project.category : 'Core Series'
          }
          initialTargetDate={
            formState.mode === 'edit' ? formState.project.targetDate : ''
          }
          onClose={() => setFormState(null)}
          onSubmit={(values) => {
            if (formState.mode === 'create') {
              onCreateProject({
                videoId: values.videoId ?? getNextMindTalkVideoId(projects),
                title: values.title,
                description: values.description,
                category: values.category,
                targetDate: values.targetDate,
                templateId: values.templateId,
              });
            } else {
              onEditProject(formState.project.id, {
                videoId: values.videoId ?? formState.project.videoId,
                title: values.title,
                description: values.description,
                category: values.category,
                targetDate: values.targetDate,
              });
            }
            setFormState(null);
          }}
        />
      )}

      {showTemplates && (
        <TemplateManagerModal
          system="mindtalk"
          templates={templates}
          onClose={() => setShowTemplates(false)}
          onSaveTemplates={onSaveTemplates}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete Video Mission"
          message={`Delete "${deleteTarget.videoId} — ${deleteTarget.title}"? Its workflow and notes will be removed (historical XP earned remains preserved).`}
          confirmLabel="Delete"
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => {
            onDeleteProject(deleteTarget.id);
            setDeleteTarget(null);
          }}
        />
      )}
    </section>
  );
}
