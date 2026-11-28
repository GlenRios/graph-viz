import type { CellRole, EdgeState, Graph, NodeState, Step } from '../../engine/types';
import { edgeKey, neighbors } from '../../engine/graphUtils';

/** Código mostrado; los números de línea de los yield corresponden a este texto. */
export const topoDfsCode = `void dfs(int u) {
  color[u] = GRAY;
  for (int v : adj[u]) {
    if (color[v] == WHITE)
      dfs(v);
    else if (color[v] == GRAY)
      hasCycle = true;  // arista de retroceso
  }
  color[u] = BLACK;
  order.push_back(u);
}

void topoSort() {
  for (int s = 0; s < n; s++)
    if (color[s] == WHITE) dfs(s);
  reverse(order.begin(), order.end());
}`;

type Highlights = Record<string, CellRole>;
type Color = 'W' | 'G' | 'B';

export function* topoDfs(graph: Graph): Generator<Step, void, undefined> {
  const ids = graph.nodes.map((n) => n.id);
  const col = new Map(ids.map((id, i) => [id, i] as const));
  const cell = (row: number, id: number) => `${row},${col.get(id)}`;

  const color: Record<number, Color> = {};
  for (const id of ids) color[id] = 'W';
  const edgeStates: Record<string, EdgeState> = {};
  for (const e of graph.edges) edgeStates[edgeKey(e.from, e.to, true)] = 'default';

  const path: number[] = [];
  const order: number[] = [];
  const rank: Record<number, number> = {};
  const inCycle = new Set<number>();
  let hasCycle = false;
  let cur = -1;
  let reversed = false;

  const snap = (line: number, note: string, highlights: Highlights = {}): Step => {
    const nodeStates: Record<number, NodeState> = {};
    const nodeLabels: Record<number, string> = {};
    for (const id of ids) {
      nodeStates[id] =
        id === cur
          ? 'current'
          : inCycle.has(id)
            ? 'discarded'
            : color[id] === 'G'
              ? 'frontier'
              : color[id] === 'B'
                ? 'visited'
                : 'default';
      if (rank[id] !== undefined) nodeLabels[id] = `#${rank[id]}`;
    }
    return {
      line,
      note,
      nodeStates,
      edgeStates: { ...edgeStates },
      nodeLabels,
      structures: [
        { name: 'Camino DFS (recursión)', items: [...path] },
        { name: reversed ? 'order (ya invertido)' : 'order (por finalización)', items: [...order] },
      ],
      table: {
        title: 'Colores y orden de finalización',
        rowLabels: ['color', reversed ? 'pos' : 'fin'],
        colLabels: ids.map(String),
        cells: [ids.map((id) => color[id]), ids.map((id) => (rank[id] === undefined ? '–' : String(rank[id])))],
        highlights,
      },
    };
  };

  function* dfs(u: number, parent: number): Generator<Step, void, undefined> {
    color[u] = 'G';
    path.push(u);
    cur = u;
    yield snap(2, `Entramos en dfs(${u}): color[${u}] = GRAY (está en la recursión).`, {
      [cell(0, u)]: 'updated',
    });

    for (const { to: v, key } of neighbors(graph, u)) {
      const previous = edgeStates[key];
      edgeStates[key] = 'active';
      yield snap(3, `Miramos la arista ${u}→${v}.`, { [cell(0, v)]: 'active' });

      if (color[v] === 'W') {
        yield snap(4, `color[${v}] = WHITE: ${v} no se ha visitado.`);
        edgeStates[key] = 'tree';
        yield snap(5, `dfs(${v}): la arista ${u}→${v} entra en el árbol DFS.`);
        yield* dfs(v, u);
      } else if (color[v] === 'G') {
        yield snap(4, `color[${v}] = GRAY, no es WHITE.`);
        const cycle = [...path.slice(path.indexOf(v)), v];
        yield snap(
          6,
          `color[${v}] = GRAY: ${v} sigue en la recursión, es un ancestro de ${u}. La arista ${u}→${v} es de retroceso y cierra el ciclo ${cycle.join(' → ')}.`,
        );
        hasCycle = true;
        edgeStates[key] = 'discarded';
        for (const x of cycle) inCycle.add(x);
        yield snap(7, `hasCycle = true. Un grafo con un ciclo no tiene orden topológico.`);
      } else {
        yield snap(4, `color[${v}] = BLACK, no es WHITE.`);
        yield snap(
          6,
          `color[${v}] ≠ GRAY: ${v} ya terminó (BLACK), así que ya está en order, antes que ${u}. La arista ${u}→${v} no cierra ningún ciclo.`,
        );
        edgeStates[key] = previous;
      }
    }

    color[u] = 'B';
    path.pop();
    cur = parent;
    yield snap(9, `Terminamos con ${u}: color[${u}] = BLACK.`, { [cell(0, u)]: 'updated' });

    order.push(u);
    rank[u] = order.length;
    yield snap(10, `order.push_back(${u}): ${u} es el nº ${rank[u]} en terminar.`, { [cell(1, u)]: 'updated' });
  }

  for (const s of ids) {
    if (color[s] !== 'W') continue;
    yield snap(15, `color[${s}] = WHITE: iniciamos un DFS desde ${s}.`);
    yield* dfs(s, -1);
  }

  order.reverse();
  reversed = true;
  order.forEach((id, i) => {
    rank[id] = i + 1;
  });
  cur = -1;
  yield snap(
    16,
    hasCycle
      ? `reverse(order): [${order.join(', ')}]. Como se encontró una arista de retroceso, hay un ciclo y este orden no es topológico.`
      : `reverse(order): orden topológico [${order.join(', ')}]. Toda arista u→v va de un vértice anterior a uno posterior, porque v terminó antes que u. La etiqueta de cada vértice es su posición.`,
  );
}