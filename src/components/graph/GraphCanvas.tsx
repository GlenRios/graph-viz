import type { Graph, Step } from '../../engine/types';
import { edgeKey } from '../../engine/graphUtils';
import { edgeVisuals, nodeVisuals } from './visuals';

const NODE_RADIUS = 20;
const ARROW_SIZE = 10;
const TRANSITION = 'fill 0.3s, stroke 0.3s, stroke-width 0.3s';

interface GraphCanvasProps {
  graph: Graph;
  step?: Step;
}

export function GraphCanvas({ graph, step }: GraphCanvasProps) {
  const nodeById = new Map(graph.nodes.map((n) => [n.id, n]));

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
            {e.weight !== undefined && (
              <text
                x={(a.x + b.x) / 2}
                y={(a.y + b.y) / 2 - 8}
                textAnchor="middle"
                fontSize={14}
                style={{ fill: 'var(--text-muted)' }}
              >
                {e.weight}
              </text>
            )}
          </g>
        );
      })}

      {graph.nodes.map((n) => {
        const visual = nodeVisuals[step?.nodeStates[n.id] ?? 'default'];
        return (
          <g key={n.id}>
            {visual.ring && (
              <circle
                cx={n.x}
                cy={n.y}
                r={NODE_RADIUS + 7}
                style={{ fill: 'none', stroke: visual.ring, strokeWidth: 3 }}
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
              fontSize={16}
              fontWeight={600}
              style={{ fill: visual.text, userSelect: 'none' }}
            >
              {n.id}
            </text>
          </g>
        );
      })}
    </svg>
  );
}