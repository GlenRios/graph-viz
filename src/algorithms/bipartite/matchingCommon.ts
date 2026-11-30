import type { EdgeState, Graph, NodeState, Step, StructureSnapshot } from '../../engine/types';
import { edgeKey } from '../../engine/graphUtils';

/** Vista de un grafo bipartito: lado izquierdo = ids menores que leftCount. */
export interface Bip {
  nL: number;
  nR: number;
  /** Para cada vértice izquierdo u, los índices j (0..nR-1) de sus vecinos derechos, en orden. */
  adj: number[][];
  /** Nombre de un vértice por su id. */
  nm: (id: number) => string;
  /** Id del j-ésimo vértice derecho. */
  rid: (j: number) => number;
  /** Clave de la arista (u, j) en edgeStates. */
  key: (u: number, j: number) => string;
}

export function bipOf(graph: Graph): Bip {
  const nL = graph.leftCount ?? graph.nodes.length / 2;
  const nR = graph.nodes.length - nL;
  const adj: number[][] = Array.from({ length: nL }, () => []);
  for (const e of graph.edges) adj[e.from].push(e.to - nL);
  for (const list of adj) list.sort((a, b) => a - b);
  const names = new Map(graph.nodes.map((n) => [n.id, n.label ?? String(n.id)] as const));
  return {
    nL,
    nR,
    adj,
    nm: (id) => names.get(id) ?? String(id),
    rid: (j) => nL + j,
    key: (u, j) => edgeKey(u, nL + j, false),
  };
}

/**
 * Los dos pasos finales de los algoritmos de emparejamiento máximo (no forman
 * parte del código): los vértices alcanzables por caminos alternantes desde los
 * izquierdos libres (Z), y la cobertura mínima de König K = (L \ Z) ∪ (R ∩ Z).
 * Con el emparejamiento máximo, |K| = |M|; si no es perfecto, Z ∩ L viola Hall.
 */
export function konigSteps(graph: Graph, b: Bip, mL: number[], line: number, extra: StructureSnapshot[]): Step[] {
  const { nL, nR, adj, nm, rid, key } = b;
  const mR: number[] = Array(nR).fill(-1);
  mL.forEach((j, u) => {
    if (j >= 0) mR[j] = u;
  });
  const zL = new Set<number>();
  const zR = new Set<number>();
  const queue: number[] = [];
  for (let u = 0; u < nL; u++) {
    if (mL[u] === -1) {
      zL.add(u);
      queue.push(u);
    }
  }
  while (queue.length > 0) {
    const u = queue.shift()!;
    for (const j of adj[u]) {
      if (mL[u] === j || zR.has(j)) continue;
      zR.add(j);
      const w = mR[j];
      if (w >= 0 && !zL.has(w)) {
        zL.add(w);
        queue.push(w);
      }
    }
  }
  const matched = new Set<string>();
  mL.forEach((j, u) => {
    if (j >= 0) matched.add(key(u, j));
  });
  const baseEdges = (alternating: boolean): Record<string, EdgeState> => {
    const out: Record<string, EdgeState> = {};
    for (const e of graph.edges) {
      const u = e.from;
      const j = e.to - nL;
      const k = key(u, j);
      out[k] = matched.has(k) ? 'tree' : alternating && zL.has(u) && zR.has(j) ? 'active' : 'default';
    }
    return out;
  };
  const free = [...Array(nL).keys()].filter((u) => mL[u] === -1);
  const size = mL.filter((j) => j >= 0).length;
  const zNames = [...[...zL].map((u) => nm(u)), ...[...zR].map((j) => nm(rid(j)))];

  const states1: Record<number, NodeState> = {};
  for (const n of graph.nodes) states1[n.id] = 'default';
  for (const u of zL) states1[u] = 'visited';
  for (const j of zR) states1[rid(j)] = 'visited';
  const step1: Step = {
    line,
    note:
      free.length === 0
        ? `Emparejamiento perfecto: no hay vértices izquierdos libres, Z = ∅ y la cobertura de König es todo el lado izquierdo.`
        : `Z = vértices alcanzables por caminos alternantes (arista libre de izquierda a derecha, arista del emparejamiento de derecha a izquierda) desde los izquierdos libres {${free.map(nm).join(', ')}}: Z = {${zNames.join(', ')}}. Como el emparejamiento es máximo, ningún derecho libre está en Z (habría un camino de aumento).`,
    nodeStates: states1,
    edgeStates: baseEdges(true),
    structures: [{ name: 'Z (alcanzables alternando)', items: zNames }, ...extra],
  };

  const cover = [...Array(nL).keys()].filter((u) => !zL.has(u)).map((u) => nm(u));
  cover.push(...[...zR].map((j) => nm(rid(j))));
  const states2: Record<number, NodeState> = {};
  for (const n of graph.nodes) states2[n.id] = 'default';
  for (let u = 0; u < nL; u++) if (!zL.has(u)) states2[u] = 'alt';
  for (const j of zR) states2[rid(j)] = 'alt';
  const S = [...zL].sort((a, c) => a - c);
  const nS = [...zR].sort((a, c) => a - c);
  const hall =
    size < nL
      ? ` No hay emparejamiento que cubra todo el lado izquierdo: S = Z ∩ L = {${S.map(nm).join(', ')}} tiene |S| = ${S.length} y su conjunto de vecinos N(S) = Z ∩ R = {${nS.map((j) => nm(rid(j))).join(', ')}} tiene |N(S)| = ${nS.length} < |S|, así que se viola la condición de Hall.`
      : ' El emparejamiento cubre todo el lado izquierdo (se cumple la condición de Hall).';
  const step2: Step = {
    line,
    note: `Cobertura de König K = (L \\ Z) ∪ (R ∩ Z) = {${cover.join(', ')}}: |K| = ${cover.length} = |M| = ${size}. Todo vértice de K está emparejado y ninguna arista del emparejamiento tiene sus dos extremos en K, y K toca todas las aristas del grafo.${hall}`,
    nodeStates: states2,
    edgeStates: baseEdges(false),
    structures: [
      { name: 'Cobertura mínima K', items: cover },
      ...(size < nL
        ? [{ name: 'Violador de Hall S → N(S)', items: [`{${S.map(nm).join(', ')}} → {${nS.map((j) => nm(rid(j))).join(', ')}}`] }]
        : []),
      ...extra,
    ],
  };
  return [step1, step2];
}
