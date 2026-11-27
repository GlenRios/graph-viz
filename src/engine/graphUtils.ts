import type { Graph } from './types';

/**
 * Clave única de una arista. En grafos no dirigidos (u,v) y (v,u) son la
 * misma arista, así que se ordena el par.
 */
export function edgeKey(a: number, b: number, directed: boolean): string {
  return directed || a < b ? `${a}-${b}` : `${b}-${a}`;
}

export interface Neighbor {
  to: number;
  key: string;
  weight?: number;
}

/** Vecinos de u, ordenados por id para que la animación sea determinista. */
export function neighbors(graph: Graph, u: number): Neighbor[] {
  const result: Neighbor[] = [];
  for (const e of graph.edges) {
    const key = edgeKey(e.from, e.to, graph.directed);
    if (e.from === u) {
      result.push({ to: e.to, key, weight: e.weight });
    } else if (!graph.directed && e.to === u) {
      result.push({ to: e.from, key, weight: e.weight });
    }
  }
  return result.sort((a, b) => a.to - b.to);
}

/** Formatea una distancia; el infinito se muestra como ∞. */
export function fmtDist(d: number): string {
  return Number.isFinite(d) ? String(d) : '∞';
}

/** Suma escrita como texto; los sumandos negativos van entre paréntesis. */
export function fmtAdd(a: number, b: number): string {
  return b < 0 ? `${a} + (${b})` : `${a} + ${b}`;
}