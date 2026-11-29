import type { CellRole, Graph, NodeState, Step } from '../../engine/types';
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
  type FlowEdge,
} from './flowCommon';

/** Código mostrado; los números de línea de los yield corresponden a este texto. */
export const edmondsKarpCode =
  flowPrefix +
  `int edmondsKarp(int s, int t) {
  int flow = 0;
  while (true) {
    vector<pair<int,int>> par(n, {-1, -1});
    par[s] = {s, -1};
    queue<int> q; q.push(s);
    while (!q.empty() && par[t].first == -1) {
      int u = q.front(); q.pop();
      for (int i = 0; i < adj[u].size(); i++) {
        Edge& e = adj[u][i];
        if (par[e.to].first == -1 && e.cap > e.flow) {
          par[e.to] = {u, i};
          q.push(e.to);
        }
      }
    }
    if (par[t].first == -1) break;
    int f = INF;
    for (int v = t; v != s; v = par[v].first) {
      Edge& e = adj[par[v].first][par[v].second];
      f = min(f, e.cap - e.flow);
    }
    for (int v = t; v != s; v = par[v].first) {
      Edge& e = adj[par[v].first][par[v].second];
      e.flow += f;
      adj[v][e.rev].flow -= f;
    }
    flow += f;
  }
  return flow;
}`;

export function* edmondsKarp(graph: Graph, start: number): Generator<Step, void, undefined> {
  const s = start;
  const t = sinkOf(graph);
  const nm = nameOf(graph);
  const net = buildNetwork(graph);
  const L = (n: number) => n + FLOW_OFFSET;

  /** Arista por la que se descubrió cada vértice (par[v] del código). */
  let par = new Map<number, FlowEdge>();
  let dist = new Map<number, number>();
  let queue: number[] = [];
  let done = new Set<number>();
  let path: FlowEdge[] = [];
  let phase: 'bfs' | 'path' = 'bfs';
  let cur = -1;
  let flow = 0;
  let active: string | undefined;

  const snap = (line: number, note: string, hl: Record<string, CellRole> = {}): Step => {
    const onPath = new Set<number>(path.flatMap((e) => [e.from, e.to]));
    const nodeStates: Record<number, NodeState> = {};
    const nodeLabels: Record<number, string> = {};
    for (const n of graph.nodes) {
      const id = n.id;
      nodeStates[id] =
        phase === 'path'
          ? onPath.has(id)
            ? 'frontier'
            : 'default'
          : id === cur
            ? 'current'
            : queue.includes(id)
              ? 'frontier'
              : done.has(id)
                ? 'visited'
                : 'default';
      if (phase === 'bfs' && dist.has(id)) nodeLabels[id] = String(dist.get(id));
    }
    const tree = phase === 'path' ? path.map((e) => e.key) : [...par.values()].map((e) => e.key);
    return flowStep(net, nm, {
      line: L(line),
      note,
      nodeStates,
      tree,
      active,
      hl,
      nodeLabels,
      structures: [
        { name: 'Cola q (frente → fondo)', items: queue.map(nm) },
        {
          name: 'Camino de aumento',
          items: phase === 'path' ? [...path].reverse().map((e) => nm(e.from)).concat(nm(t)) : [],
        },
        { name: 'Valor del flujo', items: [flow] },
      ],
    });
  };

  yield snap(2, 'flow = 0: empezamos sin flujo, f(e) = 0 en todas las aristas.');

  while (true) {
    par = new Map();
    dist = new Map();
    queue = [];
    done = new Set();
    path = [];
    phase = 'bfs';
    cur = -1;
    active = undefined;
    yield snap(4, 'Nueva búsqueda BFS en el grafo residual: par[v] = (−1, −1), nadie ha sido descubierto. La etiqueta de cada vértice será su distancia desde el origen.');

    dist.set(s, 0);
    yield snap(5, `par[${nm(s)}] = (${nm(s)}, −1): el origen queda descubierto a distancia 0.`);
    queue.push(s);
    yield snap(6, `Encolamos ${nm(s)}.`);

    // El origen cuenta como descubierto, pero no tiene arista padre.
    const found = (v: number) => v === s || par.has(v);

    while (queue.length > 0 && !found(t)) {
      const u = queue.shift()!;
      cur = u;
      yield snap(8, `Sacamos ${nm(u)} de la cola.`);
      const list = net.adj.get(u)!;
      for (const e of list) {
        active = e.key;
        const here: Record<string, CellRole> = { [e.key]: 'active' };
        yield snap(10, `Miramos ${edgeNote(e, nm)}.`, here);
        const r = residual(e);
        if (found(e.to) || r <= 0) {
          yield snap(
            11,
            found(e.to)
              ? `par[${nm(e.to)}] ya está definido: ${nm(e.to)} fue descubierto antes, la saltamos.`
              : e.fwd
                ? 'Residual 0: la arista está saturada, la saltamos.'
                : 'Residual 0: no hay flujo que deshacer por aquí, la saltamos.',
            here,
          );
          active = undefined;
          continue;
        }
        par.set(e.to, e);
        dist.set(e.to, dist.get(u)! + 1);
        active = undefined;
        yield snap(12, `${nm(e.to)} sin descubrir y residual ${r} > 0: par[${nm(e.to)}] = (${nm(u)}, ${list.indexOf(e)}). Distancia ${dist.get(e.to)}.`, here);
        queue.push(e.to);
        yield snap(13, `Encolamos ${nm(e.to)}.`);
      }
      cur = -1;
      done.add(u);
    }

    if (!found(t)) {
      yield snap(
        17,
        `La cola se vació sin descubrir ${nm(t)}: par[${nm(t)}].first = −1. No hay camino de aumento en el grafo residual y salimos del bucle.`,
      );
      break;
    }

    // Camino de s a t siguiendo par hacia atrás.
    path = [];
    for (let v = t; v !== s; v = par.get(v)!.from) path.push(par.get(v)!);
    phase = 'path';
    cur = -1;
    const route = [...path].reverse().map((e) => nm(e.from)).concat(nm(t)).join(' → ');
    yield snap(17, `par[${nm(t)}].first ≠ −1: hay un camino de aumento. Siguiendo par hacia atrás desde ${nm(t)} se obtiene ${route}. Es un camino con el menor número de aristas posible.`);

    let f = Infinity;
    yield snap(18, 'f = ∞: calculamos el cuello de botella del camino.');
    for (const e of path) {
      active = e.key;
      const r = residual(e);
      const before = f;
      f = Math.min(f, r);
      yield snap(
        21,
        `Arista ${nm(e.from)}→${nm(e.to)}: residual ${r}. f = min(${before === Infinity ? '∞' : before}, ${r}) = ${f}.`,
        { [e.key]: 'active' },
      );
    }
    active = undefined;

    for (const e of path) {
      active = e.key;
      const [n25, n26] = updateNotes(net, e, f, nm);
      applyForward(e, f);
      yield snap(25, n25, { [e.key]: 'updated' });
      applyReverse(net, e, f);
      yield snap(26, n26, { [e.key]: 'updated' });
    }
    active = undefined;
    flow += f;
    yield snap(28, `flow = ${flow - f} + ${f} = ${flow}.`);
  }

  yield cutStep(net, graph, nm, new Set([s, ...par.keys()]), L(30), flow, [
    { name: 'Alcanzables desde el origen (S)', items: [s, ...par.keys()].map(nm) },
    { name: 'Valor del flujo', items: [flow] },
  ]);
}