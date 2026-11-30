import type { CellRole, EdgeState, Graph, NodeState, Step } from '../../engine/types';
import { bipOf, konigSteps } from './matchingCommon';

/** Código mostrado; los números de línea de los yield corresponden a este texto. */
export const hopcroftKarpCode = `bool bfs() {
  queue<int> q;
  for (int u = 0; u < nL; u++) {
    dist[u] = (mL[u] == -1) ? 0 : INF;
    if (mL[u] == -1) q.push(u);
  }
  limit = INF;
  while (!q.empty()) {
    int u = q.front(); q.pop();
    if (dist[u] > limit) break;
    for (int v : adj[u]) {
      int w = mR[v];
      if (w == -1) limit = min(limit, dist[u]);
      else if (dist[w] == INF) {
        dist[w] = dist[u] + 1;
        q.push(w);
      }
    }
  }
  return limit != INF;
}

bool dfs(int u) {
  for (int& i = it[u]; i < adj[u].size(); i++) {
    int v = adj[u][i], w = mR[v];
    if (w == -1 ? (dist[u] == limit)
                : (dist[w] == dist[u] + 1 && dfs(w))) {
      mL[u] = v; mR[v] = u;
      return true;
    }
  }
  dist[u] = INF;
  return false;
}

int hopcroftKarp() {
  fill(mL.begin(), mL.end(), -1);
  fill(mR.begin(), mR.end(), -1);
  int res = 0;
  while (bfs()) {
    fill(it.begin(), it.end(), 0);
    for (int u = 0; u < nL; u++)
      if (mL[u] == -1 && dfs(u)) res++;
  }
  return res;
}`;

type Highlights = Record<string, CellRole>;
const INF = Infinity;

export function* hopcroftKarp(graph: Graph): Generator<Step, void, undefined> {
  const b = bipOf(graph);
  const { nL, nR, adj, nm, rid, key } = b;

  const mL: number[] = Array(nL).fill(-1);
  const mR: number[] = Array(nR).fill(-1);
  const dist: number[] = Array(nL).fill(INF);
  const it: number[] = Array(nL).fill(0);
  let limit = INF;
  let queue: number[] = [];
  const stack: number[] = [];
  const pathKeys: string[] = [];
  const freeReached = new Set<number>();
  let cur = -1;
  let res = 0;
  let phase = 0;
  let showIt = false;
  let active: string | undefined;

  const snap = (line: number, note: string, highlights: Highlights = {}): Step => {
    const nodeStates: Record<number, NodeState> = {};
    const nodeLabels: Record<number, string> = {};
    for (let u = 0; u < nL; u++) {
      nodeStates[u] =
        u === cur
          ? 'current'
          : stack.includes(u) || queue.includes(u)
            ? 'frontier'
            : Number.isFinite(dist[u])
              ? 'visited'
              : 'default';
      if (Number.isFinite(dist[u])) nodeLabels[u] = String(dist[u]);
    }
    for (let j = 0; j < nR; j++) nodeStates[rid(j)] = freeReached.has(j) ? 'alt' : 'default';
    const edgeStates: Record<string, EdgeState> = {};
    for (const e of graph.edges) {
      const u = e.from;
      const j = e.to - nL;
      const k = key(u, j);
      edgeStates[k] = k === active || pathKeys.includes(k) ? 'active' : mL[u] === j ? 'tree' : 'default';
    }
    const pairs = mL.flatMap((j, u) => (j >= 0 ? [`${nm(u)}–${nm(rid(j))}`] : []));
    return {
      line,
      note,
      nodeStates,
      edgeStates,
      nodeLabels,
      structures: [
        { name: 'Cola q (frente → fondo)', items: queue.map(nm) },
        { name: 'Pila de la recursión (izquierdos)', items: stack.map(nm) },
        { name: 'Emparejamiento M', items: pairs },
        ...(showIt ? [{ name: 'it[u]', items: Array.from({ length: nL }, (_, u) => `${nm(u)}:${it[u]}`) }] : []),
        { name: 'res', items: [res] },
      ],
      table: {
        title: 'Parejas y distancias (columna i: el i-ésimo vértice de cada lado)',
        rowLabels: ['mL[u]', 'dist[u]', 'mR[v]'],
        colLabels: Array.from({ length: Math.max(nL, nR) }, (_, i) => String(i + 1)),
        cells: [
          Array.from({ length: Math.max(nL, nR) }, (_, i) => (i < nL ? (mL[i] < 0 ? '–' : nm(rid(mL[i]))) : '')),
          Array.from({ length: Math.max(nL, nR) }, (_, i) => (i < nL ? (Number.isFinite(dist[i]) ? String(dist[i]) : '∞') : '')),
          Array.from({ length: Math.max(nL, nR) }, (_, i) => (i < nR ? (mR[i] < 0 ? '–' : nm(mR[i])) : '')),
        ],
        highlights,
      },
    };
  };

  const leave = () => {
    stack.pop();
    cur = stack.length > 0 ? stack[stack.length - 1] : -1;
  };

  /** BFS por capas desde los izquierdos libres. Devuelve si existe algún camino de aumento. */
  function* bfs(): Generator<Step, boolean, undefined> {
    freeReached.clear();
    queue = [];
    showIt = false;
    for (let u = 0; u < nL; u++) {
      dist[u] = mL[u] === -1 ? 0 : INF;
      if (mL[u] === -1) queue.push(u);
    }
    yield snap(
      5,
      `Fase ${phase}: BFS por capas. Los izquierdos libres {${queue.map(nm).join(', ')}} tienen dist = 0 y entran en la cola; los emparejados, dist = ∞. La etiqueta de cada vértice es su dist.`,
    );
    limit = INF;
    yield snap(7, 'limit = ∞: todavía no hemos llegado a ningún derecho libre.');

    while (queue.length > 0) {
      const u = queue.shift()!;
      cur = u;
      yield snap(9, `Sacamos ${nm(u)} (dist ${dist[u]}).`);
      if (dist[u] > limit) {
        yield snap(10, `dist[${nm(u)}] = ${dist[u]} > limit = ${limit}: ya hay un derecho libre en una capa anterior, así que las capas más profundas no dan caminos mínimos. Paramos la BFS.`);
        queue = [];
        break;
      }
      for (const j of adj[u]) {
        const w = mR[j];
        const v = nm(rid(j));
        active = key(u, j);
        const here: Highlights = { [`0,${u}`]: 'source' };
        if (w === u) {
          yield snap(14, `Arista ${nm(u)}–${v}: es la arista del emparejamiento por la que se llegó a ${nm(u)}; no se vuelve a usar.`, here);
        } else if (w === -1) {
          limit = Math.min(limit, dist[u]);
          freeReached.add(j);
          yield snap(13, `Arista ${nm(u)}–${v}: ${v} está libre. limit = ${limit}: existe un camino de aumento de ${2 * limit + 1} aristas.`, here);
        } else if (dist[w] === INF) {
          dist[w] = dist[u] + 1;
          yield snap(15, `Arista ${nm(u)}–${v}: ${v} está emparejado con ${nm(w)}, que no tenía capa. dist[${nm(w)}] = ${dist[u]} + 1 = ${dist[w]}.`, here);
          queue.push(w);
          yield snap(16, `Encolamos ${nm(w)}.`, here);
        } else {
          yield snap(14, `Arista ${nm(u)}–${v}: ${v} está emparejado con ${nm(w)}, que ya tiene capa (${dist[w]}); no se vuelve a encolar.`, here);
        }
        active = undefined;
      }
      cur = -1;
    }
    const ok = limit !== INF;
    yield snap(
      20,
      ok
        ? `return true: hay caminos de aumento. Los más cortos tienen ${2 * limit + 1} aristas (limit = ${limit}).`
        : 'return false: ningún derecho libre es alcanzable desde un izquierdo libre por caminos alternantes. No quedan caminos de aumento.',
    );
    return ok;
  }

  function* dfs(u: number): Generator<Step, boolean, undefined> {
    stack.push(u);
    cur = u;
    for (; it[u] < adj[u].length; it[u]++) {
      const j = adj[u][it[u]];
      const w = mR[j];
      const k = key(u, j);
      const v = nm(rid(j));
      active = k;
      yield snap(25, `Miramos la arista ${nm(u)}–${v} (it[${nm(u)}] = ${it[u]}).`, { [`0,${u}`]: 'source' });

      let ok = false;
      if (w === -1) {
        if (dist[u] === limit) {
          ok = true;
          yield snap(26, `${v} está libre y dist[${nm(u)}] = limit = ${limit}: es el final de un camino de aumento de longitud mínima.`);
        } else {
          yield snap(26, `${v} está libre, pero dist[${nm(u)}] = ${dist[u]} ≠ limit = ${limit}: ese camino no sería de longitud mínima, no se usa.`);
        }
      } else if (w === u) {
        yield snap(27, `${v} es la pareja actual de ${nm(u)}: esa arista del emparejamiento no baja de capa, se salta.`);
      } else if (dist[w] === dist[u] + 1) {
        yield snap(27, `${v} está emparejado con ${nm(w)} y dist[${nm(w)}] = dist[${nm(u)}] + 1 = ${dist[w]}: ${nm(w)} está en la capa siguiente. Bajamos con dfs(${nm(w)}).`);
        pathKeys.push(k);
        active = undefined;
        ok = yield* dfs(w);
        pathKeys.pop();
        cur = u;
        if (!ok) yield snap(27, `dfs(${nm(w)}) devolvió false: por ${nm(w)} no se llega a un derecho libre.`);
      } else {
        yield snap(27, `${v} está emparejado con ${nm(w)}, pero dist[${nm(w)}] = ${Number.isFinite(dist[w]) ? dist[w] : '∞'} ≠ dist[${nm(u)}] + 1 = ${dist[u] + 1}: no está en la capa siguiente.`);
      }
      if (ok) {
        active = k;
        mL[u] = j;
        mR[j] = u;
        yield snap(28, `mL[${nm(u)}] = ${v} y mR[${v}] = ${nm(u)}: ${nm(u)} se empareja con ${v}${w === -1 ? '' : ` (${nm(w)} ya se reubicó)`}.`);
        yield snap(29, 'return true.');
        active = undefined;
        leave();
        return true;
      }
      active = undefined;
    }
    dist[u] = INF;
    yield snap(32, `it[${nm(u)}] llegó al final de la lista: dist[${nm(u)}] = ∞ y return false. ${nm(u)} es un callejón sin salida en esta fase.`);
    leave();
    return false;
  }

  yield snap(37, 'mL y mR = −1: empezamos con el emparejamiento vacío.');
  while (true) {
    phase++;
    const ok = yield* bfs();
    if (!ok) {
      yield snap(40, 'bfs devolvió false: salimos del bucle.');
      break;
    }
    yield snap(40, `bfs devolvió true: fase ${phase}. Buscaremos un conjunto maximal de caminos de aumento mínimos, disjuntos entre sí.`);
    it.fill(0);
    showIt = true;
    yield snap(41, 'it[u] = 0 para todo u.');
    for (let u = 0; u < nL; u++) {
      if (mL[u] !== -1) continue;
      yield snap(43, `${nm(u)} está libre: dfs(${nm(u)}).`);
      const ok2 = yield* dfs(u);
      if (ok2) {
        res++;
        yield snap(43, `dfs(${nm(u)}) devolvió true: res = ${res}.`);
      } else {
        yield snap(43, `dfs(${nm(u)}) devolvió false: no hay camino de aumento mínimo disjunto desde ${nm(u)} en esta fase.`);
      }
    }
    stack.length = 0;
    pathKeys.length = 0;
    yield snap(44, `Fin de la fase ${phase}: res = ${res}. Tras ella, el camino de aumento más corto es estrictamente más largo.`);
  }

  freeReached.clear();
  yield snap(45, `return ${res}: emparejamiento máximo, de tamaño ${res}.`);
  for (const s of konigSteps(graph, b, mL, 45, [{ name: 'res', items: [res] }])) yield s;
}
