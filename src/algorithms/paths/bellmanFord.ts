import type { CellRole, EdgeState, Graph, NodeState, Step } from '../../engine/types';
import { edgeKey, fmtAdd, fmtDist } from '../../engine/graphUtils';

/** Código mostrado; los números de línea de los yield corresponden a este texto. */
export const bellmanFordCode = `bool bellmanFord(int s) {
  fill(dist, dist + n, INF);
  dist[s] = 0;
  for (int i = 1; i < n; i++) {
    for (auto [u, v, w] : edges) {
      if (dist[u] < INF && dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        par[v] = u;
      }
    }
  }
  for (auto [u, v, w] : edges) {
    if (dist[u] < INF && dist[u] + w < dist[v]) {
      return false;
    }
  }
  return true;
}`;

type Highlights = Record<string, CellRole>;

interface Arc {
  u: number;
  v: number;
  w: number;
  key: string;
}

export function* bellmanFord(graph: Graph, start: number): Generator<Step, void, undefined> {
  const ids = graph.nodes.map((n) => n.id);
  const n = ids.length;
  const col = new Map(ids.map((id, i) => [id, i] as const));
  const cell = (row: number, id: number) => `${row},${col.get(id)}`;

  // En un grafo no dirigido cada arista se recorre en los dos sentidos.
  const arcs: Arc[] = graph.edges.flatMap((e) => {
    const w = e.weight ?? 1;
    const key = edgeKey(e.from, e.to, graph.directed);
    const forward: Arc = { u: e.from, v: e.to, w, key };
    return graph.directed ? [forward] : [forward, { u: e.to, v: e.from, w, key }];
  });

  const nodeStates: Record<number, NodeState> = {};
  const edgeStates: Record<string, EdgeState> = {};
  const dist: Record<number, number> = {};
  const par: Record<number, number | null> = {};
  for (const id of ids) {
    nodeStates[id] = 'default';
    dist[id] = Infinity;
    par[id] = null;
  }
  for (const e of graph.edges) edgeStates[edgeKey(e.from, e.to, graph.directed)] = 'default';

  const snap = (line: number, note: string, highlights: Highlights = {}): Step => ({
    line,
    note,
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    structures: [],
    nodeLabels: Object.fromEntries(ids.map((id) => [id, fmtDist(dist[id])])),
    table: {
      title: 'Distancias y padres',
      rowLabels: ['dist', 'padre'],
      colLabels: ids.map(String),
      cells: [
        ids.map((id) => fmtDist(dist[id])),
        ids.map((id) => (par[id] === null ? '–' : String(par[id]))),
      ],
      highlights,
    },
  });

  yield snap(2, 'Inicializamos dist[v] = ∞ para todos los vértices.');

  dist[start] = 0;
  nodeStates[start] = 'frontier';
  yield snap(3, `dist[${start}] = 0.`, { [cell(0, start)]: 'updated' });

  for (let pass = 1; pass < n; pass++) {
    yield snap(4, `Pasada ${pass} de ${n - 1}: relajamos todas las aristas.`);

    for (const { u, v, w, key } of arcs) {
      const previous = edgeStates[key];
      edgeStates[key] = 'active';
      const look: Highlights = { [cell(0, u)]: 'source', [cell(0, v)]: 'active' };
      yield snap(5, `Examinamos la arista ${u}→${v} (peso ${w}).`, look);

      if (!Number.isFinite(dist[u])) {
        yield snap(6, `dist[${u}] = ∞: todavía no se puede relajar esta arista.`, look);
        edgeStates[key] = previous;
        continue;
      }

      const candidate = dist[u] + w;
      if (candidate < dist[v]) {
        yield snap(
          6,
          `${fmtAdd(dist[u], w)} = ${candidate} < dist[${v}] = ${fmtDist(dist[v])}: hay mejora.`,
          look,
        );

        dist[v] = candidate;
        nodeStates[v] = 'current';
        yield snap(7, `Actualizamos dist[${v}] = ${candidate}.`, { [cell(0, v)]: 'updated' });

        const oldParent = par[v];
        if (oldParent !== null) edgeStates[edgeKey(oldParent, v, graph.directed)] = 'default';
        par[v] = u;
        edgeStates[key] = 'tree';
        yield snap(8, `par[${v}] = ${u}: la arista ${u}→${v} entra en el árbol de caminos.`, {
          [cell(1, v)]: 'updated',
        });
        nodeStates[v] = 'frontier';
      } else {
        yield snap(
          6,
          `${fmtAdd(dist[u], w)} = ${candidate} no mejora dist[${v}] = ${fmtDist(dist[v])}.`,
          look,
        );
        edgeStates[key] = previous;
      }
    }
  }

  yield snap(12, 'Comprobamos si alguna arista todavía se puede relajar (ciclo negativo).');

  for (const { u, v, w, key } of arcs) {
    const previous = edgeStates[key];
    edgeStates[key] = 'active';
    const look: Highlights = { [cell(0, u)]: 'source', [cell(0, v)]: 'active' };

    const candidate = Number.isFinite(dist[u]) ? dist[u] + w : Infinity;
    if (Number.isFinite(dist[u]) && candidate < dist[v]) {
      edgeStates[key] = 'discarded';
      yield snap(
        13,
        `${fmtAdd(dist[u], w)} = ${candidate} < dist[${v}] = ${fmtDist(dist[v])}: ¡todavía se puede relajar!`,
        look,
      );
      yield snap(14, 'return false: hay un ciclo negativo alcanzable desde el origen.', look);
      return;
    }
    yield snap(
      13,
      Number.isFinite(dist[u])
        ? `${fmtAdd(dist[u], w)} = ${candidate} no mejora dist[${v}] = ${fmtDist(dist[v])}.`
        : `dist[${u}] = ∞: la arista no se puede relajar.`,
      look,
    );
    edgeStates[key] = previous;
  }

  for (const id of ids) if (Number.isFinite(dist[id])) nodeStates[id] = 'visited';
  yield snap(17, 'return true: ninguna arista se puede relajar; las distancias son definitivas.');
}