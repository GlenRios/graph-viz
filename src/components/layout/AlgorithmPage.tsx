import { useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { findAlgorithm } from '../../algorithms/registry';
import type { AlgorithmDef } from '../../algorithms/registry';
import { runAlgorithm } from '../../engine/runner';
import { usePlayerStore } from '../../store/playerStore';
import { CodePanel } from '../code/CodePanel';
import { GraphCanvas } from '../graph/GraphCanvas';
import { Legend } from '../graph/Legend';
import { Controls } from '../player/Controls';
import { StepInfo } from '../player/StepInfo';
import { TheoryPanel } from '../theory/TheoryPanel';
import { NotFound } from '../../pages/NotFound';

export function AlgorithmPage() {
  const { category, slug } = useParams();
  const def = findAlgorithm(category, slug);

  if (!def) return <NotFound />;

  // La key reinicia el estado interno al cambiar de algoritmo.
  return <AlgorithmView key={`${def.category}/${def.slug}`} def={def} />;
}

function AlgorithmView({ def }: { def: AlgorithmDef }) {
  const steps = useMemo(() => runAlgorithm(def.run, def.graph, def.start), [def]);
  const index = usePlayerStore((s) => s.index);

  useEffect(() => {
    usePlayerStore.getState().load(steps);
    return () => usePlayerStore.getState().pause();
  }, [steps]);

  const step = steps[Math.min(index, steps.length - 1)];

  return (
    <article>
      <header className="algo-header">
        <h1>{def.name}</h1>
        <p>{def.description}</p>
        <p className="muted">
          Complejidad: <code>{def.complexity}</code>
        </p>
      </header>

      <div className="algo-grid">
        <div className="algo-column">
          <section className="panel">
            <GraphCanvas graph={def.graph} step={step} />
            <Legend config={def.legend} />
          </section>
          <section className="panel">
            <Controls />
          </section>
        </div>

        <div className="algo-column">
          <section className="panel">
            <CodePanel code={def.code} activeLine={step?.line} />
          </section>
          <section className="panel">
            <StepInfo step={step} />
          </section>
        </div>
      </div>

      <section className="panel theory-panel">
        <TheoryPanel theory={def.theory} />
      </section>
    </article>
  );
}