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

/** Nombre de un literal de 2-SAT: 2i es x_{i+1} y 2i+1 es ¬x_{i+1}. */
export function litName(l: number): string {
  return `${l % 2 === 1 ? '¬' : ''}x${Math.floor(l / 2) + 1}`;
}

/**
 * Aristas del grafo de implicaciones de una fórmula 2-SAT: la cláusula (a ∨ b)
 * da ¬a→b y ¬b→a. Se omiten las repetidas (p. ej. en una cláusula (a ∨ a)).
 */
export function implicationEdges(clauses: [number, number][]): { from: number; to: number }[] {
  const seen = new Set<string>();
  const edges: { from: number; to: number }[] = [];
  for (const [a, b] of clauses) {
    for (const [from, to] of [
      [a ^ 1, b],
      [b ^ 1, a],
    ]) {
      const key = `${from}-${to}`;
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push({ from, to });
    }
  }
  return edges;
}

/** Fórmula en texto: (x1 ∨ x2) ∧ (¬x1 ∨ x3) ∧ ... */
export function formulaText(clauses: [number, number][]): string {
  return clauses.map(([a, b]) => `(${litName(a)} ∨ ${litName(b)})`).join(' ∧ ');
}