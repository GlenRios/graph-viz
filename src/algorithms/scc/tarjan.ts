import type {
  CellRole,
  EdgeState,
  Graph,
  NodeState,
  Step,
  StructureSnapshot,
} from '../../engine/types';
import { edgeKey, neighbors } from '../../engine/graphUtils';
import { condensation } from './condensation';

/** Código mostrado; los números de línea de los yield corresponden a este texto. */
export const tarjanCode = `void dfs(int u) {
  tin[u] = low[u] = timer++;
  st.push(u); onSt[u] = true;
  for (int v : adj[u]) {
    if (tin[v] == -1) {
      dfs(v);
      low[u] = min(low[u], low[v]);
    } else if (onSt[v]) {
      low[u] = min(low[u], tin[v]);
    }
  }
  if (low[u] == tin[u]) {
    while (true) {
      int w = st.top(); st.pop();
      onSt[w] = false;
      comp[w] = nComp;
      if (w == u) break;
    }
    nComp++;
  }
}

void tarjan() {
  for (int s = 0; s < n; s++)
    if (tin[s] == -1) dfs(s);
}`;

type Highlights = Record<string, CellRole>;

/** Resultado de Tarjan: número de componente de cada vértice y cuántas hay. */
export interface TarjanResult {
  comp: Record<number, number>;
  nComp: number;
}

/**
 * Recorrido de Tarjan sin el paso final de condensación. `offset` desplaza los
 * números de línea (2-SAT incrusta este código dentro del suyo) y `extra` añade
 * estructuras fijas a cada paso. Los nombres de los vértices salen de `label`.
 */
export function* tarjanCore(
  graph: Graph,
  offset = 0,
  extra: StructureSnapshot[] = [],
): Generator<Step, TarjanResult, undefined> {
  const ids = graph.nodes.map((n) => n.id);
  const col = new Map(ids.map((id, i) => [id, i] as const));
  const cell = (row: number, id: number) => `${row},${col.get(id)}`;
  const names = new Map(graph.nodes.map((n) => [n.id, n.label ?? String(n.id)] as const));
  const nm = (id: number) => names.get(id) ?? String(id);
  const L = (line: number) => line + offset;

  const tin: Record<number, number> = {};
  const low: Record<number, number> = {};
  const comp: Record<number, number> = {};
  for (const id of ids) {
    tin[id] = -1;
    low[id] = -1;
    comp[id] = -1;
  }
  const edgeStates: Record<string, EdgeState> = {};
  for (const e of graph.edges) edgeStates[edgeKey(e.from, e.to, true)] = 'default';

  const stack: number[] = [];
  const members: number[][] = [];
  let cur = -1;
  let timer = 0;
  let nComp = 0;

  const fmt = (x: number) => (x < 0 ? '–' : String(x));

  const snap = (line: number, note: string, highlights: Highlights = {}): Step => {
    const nodeStates: Record<number, NodeState> = {};
    for (const id of ids) {
      nodeStates[id] =
        comp[id] >= 0
          ? 'visited'
          : id === cur
            ? 'current'
            : stack.includes(id)
              ? 'frontier'
              : 'default';
    }
    const nodeLabels: Record<number, string> = {};
    for (const id of ids) {
      if (tin[id] < 0) continue;
      nodeLabels[id] = comp[id] >= 0 ? `C${comp[id]}` : `${tin[id]}/${low[id]}`;
    }
    return {
      line,
      note,
      nodeStates,
      edgeStates: { ...edgeStates },
      structures: [
        { name: 'Pila st (base → cima)', items: stack.map(nm) },
        { name: 'Componentes', items: members.map((m, i) => `C${i} = {${m.map(nm).join(', ')}}`) },
        ...extra,
      ],
      nodeLabels,
      table: {
        title: 'Tiempos, low-link y componentes',
        rowLabels: ['tin', 'low', 'onSt', 'comp'],
        colLabels: ids.map(nm),
        cells: [
          ids.map((id) => fmt(tin[id])),
          ids.map((id) => fmt(low[id])),
          ids.map((id) => (stack.includes(id) ? '✓' : '–')),
          ids.map((id) => fmt(comp[id])),
        ],
        highlights,
      },
    };
  };

  function* dfs(u: number, parent: number): Generator<Step, void, undefined> {
    tin[u] = timer++;
    low[u] = tin[u];
    cur = u;
    yield snap(L(2), `Entramos en dfs(${nm(u)}): tin[${nm(u)}] = low[${nm(u)}] = ${tin[u]}.`, {
      [cell(0, u)]: 'updated',
      [cell(1, u)]: 'updated',
    });

    stack.push(u);
    yield snap(L(3), `Apilamos ${nm(u)} y onSt[${nm(u)}] = true.`, { [cell(2, u)]: 'updated' });

    for (const { to: v, key } of neighbors(graph, u)) {
      const previous = edgeStates[key];
      edgeStates[key] = 'active';
      yield snap(L(4), `Miramos la arista ${nm(u)}→${nm(v)}.`, { [cell(0, u)]: 'source', [cell(0, v)]: 'active' });

      if (tin[v] === -1) {
        yield snap(L(5), `tin[${nm(v)}] = −1: ${nm(v)} no se ha visitado todavía.`);
        edgeStates[key] = 'tree';
        yield snap(L(6), `dfs(${nm(v)}): la arista ${nm(u)}→${nm(v)} entra en el árbol DFS.`);
        yield* dfs(v, u);
        const before = low[u];
        low[u] = Math.min(low[u], low[v]);
        yield snap(
          L(7),
          `Volvemos a ${nm(u)}: low[${nm(u)}] = min(${before}, low[${nm(v)}] = ${low[v]}) = ${low[u]}.`,
          { [cell(1, u)]: low[u] !== before ? 'updated' : 'active', [cell(1, v)]: 'source' },
        );
      } else if (stack.includes(v)) {
        yield snap(L(5), `tin[${nm(v)}] = ${tin[v]} ≠ −1: ${nm(v)} ya fue visitado.`);
        yield snap(L(8), `onSt[${nm(v)}] = true: ${nm(v)} sigue en la pila, así que ${nm(v)} y ${nm(u)} están en la misma componente.`);
        const before = low[u];
        low[u] = Math.min(low[u], tin[v]);
        yield snap(L(9), `low[${nm(u)}] = min(${before}, tin[${nm(v)}] = ${tin[v]}) = ${low[u]}.`, {
          [cell(1, u)]: low[u] !== before ? 'updated' : 'active',
        });
        edgeStates[key] = previous;
      } else {
        yield snap(L(5), `tin[${nm(v)}] = ${tin[v]} ≠ −1: ${nm(v)} ya fue visitado.`);
        yield snap(
          L(8),
          `onSt[${nm(v)}] = false: ${nm(v)} ya pertenece a la componente C${comp[v]}, que está cerrada; la arista ${nm(u)}→${nm(v)} no afecta a low.`,
        );
        edgeStates[key] = previous;
      }
    }

    const head = low[u] === tin[u];
    yield snap(
      L(12),
      head
        ? `low[${nm(u)}] = tin[${nm(u)}] = ${tin[u]}: ${nm(u)} es la raíz de una componente fuertemente conexa.`
        : `low[${nm(u)}] = ${low[u]} < tin[${nm(u)}] = ${tin[u]}: ${nm(u)} puede alcanzar un vértice anterior de la pila; no es raíz.`,
    );
    if (head) {
      const mem: number[] = [];
      while (true) {
        const w = stack.pop()!;
        yield snap(L(14), `Desapilamos ${nm(w)}.`);
        comp[w] = nComp;
        mem.push(w);
        yield snap(L(16), `onSt[${nm(w)}] = false y comp[${nm(w)}] = ${nComp}.`, { [cell(3, w)]: 'updated' });
        const stop = w === u;
        yield snap(
          L(17),
          stop ? `${nm(w)} = ${nm(u)}: la componente C${nComp} está completa.` : `${nm(w)} ≠ ${nm(u)}: seguimos desapilando.`,
        );
        if (stop) break;
      }
      members.push([...mem].sort((a, b) => a - b));
      nComp++;
      yield snap(L(19), `nComp = ${nComp}.`);
    }

    cur = parent;
    yield snap(L(21), parent === -1 ? `Terminamos dfs(${nm(u)}).` : `Terminamos dfs(${nm(u)}): volvemos a ${nm(parent)}.`);
  }

  for (const s of ids) {
    if (tin[s] !== -1) continue;
    yield snap(L(25), `tin[${nm(s)}] = −1: iniciamos un DFS desde ${nm(s)}.`);
    yield* dfs(s, -1);
  }

  return { comp, nComp };
}

export function* tarjan(graph: Graph): Generator<Step, void, undefined> {
  const { comp, nComp } = yield* tarjanCore(graph);
  const members: number[][] = Array.from({ length: nComp }, () => []);
  for (const n of graph.nodes) members[comp[n.id]].push(n.id);
  for (const m of members) m.sort((a, b) => a - b);

  const cond = condensation(graph, comp, nComp);
  const condStates: Record<number, NodeState> = {};
  for (const nd of cond.graph.nodes) condStates[nd.id] = 'visited';
  const condEdges: Record<string, EdgeState> = {};
  for (const e of cond.graph.edges) condEdges[edgeKey(e.from, e.to, true)] = 'tree';
  yield {
    line: 26,
    note: `Hay ${nComp} componentes fuertemente conexas. Al contraer cada una a un vértice se obtiene el grafo de condensación, que es un DAG (esto no forma parte del código). Los números de componente salen en orden topológico inverso: toda arista va de una componente con número mayor a una con número menor.`,
    graph: cond.graph,
    nodeStates: condStates,
    edgeStates: condEdges,
    nodeLabels: cond.labels,
    structures: [{ name: 'Componentes', items: members.map((m, i) => `C${i} = {${m.join(', ')}}`) }],
  };
}