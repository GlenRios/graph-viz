import type { Example } from '../algorithms/registry';
import { layoutNary } from '../algorithms/strings/layout';
import type { LNode } from '../algorithms/strings/layout';
import type { Graph } from '../engine/types';

/** Árbol dado por el padre de cada vértice (el de la raíz, 0, se ignora) y la lista de consultas. */
function treeGraph(parents: number[], queries: [number, number][]): Graph {
  const nodes: LNode[] = parents.map((_, i) => ({ uid: i, text: String(i), kids: [] }));
  for (let i = 1; i < parents.length; i++) nodes[parents[i]].kids.push({ label: '', node: nodes[i] });
  return { ...layoutNary(nodes[0]).graph, queries };
}

const bushy = treeGraph([-1, 0, 0, 0, 1, 1, 2, 4, 4, 6], [[7, 8], [7, 5], [9, 7], [3, 3], [8, 1]]);
const chain = treeGraph([-1, 0, 1, 2, 3, 4, 5, 6, 3, 8], [[7, 9], [9, 6], [5, 7], [8, 9]]);

export const lcaBinaryLiftingExamples: Example[] = [
  {
    label: 'Árbol de 10 vértices',
    graph: bushy,
    start: 0,
    caption:
      'Raíz 0. lca(7, 8) = 4 (hermanos); lca(7, 5) = 1; lca(9, 7) = 0 (solo se juntan en la raíz); lca(3, 3) = 3; lca(8, 1) = 1 (uno es antecesor del otro y el algoritmo termina al igualar las profundidades).',
  },
  {
    label: 'Camino largo con una rama',
    graph: chain,
    start: 0,
    caption:
      'Un camino 0–1–…–7 con una rama 3–8–9. Con profundidad hasta 7 hacen falta saltos de 1, 2 y 4: lca(7, 9) = 3 y lca(9, 6) = 3 muestran el segundo bucle, que salta desde arriba (de mayor a menor k) sin pasarse; lca(5, 7) = 5 y lca(8, 9) = 8 son casos de antecesor.',
  },
];

export const lcaEulerTourExamples: Example[] = [
  {
    label: 'Árbol de 10 vértices',
    graph: bushy,
    start: 0,
    caption:
      'Raíz 0; el recorrido de Euler tiene 2·10 − 1 = 19 entradas. lca(7, 8) = 4; lca(7, 5) = 1; lca(9, 7) = 0; lca(3, 3) = 3 (l = r, un bloque de una entrada); lca(8, 1) = 1.',
  },
  {
    label: 'Camino largo con una rama',
    graph: chain,
    start: 0,
    caption:
      'El mismo árbol de camino con una rama: lca(7, 9) = 3, lca(9, 6) = 3, lca(5, 7) = 5 y lca(8, 9) = 8. El recorrido baja por el camino y vuelve, así que la profundidad forma una montaña con valles donde están los LCA.',
  },
];
