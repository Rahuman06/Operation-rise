import { useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { createId } from '../data/templates';
import type {
  Iteration,
  IterationDifficulty,
  XpConfig,
} from '../types/tracker';
import { getTodayKey } from '../utils/date';
import { renumberIterations } from '../utils/progress';
import { ConfirmDialog } from './ConfirmDialog';
import { IterationRow } from './IterationRow';

interface IterationListProps {
  iterations: Iteration[];
  xpConfig: XpConfig;
  onSelectIteration: (iteration: Iteration) => void;
  onChangeIterations: (nextIterations: Iteration[]) => void;
}

export function IterationList({
  iterations,
  xpConfig,
  onSelectIteration,
  onChangeIterations,
}: IterationListProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Iteration | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDifficulty, setNewDifficulty] =
    useState<IterationDifficulty>('medium');

  const handleMove = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= iterations.length || fromIndex === toIndex) {
      return;
    }
    const copy = [...iterations];
    const [moved] = copy.splice(fromIndex, 1);
    copy.splice(toIndex, 0, moved);
    onChangeIterations(renumberIterations(copy));
  };

  const handleDuplicate = (index: number) => {
    const src = iterations[index];
    const now = new Date().toISOString();
    const newId = createId('iter');
    const clone: Iteration = {
      ...src,
      id: newId,
      title: `${src.title} (Copy)`,
      status: 'not_started',
      completedAt: null,
      updatedAt: now,
      checklist: src.checklist.map((c, idx) => ({
        id: `${newId}_chk_${idx + 1}`,
        label: c.label,
        checked: false,
      })),
      referenceLinks: src.referenceLinks.map((l) => ({ ...l })),
    };
    const copy = [...iterations];
    copy.splice(index + 1, 0, clone);
    onChangeIterations(renumberIterations(copy));
  };

  const handleToggleToday = (iteration: Iteration) => {
    const todayKey = getTodayKey();
    const isCurrentlyToday = iteration.plannedForTodayDate === todayKey;
    const next = iterations.map((item) =>
      item.id === iteration.id
        ? {
            ...item,
            plannedForTodayDate: isCurrentlyToday ? '' : todayKey,
            updatedAt: new Date().toISOString(),
          }
        : item
    );
    onChangeIterations(next);
  };

  const handleAddIteration = (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const now = new Date().toISOString();
    const newId = createId('iter');
    const created: Iteration = {
      id: newId,
      number: iterations.length + 1,
      title: newTitle.trim(),
      description: newDesc.trim(),
      difficulty: newDifficulty,
      status: 'not_started',
      notes: '',
      evidenceUrl: '',
      referenceLinks: [],
      checklist: [],
      plannedStartDate: '',
      deadline: '',
      startTime: '',
      endTime: '',
      estimatedMinutes: null,
      plannedForTodayDate: '',
      completedAt: null,
      updatedAt: now,
    };
    onChangeIterations(renumberIterations([...iterations, created]));
    setNewTitle('');
    setNewDesc('');
    setNewDifficulty('medium');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-mono uppercase tracking-wider text-zinc-400">
          Workflow Steps ({iterations.length})
        </span>
        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-700 bg-zinc-900 text-xs font-medium text-zinc-200 hover:border-emerald-500/50 hover:text-emerald-400 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Iteration
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddIteration}
          className="border border-zinc-700 rounded-lg bg-zinc-900/90 p-4 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="new-iter-title"
                className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1"
              >
                Iteration Title
              </label>
              <input
                id="new-iter-title"
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Custom Review & Cut"
                autoFocus
                className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label
                htmlFor="new-iter-diff"
                className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1"
              >
                Effort / XP
              </label>
              <select
                id="new-iter-diff"
                value={newDifficulty}
                onChange={(e) =>
                  setNewDifficulty(e.target.value as IterationDifficulty)
                }
                className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500"
              >
                <option value="small">
                  Small ({xpConfig.smallIteration} XP)
                </option>
                <option value="medium">
                  Medium ({xpConfig.mediumIteration} XP)
                </option>
                <option value="major">
                  Major ({xpConfig.majorIteration} XP)
                </option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="new-iter-desc"
              className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1"
            >
              Description (Optional)
            </label>
            <input
              id="new-iter-desc"
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="What needs to be accomplished in this step..."
              className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 rounded-md border border-zinc-700 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-md bg-emerald-500 text-zinc-950 text-xs font-semibold hover:bg-emerald-400"
            >
              Add Step
            </button>
          </div>
        </form>
      )}

      {iterations.length === 0 ? (
        <div className="border border-dashed border-zinc-800 rounded-lg p-6 text-center text-sm text-zinc-400">
          This workflow currently has 0 steps. Click &ldquo;Add Iteration&rdquo; above to build your custom steps.
        </div>
      ) : (
        <div className="space-y-2" role="list" aria-label="Iterations">
          {iterations.map((iteration, index) => (
            <div key={iteration.id} role="listitem">
              <IterationRow
                iteration={iteration}
                index={index}
                totalCount={iterations.length}
                xpConfig={xpConfig}
                isDragging={dragIndex === index}
                onSelect={onSelectIteration}
                onMoveUp={() => handleMove(index, index - 1)}
                onMoveDown={() => handleMove(index, index + 1)}
                onDuplicate={() => handleDuplicate(index)}
                onDelete={() => setDeleteTarget(iteration)}
                onToggleToday={() => handleToggleToday(iteration)}
                onDragStart={() => setDragIndex(index)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIndex !== null && dragIndex !== index) {
                    handleMove(dragIndex, index);
                  }
                  setDragIndex(null);
                }}
                onDragEnd={() => setDragIndex(null)}
              />
            </div>
          ))}
        </div>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete Iteration"
          message={`Delete "${deleteTarget.title}" from this workflow? Any historical XP already earned remains recorded in your XP ledger.`}
          confirmLabel="Delete"
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => {
            const next = iterations.filter((i) => i.id !== deleteTarget.id);
            onChangeIterations(renumberIterations(next));
            setDeleteTarget(null);
          }}
        />
      )}
    </div>
  );
}
