import type { Example } from '../algorithms/registry';
import { layoutNary } from '../algorithms/strings/layout';
import type { LNode } from '../algorithms/strings/layout';
import type { Graph, NearOp } from '../engine/types';

/** Árbol dado por el padre de cada vértice (el de la raíz, 0, se ignora). */
export function plainTree(parents: number[]): Graph {
  const nodes: LNode[] = parents.map((_, i) => ({ uid: i, text: String(i), kids: [] }));
  for (let i = 1; i < parents.length; i++) nodes[parents[i]].kids.push({ label: '', node: nodes[i] });
  return layoutNary(nodes[0]).graph;
}

export const generalTree12 = plainTree([-1, 0, 0, 1, 1, 2, 2, 3, 3, 4, 6, 6]);
export const pathTree8 = plainTree([-1, 0, 1, 2, 3, 4, 5, 6]);
export const binaryTree15 = plainTree([-1, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6]);

export const centroidBuildExamples: Example[] = [
  { label: 'Árbol de 12 vértices', graph: generalTree12, start: 0, caption:
      'Raíz 0. El centroide de todo el árbol es 0: sus componentes tienen 6 vértices (el subárbol de 1) y 5 (el de 2), y 6 ≤ ⌊12/2⌋. Después, el centroide de la componente de 1 es 1 y el de la de 2 es 6. El árbol de centroides resultante tiene altura 3, que es ⌊log2 12⌋. Cada etiqueta L es el nivel del centroide.' },
  { label: 'Camino de 8 vértices', graph: pathTree8, start: 0, caption:
      'En un camino de 8 vértices el centroide es el 3 (deja componentes de 3 y 4 vértices) y la recursión parte cada camino por la mitad: los niveles llegan a 3, que es exactamente ⌊log2 8⌋, así que la cota de la teoría se alcanza. El árbol original tiene altura 7; el árbol de centroides, 3.' },
  { label: 'Árbol binario completo (15)', graph: binaryTree15, start: 0, caption:
      'En el árbol binario completo el centroide de cada componente es su raíz, así que el árbol de centroides coincide con el original: cpar es el padre de cada vértice y los niveles son las profundidades 0 a 3.' },
];

const q = (v: number): NearOp => ({ kind: 'query', v });
const m = (v: number): NearOp => ({ kind: 'mark', v });

export const nearGeneral: Graph = { ...generalTree12, nearOps: [q(5), m(7), q(8), q(10), m(11), q(10), q(0), m(0), q(4)] };
export const nearPath: Graph = { ...pathTree8, nearOps: [m(0), q(7), m(7), q(3), q(4), m(4), q(6)] };

export const nearestMarkedExamples: Example[] = [
  { label: 'Árbol de 12 vértices', graph: nearGeneral, start: 0, caption:
      'El árbol de 12 vértices de la página anterior. Al principio no hay marcados y la consulta del 5 devuelve ∞. Tras marcar el 7, la del 8 da 2 (8–3–7) y la del 10 da 6. Tras marcar el 11, la del 10 da 2 (10–6–11) y la del 0 da 3 (empatan 0–1–3–7 y 0–2–6–11). Tras marcar el 0, la del 4 da 2 (4–1–0). Las respuestas son ∞, 2, 6, 2, 3, 2.' },
  { label: 'Camino de 8 vértices', graph: nearPath, start: 0, caption:
      'Un camino 0–1–…–7. Se marca el 0 y la consulta del 7 da 7; se marca el 7 y la del 3 da 3 (hasta el 0; hasta el 7 son 4) y la del 4 también 3; se marca el 4 y la del 6 da 1 (hasta el 7). Las respuestas son 7, 3, 3, 1.' },
];
