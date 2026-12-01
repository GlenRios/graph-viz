import { useMemo } from 'react';
import type { Graph, GraphNode, Step } from '../../engine/types';
import { edgeKey } from '../../engine/graphUtils';
import { FOCUS_RING, edgeVisuals, nodeVisuals } from './visuals';

const NODE_RADIUS = 20;
const ARROW_SIZE = 10;
const LABEL_OFFSET = 12;
const LABEL_DISTANCE = NODE_RADIUS + 18;
const TRANSITION = 'fill 0.3s, stroke 0.3s, stroke-width 0.3s';

/** Direcciones candidatas para la etiqueta de un nodo, en orden de preferencia (arriba primero). */
const LABEL_CANDIDATES = [-90, -45, -135, 0, 180, 45, 135, 90].map((deg) => (deg * Math.PI) / 180);

/** Elige la dirección más alejada de las aristas que inciden en el nodo. */
function labelAngle(graph: Graph, node: GraphNode, nodeById: Map<number, GraphNode>): number {
  const incident: number[] = [];
  for (const e of graph.edges) {
    const other =
      e.from === node.id ? nodeById.get(e.to) : e.to === node.id ? nodeById.get(e.from) : undefined;
    if (other) incident.push(Math.atan2(other.y - node.y, other.x - node.x));
  }

  let best = LABEL_CANDIDATES[0];
  let bestScore = -1;
  for (const candidate of LABEL_CANDIDATES) {
    let score = Math.PI;
    for (const angle of incident) {
      let diff = Math.abs(candidate - angle) % (2 * Math.PI);
      if (diff > Math.PI) diff = 2 * Math.PI - diff;
      score = Math.min(score, diff);
    }
    if (score > bestScore + 1e-9) {
      bestScore = score;
      best = candidate;
    }
  }
  return best;
}

/** Contorno del color de fondo para que el texto se lea sobre las líneas. */
const HALO = {
  stroke: 'var(--surface)',
  strokeWidth: 4,
  paintOrder: 'stroke',
} as const;

interface GraphCanvasProps {
  graph: Graph;
  step?: Step;
}

export function GraphCanvas({ graph: baseGraph, step }: GraphCanvasProps) {
  // Un paso puede traer su propio grafo (transpuesto, condensación...).
  const graph = step?.graph ?? baseGraph;
  const nodeById = useMemo(() => new Map(graph.nodes.map((n) => [n.id, n])), [graph]);
  const labelAngles = useMemo(
    () => new Map(graph.nodes.map((n) => [n.id, labelAngle(graph, n, nodeById)])),
    [graph, nodeById],
  );

  return (
    <svg
      className="graph-canvas"
      viewBox="0 0 600 400"
      role="img"
      aria-label="Visualización del grafo"
    >
      {graph.edges.map((e) => {
        const a = nodeById.get(e.from);
        const b = nodeById.get(e.to);
        if (!a || !b) return null;

        const key = edgeKey(e.from, e.to, graph.directed);
        const visual = edgeVisuals[step?.edgeStates[key] ?? 'default'];

        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len;
        const uy = dy / len;

        // En grafos dirigidos la línea termina en el borde del nodo destino.
        const endX = graph.directed ? b.x - ux * NODE_RADIUS : b.x;
        const endY = graph.directed ? b.y - uy * NODE_RADIUS : b.y;

        const baseX = endX - ux * ARROW_SIZE;
        const baseY = endY - uy * ARROW_SIZE;
        const arrow = `${endX},${endY} ${baseX - (uy * ARROW_SIZE) / 2},${baseY + (ux * ARROW_SIZE) / 2} ${baseX + (uy * ARROW_SIZE) / 2},${baseY - (ux * ARROW_SIZE) / 2}`;

        // El peso se coloca junto a la arista, desplazado en perpendicular (hacia arriba si se puede).
        let nx = -uy;
        let ny = ux;
        if (ny > 0) {
          nx = -nx;
          ny = -ny;
        }
        const labelX = (a.x + b.x) / 2 + nx * LABEL_OFFSET;
        const labelY = (a.y + b.y) / 2 + ny * LABEL_OFFSET;

        return (
          <g key={key}>
            <line
              x1={a.x}
              y1={a.y}
              x2={endX}
              y2={endY}
              style={{
                stroke: visual.stroke,
                strokeWidth: visual.strokeWidth,
                strokeDasharray: visual.dash,
                transition: TRANSITION,
              }}
            />
            {graph.directed && (
              <polygon points={arrow} style={{ fill: visual.stroke, transition: TRANSITION }} />
            )}
            {(step?.edgeLabels?.[key] ?? e.weight) !== undefined && (
              <text
                x={labelX}
                y={labelY}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={14}
                style={{ fill: 'var(--text-muted)', ...HALO }}
              >
                {step?.edgeLabels?.[key] ?? e.weight}
              </text>
            )}
          </g>
        );
      })}

      {graph.nodes.map((n) => {
        const visual = nodeVisuals[step?.nodeStates[n.id] ?? 'default'];
        const label = step?.nodeLabels?.[n.id];
        const angle = labelAngles.get(n.id) ?? -Math.PI / 2;
        const ring = visual.ring ?? (step?.focus?.includes(n.id) ? FOCUS_RING : undefined);
        return (
          <g key={n.id}>
            {ring && (
              <circle
                cx={n.x}
                cy={n.y}
                r={NODE_RADIUS + 7}
                style={{ fill: 'none', stroke: ring, strokeWidth: 3 }}
              />
            )}
            <circle
              cx={n.x}
              cy={n.y}
              r={NODE_RADIUS}
              style={{
                fill: visual.fill,
                stroke: visual.stroke,
                strokeWidth: visual.strokeWidth,
                strokeDasharray: visual.dash,
                transition: TRANSITION,
              }}
            />
            <text
              x={n.x}
              y={n.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={(n.label ?? '').length > 2 ? 14 : 16}
              fontWeight={600}
              style={{ fill: visual.text, userSelect: 'none' }}
            >
              {n.label ?? n.id}
            </text>
            {label !== undefined && (
              <text
                x={n.x + Math.cos(angle) * LABEL_DISTANCE}
                y={n.y + Math.sin(angle) * LABEL_DISTANCE}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={14}
                fontWeight={700}
                style={{ fill: 'var(--accent)', userSelect: 'none', ...HALO }}
              >
                {label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
