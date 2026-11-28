import type { CellRole, EdgeState, Graph, NodeState, Step, StructureSnapshot } from '../../engine/types';
import { edgeKey, neighbors } from '../../engine/graphUtils';
import { condensation } from './condensation';

/** Código mostrado; los números de línea de los yield corresponden a este texto. */
export const kosarajuCode = `void dfs1(int u) {
  vis[u] = true;
  for (int v : adj[u])
    if (!vis[v]) dfs1(v);
  order.push_back(u);
}

void dfs2(int u) {
  comp[u] = nComp;
  for (int v : radj[u])
    if (comp[v] == -1) dfs2(v);
}

void kosaraju() {
  for (int s = 0; s < n; s++)
    if (!vis[s]) dfs1(s);
  reverse(order.begin(), order.end());
  for (int s : order)
    if (comp[s] == -1) {
      dfs2(s);
      nComp++;
    }
}`;

type Highlights = Record<string, CellRole>;

export function* kosaraju(graph: Graph): Generator<Step, void, undefined> {
  const ids = graph.nodes.map((n) => n.id);
  const col = new Map(ids.map((id, i) => [id, i] as const));
  const cell = (row: number, id: number) => `${row},${col.get(id)}`;

  // Grafo transpuesto (radj): mismas posiciones, aristas invertidas.
  const transposed: Graph = {
    directed: true,
    nodes: graph.nodes,
    edges: graph.edges.map((e) => ({ from: e.to, to: e.from, weight: e.weight })),
  };

  const vis = new Set<number>();
  const order: number[] = [];
  const rank: Record<number, number> = {};
  const comp: Record<number, number> = {};
  for (const id of ids) comp[id] = -1;
  const path: number[] = [];
  const members: number[][] = [];
  let cur = -1;
  let nComp = 0;
  let phase: 1 | 2 = 1;
  let reversedOrder: number[] | undefined;

  const edge1: Record<string, EdgeState> = {};
  for (const e of graph.edges) edge1[edgeKey(e.from, e.to, true)] = 'default';
  const edge2: Record<string, EdgeState> = {};
  for (const e of transposed.edges) edge2[edgeKey(e.from, e.to, true)] = 'default';

  const snap = (line: number, note: string, highlights: Highlights = {}): Step => {
    const nodeStates: Record<number, NodeState> = {};
    const nodeLabels: Record<number, string> = {};
    for (const id of ids) {
      if (phase === 1) {
        nodeStates[id] =
          id === cur ? 'current' : path.includes(id) ? 'frontier' : rank[id] !== undefined ? 'visited' : 'default';
        if (rank[id] !== undefined) nodeLabels[id] = `#${rank[id]}`;
      } else {
        nodeStates[id] =
          id === cur
            ? 'current'
            : path.includes(id)
              ? 'frontier'
              : comp[id] >= 0
                ? 'visited'
                : 'default';
        if (comp[id] >= 0) nodeLabels[id] = `C${comp[id]}`;
      }
    }
    const fmt = (x: number | undefined) => (x === undefined || x < 0 ? '–' : String(x));
    const structures: StructureSnapshot[] = [
      { name: 'Camino DFS (recursión)', items: [...path] },
      { name: reversedOrder ? 'order (ya invertido)' : 'order (por finalización)', items: reversedOrder ?? [...order] },
    ];
    if (phase === 2) structures.push({ name: 'Componentes', items: members.map((m, i) => `C${i} = {${m.join(', ')}}`) });

    return {
      line,
      note,
      graph: phase === 2 ? transposed : undefined,
      nodeStates,
      edgeStates: { ...(phase === 1 ? edge1 : edge2) },
      structures,
      nodeLabels,
      table: {
        title: 'Orden de finalización y componentes',
        rowLabels: ['fin', 'comp'],
        colLabels: ids.map(String),
        cells: [ids.map((id) => fmt(rank[id])), ids.map((id) => fmt(comp[id]))],
        highlights,
      },
    };
  };

  function* dfs1(u: number, parent: number): Generator<Step, void, undefined> {
    vis.add(u);
    path.push(u);
    cur = u;
    yield snap(2, `Entramos en dfs1(${u}): vis[${u}] = true.`);

    for (const { to: v, key } of neighbors(graph, u)) {
      const previous = edge1[key];
      edge1[key] = 'active';
      yield snap(3, `Miramos la arista ${u}→${v}.`);
      if (!vis.has(v)) {
        edge1[key] = 'tree';
        yield snap(4, `vis[${v}] = false: llamamos a dfs1(${v}); la arista ${u}→${v} entra en el árbol DFS.`);
        yield* dfs1(v, u);
      } else {
        yield snap(4, `vis[${v}] = true: ${v} ya fue visitado, no hacemos nada.`);
        edge1[key] = previous;
      }
    }

    order.push(u);
    rank[u] = order.length;
    path.pop();
    cur = parent;
    yield snap(5, `order.push_back(${u}): ${u} es el vértice nº ${rank[u]} en terminar.`, { [cell(0, u)]: 'updated' });
  }

  function* dfs2(u: number, parent: number): Generator<Step, void, undefined> {
    comp[u] = nComp;
    path.push(u);
    cur = u;
    yield snap(9, `Entramos en dfs2(${u}): comp[${u}] = ${nComp}.`, { [cell(1, u)]: 'updated' });

    for (const { to: v, key } of neighbors(transposed, u)) {
      const previous = edge2[key];
      edge2[key] = 'active';
      yield snap(10, `Miramos la arista ${u}→${v} del grafo transpuesto.`);
      if (comp[v] === -1) {
        edge2[key] = 'tree';
        yield snap(11, `comp[${v}] = −1: llamamos a dfs2(${v}).`);
        yield* dfs2(v, u);
      } else {
        yield snap(11, `comp[${v}] = ${comp[v]} ≠ −1: ${v} ya tiene componente, no entramos.`);
        edge2[key] = previous;
      }
    }

    path.pop();
    cur = parent;
  }

  // Fase 1: DFS en G para obtener el orden de finalización.
  for (const s of ids) {
    if (vis.has(s)) continue;
    yield snap(16, `vis[${s}] = false: iniciamos un DFS desde ${s}.`);
    yield* dfs1(s, -1);
  }

  // Fase 2: DFS en el grafo transpuesto, en orden inverso de finalización.
  reversedOrder = [...order].reverse();
  phase = 2;
  cur = -1;
  yield snap(
    17,
    `reverse(order): ahora los vértices están de mayor a menor tiempo de finalización. Pasamos al grafo transpuesto (radj), con todas las aristas invertidas.`,
  );

  for (const s of reversedOrder) {
    if (comp[s] !== -1) continue;
    yield snap(19, `comp[${s}] = −1: ${s} abre una componente nueva (C${nComp}).`);
    yield snap(20, `Llamamos a dfs2(${s}).`);
    const mem: number[] = [];
    const before = new Set(ids.filter((id) => comp[id] !== -1));
    yield* dfs2(s, -1);
    for (const id of ids) if (comp[id] !== -1 && !before.has(id)) mem.push(id);
    members.push(mem);
    nComp++;
    yield snap(21, `nComp = ${nComp}: C${nComp - 1} = {${mem.join(', ')}}.`);
  }

  const cond = condensation(graph, comp, nComp);
  const condStates: Record<number, NodeState> = {};
  for (const nd of cond.graph.nodes) condStates[nd.id] = 'visited';
  const condEdges: Record<string, EdgeState> = {};
  for (const e of cond.graph.edges) condEdges[edgeKey(e.from, e.to, true)] = 'tree';
  yield {
    line: 23,
    note: `Hay ${nComp} componentes fuertemente conexas. Al contraer cada una se obtiene el grafo de condensación, un DAG (no forma parte del código). Las componentes salen en orden topológico: toda arista va de una componente con número menor a una con número mayor.`,
    graph: cond.graph,
    nodeStates: condStates,
    edgeStates: condEdges,
    nodeLabels: cond.labels,
    structures: [{ name: 'Componentes', items: members.map((m, i) => `C${i} = {${m.join(', ')}}`) }],
  };
}