import { useState } from 'react';
import { ArrowLeft, Pencil, Plus, Trash2 } from 'lucide-react';
import { SYSTEM_META } from '../data/templates';
import type { Iteration, MindTalkProject } from '../types/tracker';
import { computeProgressSummary } from '../utils/progress';
import { ConfirmDialog } from './ConfirmDialog';
import { IterationDetailModal } from './IterationDetailModal';
import { IterationList } from './IterationList';
import { ProgressBlock } from './ProgressBlock';
import { ProjectFormModal } from './ProjectFormModal';
import { ProjectSummaryCard } from './ProjectSummaryCard';

interface MindTalkSectionProps {
  projects: MindTalkProject[];
  selectedProjectId: string | null;
  onSelectProject: (id: string | null) => void;
  onCreateProject: (values: {
    videoId: string;
    title: string;
    description: string;
  }) => void;
  onEditProject: (
    projectId: string,
    values: { videoId: string; title: string; description: string }
  ) => void;
  onDeleteProject: (projectId: string) => void;
  onUpdateIteration: (projectId: string, updated: Iteration) => void;
}

export function MindTalkSection({
  projects,
  selectedProjectId,
  onSelectProject,
  onCreateProject,
  onEditProject,
  onDeleteProject,
  onUpdateIteration,
}: MindTalkSectionProps) {
  const [formState, setFormState] = useState<
    | { mode: 'create' }
    | { mode: 'edit'; project: MindTalkProject }
    | null
  >(null);
  const [deleteTarget, setDeleteTarget] = useState<MindTalkProject | null>(null);
  const [activeIterationId, setActiveIterationId] = useState<string | null>(null);

  const selectedProject =
    projects.find((p) => p.id === selectedProjectId) ?? null;

  const activeIteration =
    selectedProject?.iterations.find((i) => i.id === activeIterationId) ?? null;

  const meta = SYSTEM_META.mindtalk;

  if (selectedProject) {
    const summary = computeProgressSummary(selectedProject.iterations);

    return (
      <section aria-labelledby="mindtalk-project-heading" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveIterationId(null);
              onSelectProject(null);
            }}
            className="inline-flex items-center gap-1.5 text-sm text-zinc-600 hover:text-zinc-900 self-start"
          >
            <ArrowLeft className="w-4 h-4" />
            All Video Projects
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setFormState({ mode: 'edit', project: selectedProject })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-200 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit Project
            </button>
            <button
              type="button"
              onClick={() => setDeleteTarget(selectedProject)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-200 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </div>
        </div>

        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-zinc-500">
            {meta.name} — {selectedProject.videoId}
          </div>
          <h2
            id="mindtalk-project-heading"
            className="text-2xl font-semibold text-zinc-900 mt-1"
          >
            {selectedProject.title}
          </h2>
          {selectedProject.description && (
            <p className="text-sm text-zinc-600 mt-1">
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
          onSelectIteration={(iter) => setActiveIterationId(iter.id)}
        />

        {activeIteration && (
          <IterationDetailModal
            iteration={activeIteration}
            contextLabel={`${meta.name} · ${selectedProject.videoId}`}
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
            onClose={() => setFormState(null)}
            onSubmit={(values) => {
              onEditProject(formState.project.id, {
                videoId: values.videoId ?? formState.project.videoId,
                title: values.title,
                description: values.description,
              });
              setFormState(null);
            }}
          />
        )}

        {deleteTarget && (
          <ConfirmDialog
            title="Delete Video Project"
            message={`Delete "${deleteTarget.videoId} — ${deleteTarget.title}"? All 15 iterations, notes, and evidence links for this video will be permanently removed.`}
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
          <div className="text-xs font-mono uppercase tracking-wider text-zinc-500">
            Section {meta.code}
          </div>
          <h2
            id="mindtalk-heading"
            className="text-2xl font-semibold text-zinc-900 mt-0.5"
          >
            {meta.name}
          </h2>
          <p className="text-sm text-zinc-500 mt-0.5">{meta.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setFormState({ mode: 'create' })}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          New Video Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="border border-dashed border-zinc-300 rounded-lg p-8 text-center">
          <p className="text-sm text-zinc-600">
            No video projects yet. Create your first project to track its 15 production iterations.
          </p>
          <button
            type="button"
            onClick={() => setFormState({ mode: 'create' })}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800"
          >
            <Plus className="w-4 h-4" />
            Create Video Project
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
              iterations={project.iterations}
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
          initialVideoId={
            formState.mode === 'edit' ? formState.project.videoId : ''
          }
          initialTitle={
            formState.mode === 'edit' ? formState.project.title : ''
          }
          initialDescription={
            formState.mode === 'edit' ? formState.project.description : ''
          }
          onClose={() => setFormState(null)}
          onSubmit={(values) => {
            if (formState.mode === 'create') {
              onCreateProject({
                videoId: values.videoId ?? '',
                title: values.title,
                description: values.description,
              });
            } else {
              onEditProject(formState.project.id, {
                videoId: values.videoId ?? formState.project.videoId,
                title: values.title,
                description: values.description,
              });
            }
            setFormState(null);
          }}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete Video Project"
          message={`Delete "${deleteTarget.videoId} — ${deleteTarget.title}"? All 15 iterations, notes, and evidence links for this video will be permanently removed.`}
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
