import type { CellRole, EdgeState, Graph, NodeState, Step } from '../../engine/types';
import { edgeKey, neighbors } from '../../engine/graphUtils';

/** Código mostrado; los números de línea de los yield corresponden a este texto. */
export const kahnCode = `vector<int> kahn() {
  vector<int> indeg(n, 0), order;
  for (int u = 0; u < n; u++)
    for (int v : adj[u]) indeg[v]++;
  queue<int> q;
  for (int u = 0; u < n; u++)
    if (indeg[u] == 0) q.push(u);
  while (!q.empty()) {
    int u = q.front(); q.pop();
    order.push_back(u);
    for (int v : adj[u])
      if (--indeg[v] == 0) q.push(v);
  }
  return order;  // order.size() < n  =>  hay un ciclo
}`;

type Highlights = Record<string, CellRole>;

export function* kahn(graph: Graph): Generator<Step, void, undefined> {
  const ids = graph.nodes.map((n) => n.id);
  const col = new Map(ids.map((id, i) => [id, i] as const));
  const cell = (row: number, id: number) => `${row},${col.get(id)}`;

  const indeg: Record<number, number> = {};
  for (const id of ids) indeg[id] = 0;
  const edgeStates: Record<string, EdgeState> = {};
  for (const e of graph.edges) edgeStates[edgeKey(e.from, e.to, true)] = 'default';

  const queue: number[] = [];
  const order: number[] = [];
  const pos: Record<number, number> = {};
  let cur = -1;
  let failed = false;

  const snap = (line: number, note: string, highlights: Highlights = {}): Step => {
    const nodeStates: Record<number, NodeState> = {};
    const nodeLabels: Record<number, string> = {};
    for (const id of ids) {
      const inOrder = pos[id] !== undefined;
      nodeStates[id] =
        id === cur
          ? 'current'
          : queue.includes(id)
            ? 'frontier'
            : inOrder
              ? 'visited'
              : failed
                ? 'discarded'
                : 'default';
      nodeLabels[id] = inOrder ? `#${pos[id]}` : String(indeg[id]);
    }
    return {
      line,
      note,
      nodeStates,
      edgeStates: { ...edgeStates },
      nodeLabels,
      structures: [
        { name: 'Cola q (frente → fondo)', items: [...queue] },
        { name: 'order', items: [...order] },
      ],
      table: {
        title: 'Grado de entrada y posición en el orden',
        rowLabels: ['indeg', 'pos'],
        colLabels: ids.map(String),
        cells: [
          ids.map((id) => String(indeg[id])),
          ids.map((id) => (pos[id] === undefined ? '–' : String(pos[id]))),
        ],
        highlights,
      },
    };
  };

  for (const e of graph.edges) indeg[e.to]++;
  yield snap(
    4,
    'Calculamos indeg[v], el número de aristas que llegan a cada vértice v. La etiqueta de cada vértice es su grado de entrada pendiente.',
    Object.fromEntries(ids.map((id) => [cell(0, id), 'updated' as CellRole])),
  );

  for (const u of ids) {
    if (indeg[u] !== 0) continue;
    queue.push(u);
    yield snap(7, `indeg[${u}] = 0: ningún vértice debe ir antes que ${u}, así que entra en la cola.`, {
      [cell(0, u)]: 'updated',
    });
  }
  if (queue.length === 0) {
    yield snap(7, 'Todos los vértices tienen indeg > 0: la cola queda vacía. Cada vértice espera a otro, así que hay un ciclo.');
  }

  while (queue.length > 0) {
    const u = queue.shift()!;
    cur = u;
    yield snap(9, `Sacamos ${u} de la cola.`);

    order.push(u);
    pos[u] = order.length;
    yield snap(10, `order.push_back(${u}): ${u} ocupa la posición ${pos[u]} del orden.`, {
      [cell(1, u)]: 'updated',
    });

    for (const { to: v, key } of neighbors(graph, u)) {
      edgeStates[key] = 'active';
      yield snap(11, `Miramos la arista ${u}→${v}.`, { [cell(0, v)]: 'active' });

      const before = indeg[v];
      indeg[v]--;
      edgeStates[key] = 'discarded';
      if (indeg[v] === 0) {
        queue.push(v);
        yield snap(
          12,
          `indeg[${v}]: ${before} → 0. Quitamos la arista ${u}→${v}; ya salieron todos los que debían ir antes que ${v}, así que entra en la cola.`,
          { [cell(0, v)]: 'updated' },
        );
      } else {
        yield snap(
          12,
          `indeg[${v}]: ${before} → ${indeg[v]}. Quitamos la arista ${u}→${v}; ${v} todavía espera a otros vértices.`,
          { [cell(0, v)]: 'updated' },
        );
      }
    }
    cur = -1;
  }

  const n = ids.length;
  if (order.length === n) {
    yield snap(14, `order.size() = ${n} = n: orden topológico completo, [${order.join(', ')}]. El grafo no tiene ciclos.`);
  } else {
    failed = true;
    const left = ids.filter((id) => pos[id] === undefined);
    yield snap(
      14,
      `order.size() = ${order.length} < ${n}: la cola se vació con vértices sin sacar. Hay un ciclo. Quedan {${left.join(', ')}}: cada uno tiene indeg > 0, es decir, espera a otro de ellos.`,
    );
  }
}