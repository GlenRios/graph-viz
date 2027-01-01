import { Link, useParams } from 'react-router-dom';
import { findAlgorithm } from '../../algorithms/registry';
import { problems } from '../../problems';
import type { Problem } from '../../problems/types';
import { NotFound } from '../../pages/NotFound';
import { CodePanel } from '../code/CodePanel';
import { Item } from '../theory/TheoryPanel';
import { MathText } from '../theory/MathText';

export function ProblemsPage() {
  const { category, slug } = useParams();
  const def = findAlgorithm(category, slug);
  const list = def ? problems[def.slug] : undefined;

  if (!def || !list) return <NotFound />;

  return (
    <article>
      <header className="algo-header">
        <p className="muted">
          <Link to={`/${def.category}/${def.slug}`}>← {def.name}</Link>
        </p>
        <h1>Problemas resueltos: {def.name}</h1>
        <p>
          Aplicación del algoritmo a un problema completo: enunciado, ejemplo resuelto a mano,
          código en C++, demostración de correctitud y cotas.
        </p>
      </header>
      {list.map((problem) => (
        <ProblemView key={problem.id} problem={problem} />
      ))}
    </article>
  );
}

function Paragraphs({ body }: { body: string[] }) {
  return (
    <>
      {body.map((p, i) => (
        <p key={i}>
          <MathText text={p} />
        </p>
      ))}
    </>
  );
}

function ProblemView({ problem }: { problem: Problem }) {
  return (
    <section className="panel problem">
      <h2>{problem.title}</h2>

      <div className="problem-block">
        <h3>Enunciado</h3>
        <Paragraphs body={problem.statement} />
      </div>

      <div className="problem-io">
        <div className="problem-block">
          <h3>Entrada</h3>
          <Paragraphs body={problem.input} />
        </div>
        <div className="problem-block">
          <h3>Salida</h3>
          <Paragraphs body={problem.output} />
        </div>
      </div>

      <div className="problem-block">
        <h3>Restricciones</h3>
        <ul>
          {problem.constraints.map((c, i) => (
            <li key={i}>
              <MathText text={c} />
            </li>
          ))}
        </ul>
      </div>

      <div className="problem-block">
        <h3>{problem.samples.length > 1 ? 'Ejemplos resueltos' : 'Ejemplo resuelto'}</h3>
        {problem.samples.map((sample, i) => (
          <div className="problem-sample" key={i}>
            <div className="problem-sample-io">
              <div>
                <p className="muted">Entrada</p>
                <pre>{sample.input}</pre>
              </div>
              <div>
                <p className="muted">Salida</p>
                <pre>{sample.output}</pre>
              </div>
            </div>
            <Paragraphs body={sample.explanation} />
          </div>
        ))}
      </div>

      <div className="problem-block">
        <h3>Idea de la solución</h3>
        {problem.idea.map((item, i) => (
          <Item key={i} item={item} />
        ))}
      </div>

      <div className="problem-block">
        <h3>Código</h3>
        <CodePanel code={problem.code.replace(/\n$/, '')} />
      </div>

      <div className="problem-block">
        <h3>Correctitud</h3>
        {problem.correctness.map((item, i) => (
          <Item key={i} item={item} />
        ))}
      </div>

      <div className="problem-block">
        <h3>Cotas</h3>
        {problem.bounds.map((item, i) => (
          <Item key={i} item={item} />
        ))}
      </div>

      {problem.links && problem.links.length > 0 && (
        <div className="problem-block">
          <h3>Para practicar</h3>
          <p className="muted">
            Problemas de Codeforces que se resuelven con este algoritmo o con una variante suya; no son los enunciados de arriba.
          </p>
          <ul>
            {problem.links.map((l) => (
              <li key={l.url}>
                <a href={l.url} target="_blank" rel="noreferrer">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
