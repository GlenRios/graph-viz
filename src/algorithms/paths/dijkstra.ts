import type { CellRole, EdgeState, Graph, NodeState, Step } from '../../engine/types';
import { edgeKey, fmtDist, neighbors } from '../../engine/graphUtils';

/** Código mostrado; los números de línea de los yield corresponden a este texto. */
export const dijkstraCode = `void dijkstra(int s) {
  fill(dist, dist + n, INF);
  dist[s] = 0;
  priority_queue<P, vector<P>, greater<P>> pq;
  pq.push({0, s});
  while (!pq.empty()) {
    auto [d, u] = pq.top(); pq.pop();
    if (d > dist[u]) continue;
    for (auto [v, w] : adj[u]) {
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        par[v] = u;
        pq.push({dist[v], v});
      }
    }
  }
}`;

type Highlights = Record<string, CellRole>;

export function* dijkstra(graph: Graph, start: number): Generator<Step, void, undefined> {
  const ids = graph.nodes.map((n) => n.id);
  const col = new Map(ids.map((id, i) => [id, i] as const));
  const cell = (row: number, id: number) => `${row},${col.get(id)}`;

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

  // Entradas (clave, vértice); se mantienen ordenadas para mostrar el orden de extracción.
  const pq: [number, number][] = [];
  const byKey = (a: [number, number], b: [number, number]) => a[0] - b[0] || a[1] - b[1];

  const snap = (line: number, note: string, highlights: Highlights = {}): Step => ({
    line,
    note,
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    structures: [
      { name: 'Cola de prioridad (mín. primero)', items: pq.map(([d, v]) => `(${d}, ${v})`) },
    ],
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

  yield snap(4, 'Creamos la cola de prioridad (se extrae primero la clave menor).');

  pq.push([0, start]);
  yield snap(5, `Insertamos (0, ${start}) en la cola.`);

  while (true) {
    if (pq.length === 0) {
      yield snap(6, 'La cola está vacía: terminamos.');
      break;
    }
    yield snap(6, 'La cola no está vacía: seguimos.');

    const [d, u] = pq.shift()!;
    const stale = d > dist[u];
    if (!stale) nodeStates[u] = 'current';
    yield snap(7, `Extraemos (${d}, ${u}) de la cola.`);

    if (stale) {
      yield snap(
        8,
        `${d} > dist[${u}] = ${fmtDist(dist[u])}: es una entrada obsoleta y la ignoramos.`,
      );
      continue;
    }
    yield snap(8, `${d} = dist[${u}]: la entrada es válida; procesamos ${u}.`);

    for (const { to: v, key, weight } of neighbors(graph, u)) {
      const w = weight ?? 1;
      const previous = edgeStates[key];
      edgeStates[key] = 'active';
      const look: Highlights = { [cell(0, u)]: 'source', [cell(0, v)]: 'active' };
      yield snap(9, `Miramos la arista ${u}-${v} (peso ${w}).`, look);

      const candidate = dist[u] + w;
      if (candidate < dist[v]) {
        yield snap(
          10,
          `${dist[u]} + ${w} = ${candidate} < dist[${v}] = ${fmtDist(dist[v])}: hay mejora.`,
          look,
        );

        dist[v] = candidate;
        if (nodeStates[v] === 'default') nodeStates[v] = 'frontier';
        yield snap(11, `Actualizamos dist[${v}] = ${candidate}.`, { [cell(0, v)]: 'updated' });

        const oldParent = par[v];
        if (oldParent !== null) edgeStates[edgeKey(oldParent, v, graph.directed)] = 'default';
        par[v] = u;
        edgeStates[key] = 'tree';
        yield snap(12, `par[${v}] = ${u}: la arista ${u}-${v} entra en el árbol de caminos.`, {
          [cell(1, v)]: 'updated',
        });

        pq.push([candidate, v]);
        pq.sort(byKey);
        yield snap(13, `Insertamos (${candidate}, ${v}) en la cola.`);
      } else {
        yield snap(
          10,
          `${dist[u]} + ${w} = ${candidate} no mejora dist[${v}] = ${fmtDist(dist[v])}.`,
          look,
        );
        edgeStates[key] = previous;
      }
    }

    nodeStates[u] = 'visited';
    yield snap(16, `Terminamos con ${u}: su distancia ${dist[u]} es definitiva.`);
  }

  yield snap(17, 'Dijkstra terminó.');
}