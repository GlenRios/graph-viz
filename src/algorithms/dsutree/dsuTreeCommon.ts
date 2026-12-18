import type { Graph } from '../../engine/types';
import type { Rooted } from '../lca/lcaCommon';

/** Color de cada vértice del grafo (0 si el grafo no los trae). */
export function colorsOf(graph: Graph): number[] {
  return graph.nodes.map((_, i) => graph.colors?.[i] ?? 0);
}

/** Referencia: para cada vértice v, suma de los colores dominantes (los más frecuentes) de su subárbol. */
export function bruteDominantSums(t: Rooted, col: number[]): number[] {
  const out = new Array<number>(t.n).fill(0);
  for (let v = 0; v < t.n; v++) {
    const count = new Map<number, number>();
    const stack = [v];
    while (stack.length > 0) {
      const x = stack.pop()!;
      count.set(col[x], (count.get(col[x]) ?? 0) + 1);
      for (const c of t.kids[x]) stack.push(c);
    }
    let best = 0;
    for (const k of count.values()) best = Math.max(best, k);
    let s = 0;
    for (const [c, k] of count) if (k === best) s += c;
    out[v] = s;
  }
  return out;
}

/** Tamaño del subárbol de cada vértice. */
export function subtreeSizes(t: Rooted): number[] {
  const sz = new Array<number>(t.n).fill(1);
  const order: number[] = [];
  const stack = [t.root];
  while (stack.length > 0) {
    const v = stack.pop()!;
    order.push(v);
    for (const c of t.kids[v]) stack.push(c);
  }
  for (let i = order.length - 1; i > 0; i--) sz[t.parent[order[i]]] += sz[order[i]];
  return sz;
}
