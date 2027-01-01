import type { Step } from '../../engine/types';
import { TablePanel } from './TablePanel';

interface StepInfoProps {
  step?: Step;
}

export function StepInfo({ step }: StepInfoProps) {
  if (!step) {
    return <p className="muted">Sin pasos que mostrar.</p>;
  }

  return (
    <div className="step-info">
      <p>{step.note}</p>
      {step.structures.map((s) => (
        <div className="structure" key={s.name}>
          <span className="structure-name">{s.name}:</span>
          {s.items.length === 0 ? (
            <span className="muted">vacía</span>
          ) : (
            s.items.map((item, i) => (
              <span className="chip" key={`${i}-${item}`}>
                {item}
              </span>
            ))
          )}
        </div>
      ))}
      {step.table && <TablePanel table={step.table} />}
    </div>
  );
}
