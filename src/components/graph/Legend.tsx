import type { NodeState } from '../../engine/types';
import { edgeVisuals, nodeVisuals } from './visuals';

const NODE_ITEMS: { state: NodeState; label: string }[] = [
  { state: 'default', label: 'Sin visitar' },
  { state: 'frontier', label: 'En espera (cola/pila)' },
  { state: 'current', label: 'Nodo actual' },
  { state: 'visited', label: 'Procesado' },
];

export function Legend() {
  return (
    <ul className="legend" aria-label="Leyenda">
      {NODE_ITEMS.map(({ state, label }) => {
        const v = nodeVisuals[state];
        return (
          <li key={state}>
            <svg width={28} height={28} viewBox="0 0 28 28" aria-hidden="true">
              {v.ring && (
                <circle cx={14} cy={14} r={12} style={{ fill: 'none', stroke: v.ring, strokeWidth: 2 }} />
              )}
              <circle
                cx={14}
                cy={14}
                r={8}
                style={{
                  fill: v.fill,
                  stroke: v.stroke,
                  strokeWidth: v.strokeWidth,
                  strokeDasharray: v.dash,
                }}
              />
            </svg>
            {label}
          </li>
        );
      })}
      <li>
        <svg width={28} height={28} viewBox="0 0 28 28" aria-hidden="true">
          <line
            x1={2}
            y1={14}
            x2={26}
            y2={14}
            style={{ stroke: edgeVisuals.tree.stroke, strokeWidth: edgeVisuals.tree.strokeWidth }}
          />
        </svg>
        Arista del árbol
      </li>
      <li>
        <svg width={28} height={28} viewBox="0 0 28 28" aria-hidden="true">
          <line
            x1={2}
            y1={14}
            x2={26}
            y2={14}
            style={{
              stroke: edgeVisuals.discarded.stroke,
              strokeWidth: edgeVisuals.discarded.strokeWidth,
              strokeDasharray: edgeVisuals.discarded.dash,
            }}
          />
        </svg>
        Arista descartada
      </li>
    </ul>
  );
}