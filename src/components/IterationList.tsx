import type { Iteration } from '../types/tracker';
import { IterationRow } from './IterationRow';

interface IterationListProps {
  iterations: Iteration[];
  onSelectIteration: (iteration: Iteration) => void;
}

export function IterationList({
  iterations,
  onSelectIteration,
}: IterationListProps) {
  return (
    <div className="space-y-2" role="list" aria-label="Iterations">
      {iterations.map((iteration) => (
        <div key={iteration.id} role="listitem">
          <IterationRow iteration={iteration} onSelect={onSelectIteration} />
        </div>
      ))}
    </div>
  );
}
