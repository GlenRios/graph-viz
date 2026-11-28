import type { Graph } from '../../engine/types';

/**
 * Grafo de condensación: un vértice por componente (en el centroide de sus
 * vértices) y una arista a→b por cada par de componentes unidas por alguna arista.
 */
export function condensation(
  graph: Graph,
  comp: Record<number, number>,
  nComp: number,
): { graph: Graph; labels: Record<number, string> } {
  const byId = new Map(graph.nodes.map((n) => [n.id, n] as const));
  const members: number[][] = Array.from({ length: nComp }, () => []);
  for (const n of graph.nodes) members[comp[n.id]].push(n.id);

  const nodes = members.map((m, c) => {
    const pts = m.map((id) => byId.get(id)!);
    return {
      id: c,
      x: pts.reduce((s, q) => s + q.x, 0) / pts.length,
      y: pts.reduce((s, q) => s + q.y, 0) / pts.length,
    };
  });

  const seen = new Set<string>();
  const edges: { from: number; to: number }[] = [];
  for (const e of graph.edges) {
    const a = comp[e.from];
    const b = comp[e.to];
    if (a === b || seen.has(`${a}-${b}`)) continue;
    seen.add(`${a}-${b}`);
    edges.push({ from: a, to: b });
  }

  return {
    graph: { directed: true, nodes, edges },
    labels: Object.fromEntries(members.map((m, c) => [c, `{${m.join(',')}}`])),
  };
}