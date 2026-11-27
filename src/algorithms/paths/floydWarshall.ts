import type { CellRole, EdgeState, Graph, NodeState, Step } from '../../engine/types';
import { edgeKey, fmtAdd, fmtDist } from '../../engine/graphUtils';

/** Código mostrado; los números de línea de los yield corresponden a este texto. */
export const floydWarshallCode = `void floydWarshall() {
  for (int k = 0; k < n; k++) {
    for (int i = 0; i < n; i++) {
      for (int j = 0; j < n; j++) {
        if (d[i][k] < INF && d[k][j] < INF &&
            d[i][k] + d[k][j] < d[i][j]) {
          d[i][j] = d[i][k] + d[k][j];
        }
      }
    }
  }
}`;

export function* floydWarshall(graph: Graph): Generator<Step, void, undefined> {
  const ids = graph.nodes.map((n) => n.id);
  const n = ids.length;
  const index = new Map(ids.map((id, i) => [id, i] as const));

  // Matriz inicial: 0 en la diagonal, peso mínimo de la arista si existe, ∞ en otro caso.
  const d: number[][] = ids.map((_, i) => ids.map((__, j) => (i === j ? 0 : Infinity)));
  for (const e of graph.edges) {
    const a = index.get(e.from)!;
    const b = index.get(e.to)!;
    const w = e.weight ?? 1;
    if (a === b) continue;
    d[a][b] = Math.min(d[a][b], w);
    if (!graph.directed) d[b][a] = Math.min(d[b][a], w);
  }

  const edgeStates: Record<string, EdgeState> = {};
  for (const e of graph.edges) edgeStates[edgeKey(e.from, e.to, graph.directed)] = 'default';

  const snap = (
    line: number,
    note: string,
    focus: { k?: number; i?: number; j?: number } = {},
    highlights: Record<string, CellRole> = {},
  ): Step => {
    const nodeStates: Record<number, NodeState> = {};
    for (const id of ids) nodeStates[id] = 'default';
    if (focus.i !== undefined) nodeStates[ids[focus.i]] = 'frontier';
    if (focus.j !== undefined) nodeStates[ids[focus.j]] = 'frontier';
    if (focus.k !== undefined) nodeStates[ids[focus.k]] = 'current';
    return {
      line,
      note,
      nodeStates,
      edgeStates: { ...edgeStates },
      structures: [],
      table: {
        title: 'Matriz d[i][j]: distancia de i a j',
        rowLabels: ids.map(String),
        colLabels: ids.map(String),
        cells: d.map((row) => row.map(fmtDist)),
        highlights,
      },
    };
  };

  yield snap(
    1,
    'Matriz inicial: 0 en la diagonal, el peso de la arista i→j si existe y ∞ en otro caso.',
  );

  for (let k = 0; k < n; k++) {
    yield snap(2, `k = ${k}: ahora los caminos pueden pasar por el vértice ${ids[k]}.`, { k });

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const focus = { k, i, j };
        const base: Record<string, CellRole> = {
          [`${i},${k}`]: 'source',
          [`${k},${j}`]: 'source',
        };
        const a = d[i][k];
        const b = d[k][j];
        const who = `d[${i}][${k}] + d[${k}][${j}]`;

        if (!Number.isFinite(a) || !Number.isFinite(b)) {
          yield snap(
            5,
            `${who}: no hay camino ${i}→${k} o ${k}→${j} (∞), así que no se puede mejorar d[${i}][${j}].`,
            focus,
            { ...base, [`${i},${j}`]: 'active' },
          );
        } else if (a + b < d[i][j]) {
          const old = d[i][j];
          d[i][j] = a + b;
          yield snap(
            7,
            `${who} = ${fmtAdd(a, b)} = ${a + b} < d[${i}][${j}] = ${fmtDist(old)}: actualizamos d[${i}][${j}].`,
            focus,
            { ...base, [`${i},${j}`]: 'updated' },
          );
        } else {
          yield snap(
            6,
            `${who} = ${fmtAdd(a, b)} = ${a + b} no mejora d[${i}][${j}] = ${fmtDist(d[i][j])}.`,
            focus,
            { ...base, [`${i},${j}`]: 'active' },
          );
        }
      }
    }
  }

  yield snap(12, 'Floyd–Warshall terminó: d[i][j] es la distancia mínima de i a j.');
}