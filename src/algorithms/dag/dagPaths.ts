import type { CellRole, EdgeState, Graph, NodeState, Step } from '../../engine/types';
import { edgeKey, fmtAdd, fmtDist, neighbors } from '../../engine/graphUtils';

/** Código mostrado; los números de línea de los yield corresponden a este texto. */
export const dagPathsCode = `void dagShortestPaths(int s) {
  vector<int> order = topoSort();  // Kahn o DFS
  dist.assign(n, INF); par.assign(n, -1);
  dist[s] = 0;
  for (int u : order) {
    if (dist[u] == INF) continue;
    for (auto [v, w] : adj[u])
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        par[v] = u;
      }
  }
}`;

type Highlights = Record<string, CellRole>;

/** Orden topológico de Kahn (misma cola FIFO que en su página). */
function kahnOrder(graph: Graph): number[] {
  const indeg: Record<number, number> = {};
  for (const n of graph.nodes) indeg[n.id] = 0;
  for (const e of graph.edges) indeg[e.to]++;
  const queue = graph.nodes.map((n) => n.id).filter((id) => indeg[id] === 0);
  const order: number[] = [];
  while (queue.length > 0) {
    const u = queue.shift()!;
    order.push(u);
    for (const { to: v } of neighbors(graph, u)) if (--indeg[v] === 0) queue.push(v);
  }
  return order;
}

export function* dagPaths(graph: Graph, start: number): Generator<Step, void, undefined> {
  const ids = graph.nodes.map((n) => n.id);
  const col = new Map(ids.map((id, i) => [id, i] as const));
  const cell = (row: number, id: number) => `${row},${col.get(id)}`;

  const dist: Record<number, number> = {};
  const par: Record<number, number> = {};
  for (const id of ids) {
    dist[id] = Infinity;
    par[id] = -1;
  }
  const edgeStates: Record<string, EdgeState> = {};
  for (const e of graph.edges) edgeStates[edgeKey(e.from, e.to, true)] = 'default';

  const order = kahnOrder(graph);
  const done = new Set<number>();
  let cur = -1;

  const snap = (line: number, note: string, highlights: Highlights = {}): Step => {
    const nodeStates: Record<number, NodeState> = {};
    const nodeLabels: Record<number, string> = {};
    for (const id of ids) {
      nodeStates[id] =
        id === cur
          ? 'current'
          : done.has(id)
            ? 'visited'
            : Number.isFinite(dist[id])
              ? 'frontier'
              : 'default';
      if (Number.isFinite(dist[id])) nodeLabels[id] = fmtDist(dist[id]);
    }
    return {
      line,
      note,
      nodeStates,
      edgeStates: { ...edgeStates },
      nodeLabels,
      structures: [
        { name: 'Orden topológico', items: [...order] },
        { name: 'Procesados', items: ids.filter((id) => done.has(id)).sort((a, b) => order.indexOf(a) - order.indexOf(b)) },
      ],
      table: {
        title: 'Distancias y predecesores',
        rowLabels: ['dist', 'par'],
        colLabels: ids.map(String),
        cells: [ids.map((id) => fmtDist(dist[id])), ids.map((id) => (par[id] < 0 ? '–' : String(par[id])))],
        highlights,
      },
    };
  };

  yield snap(
    2,
    `Calculamos un orden topológico (aquí con Kahn): [${order.join(', ')}]. Cada vértice aparece después de todos los que tienen una arista hacia él.`,
  );

  yield snap(3, 'dist[v] = ∞ y par[v] = −1 para todo v.');
  dist[start] = 0;
  yield snap(4, `dist[${start}] = 0: el origen está a distancia 0 de sí mismo.`, { [cell(0, start)]: 'updated' });

  for (const u of order) {
    cur = u;
    yield snap(5, `Procesamos ${u}, que es el vértice nº ${order.indexOf(u) + 1} del orden. Todas las aristas que llegan a ${u} ya se relajaron.`);

    if (dist[u] === Infinity) {
      yield snap(6, `dist[${u}] = ∞: ${u} no es alcanzable desde ${start}, lo saltamos.`);
      done.add(u);
      cur = -1;
      continue;
    }

    for (const { to: v, key, weight } of neighbors(graph, u)) {
      const w = weight ?? 1;
      const previous = edgeStates[key];
      edgeStates[key] = 'active';
      const cand = dist[u] + w;
      yield snap(7, `Miramos la arista ${u}→${v} de peso ${w}.`, { [cell(0, u)]: 'source', [cell(0, v)]: 'active' });

      if (cand < dist[v]) {
        yield snap(
          8,
          `${fmtAdd(dist[u], w)} = ${cand} < dist[${v}] = ${fmtDist(dist[v])}: encontramos un camino mejor hasta ${v}.`,
          { [cell(0, v)]: 'active' },
        );
        // El predecesor anterior deja de ser arista del árbol.
        if (par[v] >= 0) edgeStates[edgeKey(par[v], v, true)] = 'default';
        dist[v] = cand;
        yield snap(9, `dist[${v}] = ${cand}.`, { [cell(0, v)]: 'updated' });
        par[v] = u;
        edgeStates[key] = 'tree';
        yield snap(10, `par[${v}] = ${u}.`, { [cell(1, v)]: 'updated' });
      } else {
        yield snap(
          8,
          `${fmtAdd(dist[u], w)} = ${cand} ≥ dist[${v}] = ${fmtDist(dist[v])}: no mejora, no cambiamos nada.`,
        );
        edgeStates[key] = previous;
      }
    }
    done.add(u);
    cur = -1;
  }

  const reached = ids.filter((id) => Number.isFinite(dist[id]));
  yield snap(
    12,
    `Terminamos. Distancias mínimas desde ${start}: ${reached.map((id) => `${id}: ${dist[id]}`).join(', ')}. Las aristas verdes forman el árbol de caminos mínimos.`,
  );
}