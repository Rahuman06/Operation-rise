import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Copy, Plus, Trash2, X } from 'lucide-react';
import { createId } from '../data/templates';
import type {
  IterationDifficulty,
  SystemKey,
  TemplateStep,
  WorkflowTemplate,
} from '../types/tracker';

interface TemplateManagerModalProps {
  system: SystemKey;
  templates: WorkflowTemplate[];
  onClose: () => void;
  onSaveTemplates: (updatedForSystem: WorkflowTemplate[]) => void;
}

export function TemplateManagerModal({
  system,
  templates,
  onClose,
  onSaveTemplates,
}: TemplateManagerModalProps) {
  const [localTemplates, setLocalTemplates] = useState<WorkflowTemplate[]>(
    () => templates.filter((t) => t.system === system)
  );
  const [selectedId, setSelectedId] = useState<string>(
    () => templates.find((t) => t.system === system)?.id ?? ''
  );
  const [newStepTitle, setNewStepTitle] = useState('');
  const [newStepDiff, setNewStepDiff] = useState<IterationDifficulty>('medium');

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const activeTemplate =
    localTemplates.find((t) => t.id === selectedId) ?? localTemplates[0] ?? null;

  const updateActiveTemplate = (patch: Partial<WorkflowTemplate>) => {
    if (!activeTemplate) return;
    const now = new Date().toISOString();
    setLocalTemplates((prev) =>
      prev.map((t) =>
        t.id === activeTemplate.id ? { ...t, ...patch, updatedAt: now } : t
      )
    );
  };

  const handleCreateTemplate = () => {
    const now = new Date().toISOString();
    const created: WorkflowTemplate = {
      id: createId('tpl'),
      system,
      name: `Custom Template ${localTemplates.length + 1}`,
      description: 'Reusable custom workflow template.',
      isDefault: false,
      steps: [],
      createdAt: now,
      updatedAt: now,
    };
    setLocalTemplates((prev) => [...prev, created]);
    setSelectedId(created.id);
  };

  const handleDuplicateTemplate = (tpl: WorkflowTemplate) => {
    const now = new Date().toISOString();
    const copy: WorkflowTemplate = {
      ...tpl,
      id: createId('tpl'),
      name: `${tpl.name} (Copy)`,
      isDefault: false,
      steps: tpl.steps.map((s) => ({
        ...s,
        id: createId('step'),
        checklistLabels: [...s.checklistLabels],
      })),
      createdAt: now,
      updatedAt: now,
    };
    setLocalTemplates((prev) => [...prev, copy]);
    setSelectedId(copy.id);
  };

  const handleDeleteTemplate = (tplId: string) => {
    const next = localTemplates.filter((t) => t.id !== tplId);
    setLocalTemplates(next);
    if (selectedId === tplId) {
      setSelectedId(next[0]?.id ?? '');
    }
  };

  const handleAddStep = () => {
    if (!activeTemplate || !newStepTitle.trim()) return;
    const step: TemplateStep = {
      id: createId('step'),
      title: newStepTitle.trim(),
      description: '',
      difficulty: newStepDiff,
      checklistLabels: [],
    };
    updateActiveTemplate({ steps: [...activeTemplate.steps, step] });
    setNewStepTitle('');
    setNewStepDiff('medium');
  };

  const handleMoveStep = (from: number, to: number) => {
    if (!activeTemplate) return;
    if (to < 0 || to >= activeTemplate.steps.length) return;
    const next = [...activeTemplate.steps];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    updateActiveTemplate({ steps: next });
  };

  const handleUpdateStep = (stepId: string, patch: Partial<TemplateStep>) => {
    if (!activeTemplate) return;
    updateActiveTemplate({
      steps: activeTemplate.steps.map((s) =>
        s.id === stepId ? { ...s, ...patch } : s
      ),
    });
  };

  const handleDeleteStep = (stepId: string) => {
    if (!activeTemplate) return;
    updateActiveTemplate({
      steps: activeTemplate.steps.filter((s) => s.id !== stepId),
    });
  };

  const handleSaveAndClose = () => {
    onSaveTemplates(localTemplates);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="template-mgr-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-zinc-900 border border-zinc-800 rounded-xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
          <div>
            <h2 id="template-mgr-title" className="text-base font-semibold text-zinc-100">
              Reusable Workflow Templates
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Changes here apply to future projects only. Existing missions remain unchanged.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
            aria-label="Close template manager"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-zinc-800">
          {/* Template List */}
          <div className="p-4 space-y-2 bg-zinc-950/40">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono uppercase tracking-wider text-zinc-400">
                Templates ({localTemplates.length})
              </span>
              <button
                type="button"
                onClick={handleCreateTemplate}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-100"
              >
                <Plus className="w-3.5 h-3.5" />
                New
              </button>
            </div>

            {localTemplates.map((tpl) => {
              const selected = activeTemplate?.id === tpl.id;
              return (
                <div
                  key={tpl.id}
                  className={`rounded-lg border p-2.5 transition-colors ${
                    selected
                      ? 'border-emerald-500/60 bg-emerald-500/10'
                      : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(tpl.id)}
                    className="w-full text-left"
                  >
                    <div className="text-sm font-medium text-zinc-100 truncate">
                      {tpl.name}
                    </div>
                    <div className="text-xs text-zinc-400 mt-0.5">
                      {tpl.steps.length} steps {tpl.isDefault ? '· Default' : ''}
                    </div>
                  </button>
                  <div className="flex items-center gap-2 mt-2 pt-2 border-t border-zinc-800/80">
                    <button
                      type="button"
                      onClick={() => handleDuplicateTemplate(tpl)}
                      className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-zinc-100"
                    >
                      <Copy className="w-3 h-3" />
                      Duplicate
                    </button>
                    {!tpl.isDefault && localTemplates.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteTemplate(tpl.id)}
                        className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-red-400 ml-auto"
                      >
                        <Trash2 className="w-3 h-3" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Template Editor */}
          <div className="md:col-span-2 p-5 space-y-4 overflow-y-auto">
            {activeTemplate ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-1">
                      Template Name
                    </label>
                    <input
                      type="text"
                      value={activeTemplate.name}
                      onChange={(e) =>
                        updateActiveTemplate({ name: e.target.value })
                      }
                      className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-zinc-400 mb-1">
                      Description
                    </label>
                    <input
                      type="text"
                      value={activeTemplate.description}
                      onChange={(e) =>
                        updateActiveTemplate({ description: e.target.value })
                      }
                      className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-mono uppercase tracking-wider text-zinc-400">
                    Template Steps ({activeTemplate.steps.length})
                  </div>

                  {activeTemplate.steps.map((step, idx) => (
                    <div
                      key={step.id}
                      className="flex flex-col sm:flex-row sm:items-center gap-2 border border-zinc-800 rounded-md bg-zinc-950/70 p-2.5"
                    >
                      <span className="font-mono text-xs text-zinc-500 w-6 shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <input
                        type="text"
                        value={step.title}
                        onChange={(e) =>
                          handleUpdateStep(step.id, { title: e.target.value })
                        }
                        className="flex-1 bg-transparent text-sm text-zinc-100 border-b border-transparent focus:border-emerald-500 focus:outline-none"
                      />
                      <select
                        value={step.difficulty}
                        onChange={(e) =>
                          handleUpdateStep(step.id, {
                            difficulty: e.target.value as IterationDifficulty,
                          })
                        }
                        className="rounded border border-zinc-800 bg-zinc-900 px-2 py-1 text-xs text-zinc-200"
                      >
                        <option value="small">Small</option>
                        <option value="medium">Medium</option>
                        <option value="major">Major</option>
                      </select>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveStep(idx, idx - 1)}
                          className="p-1 text-zinc-500 hover:text-zinc-100 disabled:opacity-30"
                          aria-label="Move step up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === activeTemplate.steps.length - 1}
                          onClick={() => handleMoveStep(idx, idx + 1)}
                          className="p-1 text-zinc-500 hover:text-zinc-100 disabled:opacity-30"
                          aria-label="Move step down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteStep(step.id)}
                          className="p-1 text-zinc-500 hover:text-red-400"
                          aria-label={`Remove step ${step.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <div className="flex flex-col sm:flex-row gap-2 pt-2">
                    <input
                      type="text"
                      value={newStepTitle}
                      onChange={(e) => setNewStepTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddStep();
                        }
                      }}
                      placeholder="New default step title..."
                      className="flex-1 rounded-md border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
                    />
                    <select
                      value={newStepDiff}
                      onChange={(e) =>
                        setNewStepDiff(e.target.value as IterationDifficulty)
                      }
                      className="rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-sm text-zinc-200"
                    >
                      <option value="small">Small</option>
                      <option value="medium">Medium</option>
                      <option value="major">Major</option>
                    </select>
                    <button
                      type="button"
                      onClick={handleAddStep}
                      className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-md border border-zinc-700 bg-zinc-800 text-xs font-medium text-zinc-100 hover:bg-zinc-700"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Step
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-sm text-zinc-400">Select or create a template.</p>
            )}
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-zinc-800 bg-zinc-950/80 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-md border border-zinc-700 text-sm font-medium text-zinc-300 hover:bg-zinc-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSaveAndClose}
            className="px-4 py-1.5 rounded-md bg-emerald-500 text-zinc-950 text-sm font-semibold hover:bg-emerald-400"
          >
            Save Templates
          </button>
        </div>
      </div>
    </div>
  );
}
