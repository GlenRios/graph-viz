import type { Graph } from '../../engine/types';
import { layoutNary } from '../strings/layout';
import type { LNode } from '../strings/layout';

/** Listas de adyacencia del árbol, con los vecinos en orden creciente de id. */
export function adjOf(graph: Graph): number[][] {
  const adj: number[][] = Array.from({ length: graph.nodes.length }, () => []);
  for (const e of graph.edges) {
    adj[e.from].push(e.to);
    adj[e.to].push(e.from);
  }
  for (const a of adj) a.sort((x, y) => x - y);
  return adj;
}

export interface Decomposition {
  n: number;
  /** Padre de cada vértice en el árbol de centroides (-1 en la raíz). */
  cpar: number[];
  /** Nivel de cada vértice en el árbol de centroides (la raíz tiene nivel 0). */
  level: number[];
  /** dist[l][v]: distancia de v a su antecesor centroide de nivel l (solo definida si l <= level[v]). */
  dist: number[][];
  /** Tamaño de la componente de la que cada vértice fue centroide. */
  compSize: number[];
  /** Centroides en el orden en que se eligen. */
  order: number[];
}

/**
 * Referencia sin animación: la misma descomposición que hace el código mostrado
 * (se empieza en `root`; los vecinos se recorren en orden creciente).
 */
export function decompose(graph: Graph, root: number): Decomposition {
  const n = graph.nodes.length;
  const adj = adjOf(graph);
  const removed = new Array<boolean>(n).fill(false);
  const sz = new Array<number>(n).fill(0);
  const cpar = new Array<number>(n).fill(-1);
  const level = new Array<number>(n).fill(0);
  const compSize = new Array<number>(n).fill(0);
  const dist: number[][] = [];
  const order: number[] = [];
  const calcSize = (v: number, p: number): number => {
    sz[v] = 1;
    for (const u of adj[v]) if (u !== p && !removed[u]) sz[v] += calcSize(u, v);
    return sz[v];
  };
  const findCentroid = (v: number, p: number, total: number): number => {
    for (const u of adj[v]) if (u !== p && !removed[u] && sz[u] > Math.floor(total / 2)) return findCentroid(u, v, total);
    return v;
  };
  const collect = (v: number, p: number, l: number, d: number) => {
    (dist[l] ??= new Array<number>(n).fill(-1))[v] = d;
    for (const u of adj[v]) if (u !== p && !removed[u]) collect(u, v, l, d + 1);
  };
  const go = (v: number, parent: number, lvl: number) => {
    const total = calcSize(v, -1);
    const c = findCentroid(v, -1, total);
    collect(c, -1, lvl, 0);
    removed[c] = true;
    cpar[c] = parent;
    level[c] = lvl;
    compSize[c] = total;
    order.push(c);
    for (const u of adj[c]) if (!removed[u]) go(u, c, lvl + 1);
  };
  go(root, -1, 0);
  return { n, cpar, level, dist, compSize, order };
}

/** Dibuja el árbol de centroides (mismos ids que el árbol original) con el layout de árboles n-arios. */
export function centroidTreeGraph(cpar: number[]): Graph {
  const nodes: LNode[] = cpar.map((_, i) => ({ uid: i, text: String(i), kids: [] }));
  let root = 0;
  for (let i = 0; i < cpar.length; i++) {
    if (cpar[i] < 0) root = i;
    else nodes[cpar[i]].kids.push({ label: '', node: nodes[i] });
  }
  for (const nd of nodes) nd.kids.sort((a, b) => a.node.uid - b.node.uid);
  return layoutNary(nodes[root]).graph;
}
