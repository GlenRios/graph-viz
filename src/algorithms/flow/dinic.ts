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
} from './flowCommon';

/** Código mostrado; los números de línea de los yield corresponden a este texto. */
export const dinicCode =
  flowPrefix +
  `bool bfs(int s, int t) {
  fill(level.begin(), level.end(), -1);
  level[s] = 0;
  queue<int> q; q.push(s);
  while (!q.empty()) {
    int u = q.front(); q.pop();
    for (Edge& e : adj[u])
      if (level[e.to] == -1 && e.cap > e.flow) {
        level[e.to] = level[u] + 1;
        q.push(e.to);
      }
  }
  return level[t] != -1;
}

int dfs(int u, int t, int f) {
  if (u == t) return f;
  for (int& i = it[u]; i < adj[u].size(); i++) {
    Edge& e = adj[u][i];
    if (level[e.to] == level[u] + 1 && e.cap > e.flow) {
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

int dinic(int s, int t) {
  int flow = 0;
  while (bfs(s, t)) {
    fill(it.begin(), it.end(), 0);
    while (int f = dfs(s, t, INF))
      flow += f;
  }
  return flow;
}`;

export function* dinic(graph: Graph, start: number): Generator<Step, void, undefined> {
  const s = start;
  const t = sinkOf(graph);
  const nm = nameOf(graph);
  const net = buildNetwork(graph);
  const L = (n: number) => n + FLOW_OFFSET;
  const ids = graph.nodes.map((n) => n.id);

  const level = new Map<number, number>();
  const it = new Map<number, number>();
  let queue: number[] = [];
  const stack: number[] = [];
  const pathKeys: string[] = [];
  let cur = -1;
  let flow = 0;
  let active: string | undefined;
  let showIt = false;
  let phase = 0;

  const snap = (line: number, note: string, hl: Record<string, CellRole> = {}): Step => {
    const nodeStates: Record<number, NodeState> = {};
    const nodeLabels: Record<number, string> = {};
    for (const id of ids) {
      nodeStates[id] =
        id === cur
          ? 'current'
          : stack.includes(id) || queue.includes(id)
            ? 'frontier'
            : level.has(id)
              ? 'visited'
              : 'default';
      if (level.has(id)) nodeLabels[id] = String(level.get(id));
    }
    return flowStep(net, nm, {
      line: L(line),
      note,
      nodeStates,
      tree: pathKeys,
      active,
      hl,
      nodeLabels,
      structures: [
        { name: 'Cola q (frente → fondo)', items: queue.map(nm) },
        { name: 'Camino DFS (pila)', items: stack.map(nm) },
        ...(showIt ? [{ name: 'Índice it[u] en adj[u]', items: ids.map((id) => `${nm(id)}:${it.get(id) ?? 0}`) }] : []),
        { name: 'Valor del flujo', items: [flow] },
      ],
    });
  };

  const leave = () => {
    stack.pop();
    cur = stack.length > 0 ? stack[stack.length - 1] : -1;
  };

  /** BFS por niveles sobre el grafo residual. Devuelve si el sumidero es alcanzable. */
  function* bfs(): Generator<Step, boolean, undefined> {
    level.clear();
    queue = [];
    showIt = false;
    yield snap(2, `Fase ${phase}: calculamos los niveles con una BFS en el grafo residual. level[v] = −1 para todo v (sin nivel).`);
    level.set(s, 0);
    yield snap(3, `level[${nm(s)}] = 0.`);
    queue.push(s);
    yield snap(4, `Encolamos ${nm(s)}.`);
    while (queue.length > 0) {
      const u = queue.shift()!;
      cur = u;
      yield snap(6, `Sacamos ${nm(u)} de la cola.`);
      for (const e of net.adj.get(u)!) {
        active = e.key;
        const here: Record<string, CellRole> = { [e.key]: 'active' };
        const r = residual(e);
        const seen = level.has(e.to);
        if (seen || r <= 0) {
          yield snap(
            8,
            `Miramos ${edgeNote(e, nm)}: ${
              seen ? `${nm(e.to)} ya tiene nivel ${level.get(e.to)}` : e.fwd ? 'está saturada' : 'no hay flujo que deshacer'
            }, no se usa.`,
            here,
          );
          active = undefined;
          continue;
        }
        yield snap(8, `Miramos ${edgeNote(e, nm)}: ${nm(e.to)} no tiene nivel y el residual es ${r} > 0.`, here);
        level.set(e.to, level.get(u)! + 1);
        active = undefined;
        yield snap(9, `level[${nm(e.to)}] = level[${nm(u)}] + 1 = ${level.get(e.to)}.`, here);
        queue.push(e.to);
        yield snap(10, `Encolamos ${nm(e.to)}.`);
      }
      cur = -1;
    }
    const ok = level.has(t);
    yield snap(
      13,
      ok
        ? `level[${nm(t)}] = ${level.get(t)} ≠ −1: bfs devuelve true. Hay camino de ${nm(s)} a ${nm(t)} en el residual, de longitud mínima ${level.get(t)}.`
        : `level[${nm(t)}] = −1: bfs devuelve false. ${nm(t)} ya no es alcanzable desde ${nm(s)} en el grafo residual.`,
    );
    return ok;
  }

  function* dfs(u: number, f: number): Generator<Step, number, undefined> {
    stack.push(u);
    cur = u;
    if (u === t) {
      yield snap(17, `u = ${nm(t)}: llegamos al sumidero. El camino es ${stack.map(nm).join(' → ')} y su cuello de botella es f = ${f === Infinity ? '∞' : f}.`);
      leave();
      return f;
    }
    const list = net.adj.get(u)!;
    for (; (it.get(u) ?? 0) < list.length; it.set(u, (it.get(u) ?? 0) + 1)) {
      const e = list[it.get(u) ?? 0];
      active = e.key;
      const here: Record<string, CellRole> = { [e.key]: 'active' };
      const r = residual(e);
      const lv = level.get(e.to);
      const inLevel = lv === level.get(u)! + 1;
      if (!inLevel || r <= 0) {
        yield snap(
          20,
          `Miramos ${edgeNote(e, nm)}: ${
            !inLevel
              ? `${nm(e.to)} ${lv === undefined ? 'no tiene nivel' : `tiene nivel ${lv}`}, no ${level.get(u)! + 1}: no está en el siguiente nivel`
              : e.fwd
                ? 'está saturada'
                : 'no hay flujo que deshacer'
          }. Avanzamos it[${nm(u)}].`,
          here,
        );
        active = undefined;
        continue;
      }
      yield snap(20, `Miramos ${edgeNote(e, nm)}: ${nm(e.to)} está en el nivel siguiente (${lv}) y el residual es ${r} > 0.`, here);
      const next = Math.min(f, r);
      pathKeys.push(e.key);
      active = undefined;
      yield snap(21, `Bajamos a dfs(${nm(e.to)}) con f = min(${f === Infinity ? '∞' : f}, ${r}) = ${next}.`, here);
      const d = yield* dfs(e.to, next);

      if (d > 0) {
        active = e.key;
        yield snap(22, `d = ${d} > 0: el camino llegó al sumidero. Actualizamos el flujo de cada arista al deshacer la recursión.`, here);
        const [n23, n24] = updateNotes(net, e, d, nm);
        applyForward(e, d);
        yield snap(23, n23, { [e.key]: 'updated' });
        applyReverse(net, e, d);
        yield snap(24, n24, { [e.key]: 'updated' });
        yield snap(25, `return ${d}. it[${nm(u)}] no avanza: esta arista puede tener todavía capacidad.`, { [e.key]: 'updated' });
        pathKeys.pop();
        active = undefined;
        leave();
        return d;
      }
      yield snap(22, `d = 0: por ${nm(e.to)} no se llega al sumidero. Avanzamos it[${nm(u)}].`, here);
      pathKeys.pop();
    }
    yield snap(29, `it[${nm(u)}] llegó al final de adj[${nm(u)}]: return 0. ${nm(u)} es un callejón sin salida en esta fase y no se vuelve a explorar.`);
    leave();
    return 0;
  }

  yield snap(33, 'flow = 0: empezamos sin flujo, f(e) = 0 en todas las aristas.');

  while (true) {
    phase++;
    active = undefined;
    const ok = yield* bfs();
    if (!ok) {
      yield snap(34, `bfs devolvió false: salimos del bucle. El flujo es máximo.`);
      break;
    }
    yield snap(34, `bfs devolvió true: empieza la fase ${phase}. El grafo de niveles tiene las aristas con residual positivo que van del nivel k al k + 1; solo se usan esas.`);
    it.clear();
    showIt = true;
    yield snap(35, 'it[u] = 0 para todo u: cada vértice empieza a mirar su lista de aristas desde el principio.');
    while (true) {
      yield snap(36, `Buscamos un camino de ${nm(s)} a ${nm(t)} en el grafo de niveles: dfs(${nm(s)}, ${nm(t)}, ∞).`);
      const f = yield* dfs(s, Infinity);
      if (f === 0) {
        yield snap(36, `dfs devuelve 0: ya no hay camino en el grafo de niveles (flujo bloqueante). Volvemos a calcular los niveles.`);
        break;
      }
      flow += f;
      yield snap(37, `flow = ${flow - f} + ${f} = ${flow}.`);
    }
    stack.length = 0;
    pathKeys.length = 0;
  }

  // La última bfs dejó con nivel exactamente a los vértices alcanzables desde s.
  const S = new Set(level.keys());
  yield cutStep(net, graph, nm, S, L(39), flow, [
    { name: 'Alcanzables desde el origen (S)', items: ids.filter((id) => S.has(id)).map(nm) },
    { name: 'Valor del flujo', items: [flow] },
  ]);
}