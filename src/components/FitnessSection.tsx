import { useState } from 'react';
import { SYSTEM_META } from '../data/templates';
import type { Iteration } from '../types/tracker';
import { computeProgressSummary } from '../utils/progress';
import { IterationDetailModal } from './IterationDetailModal';
import { IterationList } from './IterationList';
import { ProgressBlock } from './ProgressBlock';

interface FitnessSectionProps {
  iterations: Iteration[];
  onUpdateIteration: (updated: Iteration) => void;
}

export function FitnessSection({
  iterations,
  onUpdateIteration,
}: FitnessSectionProps) {
  const [activeIterationId, setActiveIterationId] = useState<string | null>(null);
  const activeIteration =
    iterations.find((iter) => iter.id === activeIterationId) ?? null;

  const meta = SYSTEM_META.fitness;
  const summary = computeProgressSummary(iterations);

  return (
    <section aria-labelledby="fitness-heading" className="space-y-6">
      <div>
        <div className="text-xs font-mono uppercase tracking-wider text-zinc-500">
          Section {meta.code}
        </div>
        <h2
          id="fitness-heading"
          className="text-2xl font-semibold text-zinc-900 mt-0.5"
        >
          {meta.name}
        </h2>
        <p className="text-sm text-zinc-500 mt-0.5">{meta.subtitle}</p>
      </div>

      <ProgressBlock label={meta.name} summary={summary} />

      <IterationList
        iterations={iterations}
        onSelectIteration={(iter) => setActiveIterationId(iter.id)}
      />

      {activeIteration && (
        <IterationDetailModal
          iteration={activeIteration}
          contextLabel={meta.name}
          onClose={() => setActiveIterationId(null)}
          onUpdate={onUpdateIteration}
        />
      )}
    </section>
  );
}
