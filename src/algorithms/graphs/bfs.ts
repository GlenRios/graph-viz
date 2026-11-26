import type { EdgeState, Graph, NodeState, Step } from '../../engine/types';
import { edgeKey, neighbors } from '../../engine/graphUtils';

/** Código mostrado; los números de línea de los yield corresponden a este texto. */
export const bfsCode = `void bfs(int s) {
  queue<int> q;
  vis[s] = true;
  q.push(s);
  while (!q.empty()) {
    int u = q.front(); q.pop();
    for (int v : adj[u]) {
      if (!vis[v]) {
        vis[v] = true;
        q.push(v);
      }
    }
  }
}`;

export function* bfs(graph: Graph, start: number): Generator<Step, void, undefined> {
  const nodeStates: Record<number, NodeState> = {};
  const edgeStates: Record<string, EdgeState> = {};
  for (const n of graph.nodes) nodeStates[n.id] = 'default';
  for (const e of graph.edges) edgeStates[edgeKey(e.from, e.to, graph.directed)] = 'default';

  const vis = new Set<number>();
  const queue: number[] = [];

  const snap = (line: number, note: string): Step => ({
    line,
    note,
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    structures: [{ name: 'Cola', items: [...queue] }],
  });

  yield snap(2, 'Creamos la cola vacía.');

  vis.add(start);
  nodeStates[start] = 'frontier';
  yield snap(3, `Marcamos ${start} como visitado.`);

  queue.push(start);
  yield snap(4, `Encolamos ${start}.`);

  while (true) {
    if (queue.length === 0) {
      yield snap(5, 'La cola está vacía: el recorrido termina.');
      break;
    }
    yield snap(5, 'La cola no está vacía: seguimos.');

    const u = queue.shift()!;
    nodeStates[u] = 'current';
    yield snap(6, `Sacamos ${u} de la cola; es el nodo actual.`);

    for (const { to: v, key } of neighbors(graph, u)) {
      const previous = edgeStates[key];
      edgeStates[key] = 'active';
      yield snap(7, `Miramos el vecino ${v} de ${u}.`);

      if (vis.has(v)) {
        edgeStates[key] = previous === 'tree' ? 'tree' : 'discarded';
        yield snap(8, `${v} ya estaba visitado: ignoramos esta arista.`);
      } else {
        yield snap(8, `${v} no estaba visitado.`);

        vis.add(v);
        nodeStates[v] = 'frontier';
        edgeStates[key] = 'tree';
        yield snap(9, `Marcamos ${v} como visitado (la arista ${u}-${v} entra en el árbol BFS).`);

        queue.push(v);
        yield snap(10, `Encolamos ${v}.`);
      }
    }

    nodeStates[u] = 'visited';
    yield snap(13, `Terminamos con ${u}: ya procesamos todos sus vecinos.`);
  }

  yield snap(14, 'BFS terminó.');
}