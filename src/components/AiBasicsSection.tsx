import { useState } from 'react';
import { ArrowLeft, Pencil, Plus, Trash2 } from 'lucide-react';
import { SYSTEM_META } from '../data/templates';
import type { AiTopic, Iteration } from '../types/tracker';
import { computeProgressSummary } from '../utils/progress';
import { ConfirmDialog } from './ConfirmDialog';
import { IterationDetailModal } from './IterationDetailModal';
import { IterationList } from './IterationList';
import { ProgressBlock } from './ProgressBlock';
import { ProjectFormModal } from './ProjectFormModal';
import { ProjectSummaryCard } from './ProjectSummaryCard';

interface AiBasicsSectionProps {
  topics: AiTopic[];
  selectedTopicId: string | null;
  onSelectTopic: (id: string | null) => void;
  onCreateTopic: (values: { title: string; description: string }) => void;
  onEditTopic: (
    topicId: string,
    values: { title: string; description: string }
  ) => void;
  onDeleteTopic: (topicId: string) => void;
  onUpdateIteration: (topicId: string, updated: Iteration) => void;
}

export function AiBasicsSection({
  topics,
  selectedTopicId,
  onSelectTopic,
  onCreateTopic,
  onEditTopic,
  onDeleteTopic,
  onUpdateIteration,
}: AiBasicsSectionProps) {
  const [formState, setFormState] = useState<
    | { mode: 'create' }
    | { mode: 'edit'; topic: AiTopic }
    | null
  >(null);
  const [deleteTarget, setDeleteTarget] = useState<AiTopic | null>(null);
  const [activeIterationId, setActiveIterationId] = useState<string | null>(null);

  const selectedTopic = topics.find((t) => t.id === selectedTopicId) ?? null;
  const activeIteration =
    selectedTopic?.iterations.find((i) => i.id === activeIterationId) ?? null;

  const meta = SYSTEM_META.ai_basics;

  if (selectedTopic) {
    const summary = computeProgressSummary(selectedTopic.iterations);

    return (
      <section aria-labelledby="ai-topic-heading" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveIterationId(null);
              onSelectTopic(null);
            }}
            className="inline-flex items-center gap-1.5 text-sm text-zinc-600 hover:text-zinc-900 self-start"
          >
            <ArrowLeft className="w-4 h-4" />
            All Learning Topics
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setFormState({ mode: 'edit', topic: selectedTopic })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-200 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit Topic
            </button>
            <button
              type="button"
              onClick={() => setDeleteTarget(selectedTopic)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-200 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </div>
        </div>

        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-zinc-500">
            {meta.name}
          </div>
          <h2
            id="ai-topic-heading"
            className="text-2xl font-semibold text-zinc-900 mt-1"
          >
            {selectedTopic.title}
          </h2>
          {selectedTopic.description && (
            <p className="text-sm text-zinc-600 mt-1">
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
          onSelectIteration={(iter) => setActiveIterationId(iter.id)}
        />

        {activeIteration && (
          <IterationDetailModal
            iteration={activeIteration}
            contextLabel={`${meta.name} · ${selectedTopic.title}`}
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
            onClose={() => setFormState(null)}
            onSubmit={(values) => {
              onEditTopic(formState.topic.id, {
                title: values.title,
                description: values.description,
              });
              setFormState(null);
            }}
          />
        )}

        {deleteTarget && (
          <ConfirmDialog
            title="Delete Learning Topic"
            message={`Delete "${deleteTarget.title}"? All 15 iterations, notes, and evidence links for this topic will be permanently removed.`}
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
          <div className="text-xs font-mono uppercase tracking-wider text-zinc-500">
            Section {meta.code}
          </div>
          <h2
            id="ai-basics-heading"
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
          New Learning Topic
        </button>
      </div>

      {topics.length === 0 ? (
        <div className="border border-dashed border-zinc-300 rounded-lg p-8 text-center">
          <p className="text-sm text-zinc-600">
            No learning topics yet. Create your first AI topic to track its 15 learning iterations.
          </p>
          <button
            type="button"
            onClick={() => setFormState({ mode: 'create' })}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800"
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
              iterations={topic.iterations}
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
          initialTitle={formState.mode === 'edit' ? formState.topic.title : ''}
          initialDescription={
            formState.mode === 'edit' ? formState.topic.description : ''
          }
          onClose={() => setFormState(null)}
          onSubmit={(values) => {
            if (formState.mode === 'create') {
              onCreateTopic({
                title: values.title,
                description: values.description,
              });
            } else {
              onEditTopic(formState.topic.id, {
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
          title="Delete Learning Topic"
          message={`Delete "${deleteTarget.title}"? All 15 iterations, notes, and evidence links for this topic will be permanently removed.`}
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
