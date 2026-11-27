import type { CellRole, EdgeState, Graph, NodeState, Step } from '../../engine/types';
import { edgeKey, fmtDist, neighbors } from '../../engine/graphUtils';

/** Código mostrado; los números de línea de los yield corresponden a este texto. */
export const primCode = `int prim(int s) {
  fill(key, key + n, INF);
  fill(inTree, inTree + n, false);
  key[s] = 0;
  priority_queue<P, vector<P>, greater<P>> pq;
  pq.push({0, s});
  int total = 0;
  while (!pq.empty()) {
    auto [k, u] = pq.top(); pq.pop();
    if (inTree[u]) continue;
    inTree[u] = true;
    total += k;
    for (auto [v, w] : adj[u]) {
      if (!inTree[v] && w < key[v]) {
        key[v] = w;
        par[v] = u;
        pq.push({w, v});
      }
    }
  }
  return total;
}`;

type Highlights = Record<string, CellRole>;

export function* prim(graph: Graph, start: number): Generator<Step, void, undefined> {
  const ids = graph.nodes.map((n) => n.id);
  const col = new Map(ids.map((id, i) => [id, i] as const));
  const cell = (row: number, id: number) => `${row},${col.get(id)}`;

  const nodeStates: Record<number, NodeState> = {};
  const edgeStates: Record<string, EdgeState> = {};
  const key: Record<number, number> = {};
  const par: Record<number, number | null> = {};
  const inTree: Record<number, boolean> = {};
  for (const id of ids) {
    nodeStates[id] = 'default';
    key[id] = Infinity;
    par[id] = null;
    inTree[id] = false;
  }
  for (const e of graph.edges) edgeStates[edgeKey(e.from, e.to, graph.directed)] = 'default';

  // Entradas (clave, vértice), ordenadas para mostrar el orden de extracción.
  const pq: [number, number][] = [];
  const byKey = (a: [number, number], b: [number, number]) => a[0] - b[0] || a[1] - b[1];
  let total = 0;

  const snap = (line: number, note: string, highlights: Highlights = {}): Step => ({
    line,
    note,
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    structures: [
      { name: 'Cola de prioridad (mín. primero)', items: pq.map(([d, v]) => `(${d}, ${v})`) },
      { name: 'Peso del árbol', items: [total] },
    ],
    nodeLabels: Object.fromEntries(ids.map((id) => [id, fmtDist(key[id])])),
    table: {
      title: 'Claves y padres',
      rowLabels: ['clave', 'padre', 'en árbol'],
      colLabels: ids.map(String),
      cells: [
        ids.map((id) => fmtDist(key[id])),
        ids.map((id) => (par[id] === null ? '–' : String(par[id]))),
        ids.map((id) => (inTree[id] ? '✓' : '–')),
      ],
      highlights,
    },
  });

  yield snap(2, 'Inicializamos key[v] = ∞: coste de la arista más barata que conecta v con el árbol.');

  yield snap(3, 'Ningún vértice está todavía en el árbol.');

  key[start] = 0;
  nodeStates[start] = 'frontier';
  yield snap(4, `key[${start}] = 0: empezamos el árbol desde ${start}.`, { [cell(0, start)]: 'updated' });

  yield snap(5, 'Creamos la cola de prioridad (se extrae primero la clave menor).');

  pq.push([0, start]);
  yield snap(6, `Insertamos (0, ${start}) en la cola.`);

  yield snap(7, 'total = 0 (peso del árbol).');

  while (true) {
    if (pq.length === 0) {
      yield snap(8, 'La cola está vacía: terminamos.');
      break;
    }
    yield snap(8, 'La cola no está vacía: seguimos.');

    const [k, u] = pq.shift()!;
    const stale = inTree[u];
    if (!stale) nodeStates[u] = 'current';
    yield snap(9, `Extraemos (${k}, ${u}) de la cola.`);

    if (stale) {
      yield snap(10, `${u} ya está en el árbol: es una entrada obsoleta y la ignoramos.`);
      continue;
    }
    yield snap(10, `${u} todavía no está en el árbol: lo añadimos.`);

    inTree[u] = true;
    const parent = par[u];
    if (parent !== null) edgeStates[edgeKey(parent, u, graph.directed)] = 'tree';
    yield snap(
      11,
      parent === null
        ? `inTree[${u}] = true: ${u} es la raíz del árbol.`
        : `inTree[${u}] = true: la arista ${parent}-${u} entra en el árbol.`,
      { [cell(2, u)]: 'updated' },
    );

    const before = total;
    total += k;
    yield snap(12, `total = ${before} + ${k} = ${total}.`);

    for (const { to: v, key: ek, weight } of neighbors(graph, u)) {
      const w = weight ?? 1;
      const previous = edgeStates[ek];
      edgeStates[ek] = 'active';
      const look: Highlights = { [cell(0, u)]: 'source', [cell(0, v)]: 'active' };
      yield snap(13, `Miramos la arista ${u}-${v} (peso ${w}).`, look);

      if (inTree[v]) {
        edgeStates[ek] = previous === 'tree' ? 'tree' : 'discarded';
        yield snap(
          14,
          previous === 'tree'
            ? `${v} ya está en el árbol (es la arista por la que entró ${u}).`
            : `${v} ya está en el árbol: la arista ${u}-${v} cerraría un ciclo y se descarta.`,
          look,
        );
      } else if (w < key[v]) {
        yield snap(14, `${w} < key[${v}] = ${fmtDist(key[v])}: hay una arista más barata para llegar a ${v}.`, look);

        key[v] = w;
        if (nodeStates[v] === 'default') nodeStates[v] = 'frontier';
        yield snap(15, `key[${v}] = ${w}.`, { [cell(0, v)]: 'updated' });

        const oldParent = par[v];
        if (oldParent !== null) edgeStates[edgeKey(oldParent, v, graph.directed)] = 'default';
        par[v] = u;
        yield snap(16, `par[${v}] = ${u}: la arista ${u}-${v} pasa a ser la candidata para ${v}.`, {
          [cell(1, v)]: 'updated',
        });

        pq.push([w, v]);
        pq.sort(byKey);
        yield snap(17, `Insertamos (${w}, ${v}) en la cola.`);
      } else {
        edgeStates[ek] = previous;
        yield snap(14, `${w} ≥ key[${v}] = ${fmtDist(key[v])}: no mejora.`, look);
      }
    }

    nodeStates[u] = 'visited';
    yield snap(20, `Terminamos con ${u}: queda en el árbol.`);
  }

  yield snap(21, `return ${total}: peso del árbol de expansión mínima.`);
}