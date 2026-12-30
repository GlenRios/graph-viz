import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motivations } from '../../algorithms/motivation';
import { problems } from '../../problems';
import { findAlgorithm } from '../../algorithms/registry';
import type { AlgorithmDef, Example } from '../../algorithms/registry';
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
  const [exampleIndex, setExampleIndex] = useState(0);
  // Sin ejemplos propios, el único ejemplo es el grafo por defecto del algoritmo.
  const example: Pick<Example, 'graph' | 'start' | 'caption'> = def.examples?.[exampleIndex] ?? {
    graph: def.graph,
    start: def.start,
  };
  const steps = useMemo(
    () => runAlgorithm(def.run, example.graph, example.start),
    [def, example.graph, example.start],
  );
  const index = usePlayerStore((s) => s.index);
  const motivation = motivations[def.slug];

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
        {problems[def.slug] && (
          <p>
            <Link to={`/${def.category}/${def.slug}/problemas`} className="problems-link">
              Problemas resueltos con este algoritmo →
            </Link>
          </p>
        )}
      </header>

      {motivation && (
        <section className="panel motivation" aria-labelledby="motivation-title">
          <h2 id="motivation-title">Por qué surge y qué problema resuelve</h2>
          <div className="motivation-grid">
            <div className="motivation-item">
              <h3>El problema</h3>
              <p>{motivation.problem}</p>
            </div>
            <div className="motivation-item">
              <h3>Un caso real</h3>
              <p>{motivation.example}</p>
            </div>
            {motivation.history && (
              <div className="motivation-item">
                <h3>Historia</h3>
                <p>{motivation.history}</p>
              </div>
            )}
          </div>
        </section>
      )}

      {def.examples && def.examples.length > 1 && (
        <div className="example-picker" role="group" aria-label="Ejemplo">
          <span className="muted">Ejemplo:</span>
          {def.examples.map((ex, i) => (
            <button
              key={ex.label}
              onClick={() => setExampleIndex(i)}
              aria-pressed={i === exampleIndex}
              className={i === exampleIndex ? 'selected' : undefined}
            >
              {ex.label}
            </button>
          ))}
        </div>
      )}
      {example.caption && <p className="example-caption">{example.caption}</p>}

      <div className="algo-grid">
        <div className="algo-column">
          <section className="panel">
            <GraphCanvas graph={example.graph} step={step} />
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
