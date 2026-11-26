import type { EdgeState, Graph, NodeState, Step } from '../../engine/types';
import { edgeKey, neighbors } from '../../engine/graphUtils';

/** Código mostrado; los números de línea de los yield corresponden a este texto. */
export const dfsCode = `void dfs(int u) {
  vis[u] = true;
  tin[u] = timer++;
  for (int v : adj[u]) {
    if (!vis[v]) {
      dfs(v);
    }
  }
  tout[u] = timer++;
}`;

export function* dfs(graph: Graph, start: number): Generator<Step, void, undefined> {
  const nodeStates: Record<number, NodeState> = {};
  const edgeStates: Record<string, EdgeState> = {};
  for (const n of graph.nodes) nodeStates[n.id] = 'default';
  for (const e of graph.edges) edgeStates[edgeKey(e.from, e.to, graph.directed)] = 'default';

  const vis = new Set<number>();
  const stack: number[] = [];
  const tin = new Map<number, number>();
  const tout = new Map<number, number>();
  let timer = 0;

  const snap = (line: number, note: string): Step => ({
    line,
    note,
    nodeStates: { ...nodeStates },
    edgeStates: { ...edgeStates },
    structures: [
      { name: 'Pila de llamadas', items: [...stack] },
      {
        name: 'Tiempos tin/tout',
        items: [...tin.keys()].map((v) => `${v}: ${tin.get(v)}/${tout.get(v) ?? '–'}`),
      },
    ],
  });

  function* visit(u: number): Generator<Step, void, undefined> {
    // El vértice que estaba en la cima pasa a "en espera"; u pasa a ser el actual.
    const caller = stack.length > 0 ? stack[stack.length - 1] : undefined;
    if (caller !== undefined) nodeStates[caller] = 'frontier';
    stack.push(u);
    nodeStates[u] = 'current';
    yield snap(1, `Entramos en dfs(${u}).`);

    vis.add(u);
    yield snap(2, `Marcamos ${u} como visitado.`);

    const tinU = timer++;
    tin.set(u, tinU);
    yield snap(3, `Registramos tin[${u}] = ${tinU}.`);

    for (const { to: v, key } of neighbors(graph, u)) {
      const previous = edgeStates[key];
      edgeStates[key] = 'active';
      yield snap(4, `Miramos el vecino ${v} de ${u}.`);

      if (vis.has(v)) {
        edgeStates[key] = previous === 'tree' ? 'tree' : 'discarded';
        const why =
          previous === 'tree'
            ? `${v} es el padre de ${u}: esta es la arista por la que llegamos.`
            : `${v} ya estaba visitado: ignoramos esta arista.`;
        yield snap(5, why);
      } else {
        yield snap(5, `${v} no estaba visitado.`);

        edgeStates[key] = 'tree';
        yield snap(6, `La arista ${u}-${v} entra en el árbol DFS; llamamos a dfs(${v}).`);

        yield* visit(v);

        nodeStates[u] = 'current';
        yield snap(7, `Volvemos de dfs(${v}) a dfs(${u}).`);
      }
    }

    const toutU = timer++;
    tout.set(u, toutU);
    stack.pop();
    nodeStates[u] = 'visited';
    yield snap(9, `Registramos tout[${u}] = ${toutU}: terminamos con ${u}.`);
  }

  yield* visit(start);

  yield snap(10, 'DFS terminó.');
}