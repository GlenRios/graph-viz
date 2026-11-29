import type { CellRole, Graph, NodeState, Step } from '../../engine/types';
import { fmtDist } from '../../engine/graphUtils';
import {
  FLOW_OFFSET,
  applyForward,
  applyReverse,
  buildNetwork,
  cutStep,
  edgeNote,
  flowPrefix,
  flowStep,
  nameOf,
  residual,
  sinkOf,
  updateNotes,
} from './flowCommon';

/** Código mostrado; los números de línea de los yield corresponden a este texto. */
export const fordFulkersonCode =
  flowPrefix +
  `int dfs(int u, int t, int f) {
  if (u == t) return f;
  vis[u] = true;
  for (Edge& e : adj[u]) {
    if (!vis[e.to] && e.cap > e.flow) {
      int d = dfs(e.to, t, min(f, e.cap - e.flow));
      if (d > 0) {
        e.flow += d;
        adj[e.to][e.rev].flow -= d;
        return d;
      }
    }
  }
  return 0;
}

int fordFulkerson(int s, int t) {
  int flow = 0;
  while (true) {
    fill(vis.begin(), vis.end(), false);
    int f = dfs(s, t, INF);
    if (f == 0) break;
    flow += f;
  }
  return flow;
}`;

export function* fordFulkerson(graph: Graph, start: number): Generator<Step, void, undefined> {
  const s = start;
  const t = sinkOf(graph);
  const nm = nameOf(graph);
  const net = buildNetwork(graph);
  const L = (n: number) => n + FLOW_OFFSET;

  const vis = new Set<number>();
  const stack: number[] = [];
  const pathKeys: string[] = [];
  let cur = -1;
  let flow = 0;
  let active: string | undefined;
  let reached = false;

  const snap = (line: number, note: string, hl: Record<string, CellRole> = {}): Step => {
    const nodeStates: Record<number, NodeState> = {};
    for (const n of graph.nodes) {
      const id = n.id;
      nodeStates[id] =
        id === cur
          ? 'current'
          : stack.includes(id)
            ? 'frontier'
            : vis.has(id) || (reached && id === t)
              ? 'visited'
              : 'default';
    }
    return flowStep(net, nm, {
      line: L(line),
      note,
      nodeStates,
      tree: pathKeys,
      active,
      hl,
      structures: [
        { name: 'Camino DFS (pila)', items: stack.map(nm) },
        { name: 'Valor del flujo', items: [flow] },
      ],
    });
  };

  const leave = () => {
    stack.pop();
    cur = stack.length > 0 ? stack[stack.length - 1] : -1;
  };

  function* dfs(u: number, f: number): Generator<Step, number, undefined> {
    stack.push(u);
    cur = u;
    if (u === t) {
      reached = true;
      yield snap(
        2,
        `u = ${nm(t)}: llegamos al sumidero. El camino de aumento es ${stack.map(nm).join(' → ')} y su cuello de botella es f = ${fmtDist(f)}.`,
      );
      leave();
      return f;
    }
    vis.add(u);
    yield snap(3, `Entramos en dfs(${nm(u)}), con f = ${fmtDist(f)}: vis[${nm(u)}] = true.`);

    for (const e of net.adj.get(u)!) {
      active = e.key;
      const here: Record<string, CellRole> = { [e.key]: 'active' };
      yield snap(4, `Miramos ${edgeNote(e, nm)}.`, here);

      const r = residual(e);
      if (vis.has(e.to) || r <= 0) {
        yield snap(
          5,
          vis.has(e.to)
            ? `vis[${nm(e.to)}] = true: ${nm(e.to)} ya se visitó en esta búsqueda, la saltamos.`
            : e.fwd
              ? `Residual 0: la arista está saturada (f = c), la saltamos.`
              : `Residual 0: no hay flujo que deshacer por aquí, la saltamos.`,
          here,
        );
        active = undefined;
        continue;
      }
      yield snap(5, `${nm(e.to)} sin visitar y residual ${r} > 0: podemos avanzar.`, here);

      const next = Math.min(f, r);
      pathKeys.push(e.key);
      active = undefined;
      yield snap(6, `Bajamos a dfs(${nm(e.to)}) con f = min(${fmtDist(f)}, ${r}) = ${next}.`, here);
      const d = yield* dfs(e.to, next);

      if (d > 0) {
        active = e.key;
        yield snap(7, `d = ${d} > 0: el camino llegó al sumidero. Al deshacer la recursión actualizamos el flujo de cada arista del camino.`, here);
        const [n8, n9] = updateNotes(net, e, d, nm);
        applyForward(e, d);
        yield snap(8, n8, { [e.key]: 'updated' });
        applyReverse(net, e, d);
        yield snap(9, n9, { [e.key]: 'updated' });
        yield snap(10, `return ${d}.`, { [e.key]: 'updated' });
        pathKeys.pop();
        active = undefined;
        leave();
        return d;
      }
      yield snap(7, `d = 0: por ${nm(e.to)} no se llega al sumidero. Probamos con la siguiente arista de ${nm(u)}.`, here);
      pathKeys.pop();
    }
    yield snap(14, `${nm(u)} no tiene más aristas útiles: return 0 y retrocedemos.`);
    leave();
    return 0;
  }

  yield snap(18, 'flow = 0: empezamos sin flujo, f(e) = 0 en todas las aristas.');
  while (true) {
    vis.clear();
    reached = false;
    yield snap(20, 'Marcamos todos los vértices como no visitados.');
    yield snap(21, `Buscamos un camino de ${nm(s)} a ${nm(t)} por aristas con residual positivo: dfs(${nm(s)}, ${nm(t)}, ∞).`);
    const f = yield* dfs(s, Infinity);
    if (f === 0) {
      yield snap(22, `f = 0: no hay camino de ${nm(s)} a ${nm(t)} en el grafo residual. Salimos del bucle.`);
      break;
    }
    flow += f;
    reached = false;
    yield snap(23, `f = ${f} ≠ 0: flow = ${flow - f} + ${f} = ${flow}. Buscamos otro camino.`);
  }

  yield cutStep(net, graph, nm, new Set(vis), L(25), flow, [
    { name: 'Alcanzables desde el origen (S)', items: graph.nodes.filter((n) => vis.has(n.id)).map((n) => nm(n.id)) },
    { name: 'Valor del flujo', items: [flow] },
  ]);
}