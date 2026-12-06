import { useState } from 'react';
import { ArrowLeft, Calendar, Layers, Pencil, Plus, Trash2 } from 'lucide-react';
import { SYSTEM_META } from '../data/templates';
import type {
  AiTopic,
  Iteration,
  RewardClaimRecord,
  WorkflowTemplate,
  XpConfig,
} from '../types/tracker';
import { formatShortDate } from '../utils/date';
import { computeProgressSummary } from '../utils/progress';
import { ConfirmDialog } from './ConfirmDialog';
import { IterationDetailModal } from './IterationDetailModal';
import { IterationList } from './IterationList';
import { ProgressBlock } from './ProgressBlock';
import { ProjectFormModal } from './ProjectFormModal';
import { ProjectSummaryCard } from './ProjectSummaryCard';
import { TemplateManagerModal } from './TemplateManagerModal';

interface AiBasicsSectionProps {
  topics: AiTopic[];
  templates: WorkflowTemplate[];
  xpConfig: XpConfig;
  rewardLedger: Record<string, RewardClaimRecord>;
  selectedTopicId: string | null;
  onSelectTopic: (id: string | null) => void;
  onCreateTopic: (values: {
    title: string;
    description: string;
    category: string;
    targetDate: string;
    templateId?: string;
  }) => void;
  onEditTopic: (
    topicId: string,
    values: {
      title: string;
      description: string;
      category: string;
      targetDate: string;
    }
  ) => void;
  onDeleteTopic: (topicId: string) => void;
  onChangeIterations: (topicId: string, nextIterations: Iteration[]) => void;
  onUpdateIteration: (topicId: string, updated: Iteration) => void;
  onSaveTemplates: (updatedForSystem: WorkflowTemplate[]) => void;
}

export function AiBasicsSection({
  topics,
  templates,
  xpConfig,
  rewardLedger,
  selectedTopicId,
  onSelectTopic,
  onCreateTopic,
  onEditTopic,
  onDeleteTopic,
  onChangeIterations,
  onUpdateIteration,
  onSaveTemplates,
}: AiBasicsSectionProps) {
  const [formState, setFormState] = useState<
    | { mode: 'create' }
    | { mode: 'edit'; topic: AiTopic }
    | null
  >(null);
  const [showTemplates, setShowTemplates] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AiTopic | null>(null);
  const [activeIterationId, setActiveIterationId] = useState<string | null>(null);

  const systemTemplates = templates.filter((t) => t.system === 'ai_basics');
  const selectedTopic = topics.find((t) => t.id === selectedTopicId) ?? null;
  const activeIteration =
    selectedTopic?.iterations.find((i) => i.id === activeIterationId) ?? null;

  const meta = SYSTEM_META.ai_basics;

  if (selectedTopic) {
    const summary = computeProgressSummary(
      selectedTopic.iterations,
      xpConfig,
      rewardLedger,
      `topic_complete:${selectedTopic.id}`
    );

    return (
      <section aria-labelledby="ai-topic-heading" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveIterationId(null);
              onSelectTopic(null);
            }}
            className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-100 self-start"
          >
            <ArrowLeft className="w-4 h-4" />
            All AI Learning Topics
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setFormState({ mode: 'edit', topic: selectedTopic })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-700 bg-zinc-900 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit Topic
            </button>
            <button
              type="button"
              onClick={() => setDeleteTarget(selectedTopic)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-700 bg-zinc-900 text-xs font-medium text-zinc-200 hover:text-red-400 hover:bg-zinc-800"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono uppercase tracking-wider text-zinc-400">
            <span className="text-emerald-400">{meta.name}</span>
            <span>· {selectedTopic.category}</span>
            {selectedTopic.targetDate && (
              <span className="inline-flex items-center gap-1 text-zinc-300">
                · <Calendar className="w-3 h-3" /> Target{' '}
                {formatShortDate(selectedTopic.targetDate)}
              </span>
            )}
          </div>
          <h2
            id="ai-topic-heading"
            className="text-2xl font-semibold text-zinc-100 mt-1"
          >
            {selectedTopic.title}
          </h2>
          {selectedTopic.description && (
            <p className="text-sm text-zinc-400 mt-1">
              {selectedTopic.description}
            </p>
          )}
        </div>

        <ProgressBlock
          label={`${meta.name} — ${selectedTopic.title}`}
          summary={summary}
        />

        <IterationList
          iterations={selectedTopic.iterations}
          xpConfig={xpConfig}
          onSelectIteration={(iter) => setActiveIterationId(iter.id)}
          onChangeIterations={(next) =>
            onChangeIterations(selectedTopic.id, next)
          }
        />

        {activeIteration && (
          <IterationDetailModal
            iteration={activeIteration}
            contextLabel={`${meta.name} · ${selectedTopic.title}`}
            xpConfig={xpConfig}
            rewardClaim={rewardLedger[`iter:${activeIteration.id}`]}
            onClose={() => setActiveIterationId(null)}
            onUpdate={(updated) => onUpdateIteration(selectedTopic.id, updated)}
          />
        )}

        {formState && formState.mode === 'edit' && (
          <ProjectFormModal
            mode="edit"
            kind="ai_basics"
            initialTitle={formState.topic.title}
            initialDescription={formState.topic.description}
            initialCategory={formState.topic.category}
            initialTargetDate={formState.topic.targetDate}
            onClose={() => setFormState(null)}
            onSubmit={(values) => {
              onEditTopic(formState.topic.id, {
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
            title="Delete Learning Topic"
            message={`Delete "${deleteTarget.title}"? Its workflow and notes will be removed (historical XP earned remains preserved).`}
            confirmLabel="Delete"
            onCancel={() => setDeleteTarget(null)}
            onConfirm={() => {
              onDeleteTopic(deleteTarget.id);
              setDeleteTarget(null);
              onSelectTopic(null);
            }}
          />
        )}
      </section>
    );
  }

  return (
    <section aria-labelledby="ai-basics-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-emerald-400">
            Mission {meta.code}
          </div>
          <h2
            id="ai-basics-heading"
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
            New Learning Topic
          </button>
        </div>
      </div>

      {topics.length === 0 ? (
        <div className="border border-dashed border-zinc-800 rounded-xl p-8 text-center">
          <p className="text-sm text-zinc-400">
            No learning topics yet. Create your first AI topic to begin its workflow.
          </p>
          <button
            type="button"
            onClick={() => setFormState({ mode: 'create' })}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-emerald-500 text-zinc-950 text-sm font-semibold hover:bg-emerald-400"
          >
            <Plus className="w-4 h-4" />
            Create Learning Topic
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {topics.map((topic) => (
            <ProjectSummaryCard
              key={topic.id}
              title={topic.title}
              description={topic.description}
              category={topic.category}
              createdAt={topic.createdAt}
              targetDate={topic.targetDate}
              iterations={topic.iterations}
              xpConfig={xpConfig}
              rewardLedger={rewardLedger}
              projectBonusKey={`topic_complete:${topic.id}`}
              onOpen={() => onSelectTopic(topic.id)}
              onEdit={() => setFormState({ mode: 'edit', topic })}
              onDelete={() => setDeleteTarget(topic)}
            />
          ))}
        </div>
      )}

      {formState && (
        <ProjectFormModal
          mode={formState.mode}
          kind="ai_basics"
          templates={systemTemplates}
          initialTitle={formState.mode === 'edit' ? formState.topic.title : ''}
          initialDescription={
            formState.mode === 'edit' ? formState.topic.description : ''
          }
          initialCategory={
            formState.mode === 'edit' ? formState.topic.category : 'Core AI'
          }
          initialTargetDate={
            formState.mode === 'edit' ? formState.topic.targetDate : ''
          }
          onClose={() => setFormState(null)}
          onSubmit={(values) => {
            if (formState.mode === 'create') {
              onCreateTopic({
                title: values.title,
                description: values.description,
                category: values.category,
                targetDate: values.targetDate,
                templateId: values.templateId,
              });
            } else {
              onEditTopic(formState.topic.id, {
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
          system="ai_basics"
          templates={templates}
          onClose={() => setShowTemplates(false)}
          onSaveTemplates={onSaveTemplates}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete Learning Topic"
          message={`Delete "${deleteTarget.title}"? Its workflow and notes will be removed (historical XP earned remains preserved).`}
          confirmLabel="Delete"
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => {
            onDeleteTopic(deleteTarget.id);
            setDeleteTarget(null);
          }}
        />
      )}
    </section>
  );
}
