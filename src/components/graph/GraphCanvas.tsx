import { useMemo } from 'react';
import type { Graph, GraphNode, Step } from '../../engine/types';
import { edgeKey } from '../../engine/graphUtils';
import { FOCUS_RING, edgeVisuals, nodeVisuals } from './visuals';

const NODE_RADIUS = 20;
const ARROW_SIZE = 10;
const LABEL_OFFSET = 12;
const TRANSITION = 'fill 0.3s, stroke 0.3s, stroke-width 0.3s';

/** Direcciones candidatas para la etiqueta de un nodo (cada 22,5°), con la de arriba primero. */
const LABEL_ANGLES = [-90, -67.5, -112.5, -45, -135, -22.5, -157.5, 0, 180, 22.5, 157.5, 45, 135, 67.5, 112.5, 90].map(
  (deg) => (deg * Math.PI) / 180,
);
/** Huecos entre el borde del nodo y el de la etiqueta, del más pegado al más holgado. */
const LABEL_GAPS = [3, 12];

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

const boxHits = (a: Box, b: Box) => Math.abs(a.x - b.x) * 2 < a.w + b.w && Math.abs(a.y - b.y) * 2 < a.h + b.h;

/**
 * Coloca cada etiqueta de nodo donde menos estorbe: lejos de las aristas incidentes y sin tapar
 * otros nodos, aristas ni etiquetas ya colocadas. Si hay varias posiciones libres gana la más cercana
 * a la dirección preferida (arriba).
 */
function placeLabels(
  graph: Graph,
  nodeById: Map<number, GraphNode>,
  labels: Record<number, string> | undefined,
): Map<number, { x: number; y: number }> {
  const out = new Map<number, { x: number; y: number }>();
  if (!labels) return out;
  const placed: Box[] = [];
  for (const node of graph.nodes) {
    const text = labels[node.id];
    if (text === undefined) continue;
    const w = 9 * text.length + 8;
    const h = 20;
    const incident: number[] = [];
    for (const e of graph.edges) {
      const other = e.from === node.id ? nodeById.get(e.to) : e.to === node.id ? nodeById.get(e.from) : undefined;
      if (other) incident.push(Math.atan2(other.y - node.y, other.x - node.x));
    }
    let best = { x: node.x, y: node.y - NODE_RADIUS - 14 };
    let bestCost = Infinity;
    let order = 0;
    for (const gap of LABEL_GAPS) {
      for (const angle of LABEL_ANGLES) {
        // centro de la etiqueta: el rectángulo queda a `gap` píxeles del círculo en esa dirección
        const dist = NODE_RADIUS + gap + (w / 2) * Math.abs(Math.cos(angle)) + (h / 2) * Math.abs(Math.sin(angle));
        const box: Box = { x: node.x + Math.cos(angle) * dist, y: node.y + Math.sin(angle) * dist, w, h };
        let overlaps = 0;
        for (const other of graph.nodes) {
          // distancia del centro del nodo al rectángulo
          const dx = Math.max(Math.abs(other.x - box.x) - w / 2, 0);
          const dy = Math.max(Math.abs(other.y - box.y) - h / 2, 0);
          if (Math.hypot(dx, dy) < NODE_RADIUS + 3) overlaps++;
        }
        for (const e of graph.edges) {
          const a = nodeById.get(e.from);
          const b = nodeById.get(e.to);
          if (!a || !b) continue;
          const len = Math.hypot(b.x - a.x, b.y - a.y);
          const samples = Math.max(2, Math.ceil(len / 6));
          for (let i = 0; i <= samples; i++) {
            const px = a.x + ((b.x - a.x) * i) / samples;
            const py = a.y + ((b.y - a.y) * i) / samples;
            if (Math.abs(px - box.x) < w / 2 + 2 && Math.abs(py - box.y) < h / 2 + 2) {
              overlaps++;
              break;
            }
          }
        }
        for (const p of placed) if (boxHits(box, p)) overlaps++;
        // la etiqueta debe quedar más cerca de su nodo que de cualquier otro
        let ambiguity = 0;
        const own = Math.hypot(node.x - box.x, node.y - box.y);
        for (const other of graph.nodes) {
          if (other.id !== node.id && Math.hypot(other.x - box.x, other.y - box.y) < own + 10) ambiguity++;
        }
        let near = Math.PI;
        for (const ia of incident) {
          let diff = Math.abs(angle - ia) % (2 * Math.PI);
          if (diff > Math.PI) diff = 2 * Math.PI - diff;
          near = Math.min(near, diff);
        }
        const cost = overlaps * 1000 + ambiguity * 40 + (Math.PI - near) * 2 + order * 0.01;
        order++;
        if (cost < bestCost) {
          bestCost = cost;
          best = { x: box.x, y: box.y };
        }
      }
    }
    out.set(node.id, best);
    placed.push({ x: best.x, y: best.y, w, h });
  }
  return out;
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
  const labelPos = useMemo(
    () => placeLabels(graph, nodeById, step?.nodeLabels),
    [graph, nodeById, step?.nodeLabels],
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
        const pos = labelPos.get(n.id);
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
            {label !== undefined && pos && (
              <text
                x={pos.x}
                y={pos.y}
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
