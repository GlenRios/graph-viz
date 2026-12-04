import { edgeKey } from '../../engine/graphUtils';
import type { Graph } from '../../engine/types';

/** Árbol enraizado: padre, profundidad y hijos (en orden creciente de id) de cada vértice. */
export interface Rooted {
  n: number;
  root: number;
  parent: number[];
  depth: number[];
  kids: number[][];
}

/** Enraíza en `root` el árbol (no dirigido) del grafo. */
export function rootTree(graph: Graph, root: number): Rooted {
  const n = graph.nodes.length;
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const e of graph.edges) {
    adj[e.from].push(e.to);
    adj[e.to].push(e.from);
  }
  for (const a of adj) a.sort((x, y) => x - y);
  const parent = new Array<number>(n).fill(root);
  const depth = new Array<number>(n).fill(0);
  const kids: number[][] = Array.from({ length: n }, () => []);
  const stack = [root];
  const seen = new Array<boolean>(n).fill(false);
  seen[root] = true;
  while (stack.length > 0) {
    const v = stack.pop()!;
    for (const c of adj[v]) {
      if (seen[c]) continue;
      seen[c] = true;
      parent[c] = v;
      depth[c] = depth[v] + 1;
      kids[v].push(c);
      stack.push(c);
    }
  }
  return { n, root, parent, depth, kids };
}

/** Claves de las aristas del camino que sube de `a` hasta su antecesor `top`. */
export function upPath(t: Rooted, a: number, top: number): string[] {
  const keys: string[] = [];
  for (let x = a; x !== top; x = t.parent[x]) keys.push(edgeKey(x, t.parent[x], false));
  return keys;
}

/** Vértices del camino que sube de `a` hasta `top`, ambos incluidos. */
export function upVertices(t: Rooted, a: number, top: number): number[] {
  const vs = [a];
  for (let x = a; x !== top; x = t.parent[x]) vs.push(t.parent[x]);
  return vs;
}

/** Referencia: LCA subiendo por los padres (solo para comprobar). */
export function naiveLca(t: Rooted, u: number, v: number): number {
  while (t.depth[u] > t.depth[v]) u = t.parent[u];
  while (t.depth[v] > t.depth[u]) v = t.parent[v];
  while (u !== v) {
    u = t.parent[u];
    v = t.parent[v];
  }
  return u;
}
