import type { Example } from '../algorithms/registry';
import { layoutNary } from '../algorithms/strings/layout';
import type { LNode } from '../algorithms/strings/layout';
import type { Graph } from '../engine/types';

/** Árbol dado por el padre de cada vértice (el de la raíz, 0, se ignora) y el color de cada vértice. */
export function coloredTree(parents: number[], colors: number[]): Graph {
  const nodes: LNode[] = parents.map((_, i) => ({ uid: i, text: String(i), kids: [] }));
  for (let i = 1; i < parents.length; i++) nodes[parents[i]].kids.push({ label: '', node: nodes[i] });
  return { ...layoutNary(nodes[0]).graph, colors };
}

export const generalTree = coloredTree([-1, 0, 0, 0, 1, 1, 2, 4, 4, 6], [1, 2, 1, 3, 2, 1, 2, 2, 3, 1]);
export const leftLeafTree = coloredTree([-1, 0, 0, 2, 2, 3, 3, 4, 4, 5], [1, 3, 2, 1, 2, 3, 3, 1, 2, 3]);
export const binaryTree = coloredTree([-1, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6], [8, 1, 3, 2, 3, 4, 5, 4, 5, 6, 7, 6, 7, 8, 9]);
export const chainTree = coloredTree([-1, 0, 1, 2, 3, 4, 5, 6], [1, 2, 1, 3, 1, 2, 3, 1]);

export const smallToLargeExamples: Example[] = [
  {
    label: 'Árbol de 10 vértices',
    graph: generalTree,
    start: 0,
    caption:
      'Raíz 0; la etiqueta cN sobre cada nodo es su color. En el subárbol de la raíz los colores 1 y 2 aparecen cuatro veces cada uno y empatan, así que res[0] = 1 + 2 = 3. En todo el recorrido solo se mueven 5 entradas de mapas pequeños.',
  },
  {
    label: 'Primer hijo pequeño (hay intercambio)',
    graph: leftLeafTree,
    start: 0,
    caption:
      'El primer hijo de 0 es la hoja 1 y el segundo, el vértice 2, tiene 8 vértices. 0 adopta primero el mapa de 1 (sin copiar nada); al volver de 2, su mapa tiene 3 colores frente a 1, así que se intercambian los punteros y solo se mueve la entrada de la hoja. res[0] = 3 porque el color 3 aparece 4 veces y los colores 1 y 2, 3 veces.',
  },
  {
    label: 'Árbol binario completo',
    graph: binaryTree,
    start: 0,
    caption:
      'Los colores son distintos dentro de cada mitad (1 a 7 a la izquierda, 3 a 9 a la derecha), así que cada mapa tiene tantas entradas como vértices tiene su subárbol y en cada vértice se mueve el menor de los dos mapas: 1 entrada en cada uno de los 4 vértices de la capa inferior, 3 en cada uno de los 2 de la capa media y 7 en la raíz. Son 17 movimientos, muy por debajo de n·log2 n ≈ 58. En la raíz los colores 3 a 7 y el 8 (que también es el color de la raíz) aparecen dos veces, así que res[0] = 3 + 4 + 5 + 6 + 7 + 8 = 33.',
  },
  {
    label: 'Camino (nada que mover)',
    graph: chainTree,
    start: 0,
    caption:
      'Un camino 0–1–…–7. Cada vértice tiene un solo hijo y adopta su mapa sin copiar nada: 0 entradas movidas, solo las 8 operaciones add de los colores propios. Los empates se ven en res[3] = 4 (los colores 1 y 3 aparecen dos veces) y en res[5] = 6 (los tres colores aparecen una vez).',
  },
];

export const sackExamples: Example[] = [
  {
    label: 'Árbol de 10 vértices',
    graph: generalTree,
    start: 0,
    caption:
      'Las aristas gruesas, que se marcan en el preprocesamiento, llevan a los hijos pesados: 1 (de 0), 4 (de 1), 6 (de 2), 7 (de 4) y 9 (de 6). Los hijos ligeros son 2 y 3 (de 0), 5 (de 1) y 8 (de 4), con 6 vértices entre todos sus subárboles. Hay 16 add (10 por los colores propios y 6 por los subárboles ligeros) y 6 borrados.',
  },
  {
    label: 'Primer hijo pequeño',
    graph: leftLeafTree,
    start: 0,
    caption:
      'Aquí el hijo pesado de 0 es 2, con 8 vértices, y el único ligero es la hoja 1: al volver de 2, la bolsa ya contiene su subárbol entero y solo hay que sumar 1 vértice más para tener el de 0. Los ligeros del árbol son 1, 4, 6 y 8 (6 vértices en total): 16 add y 6 borrados.',
  },
  {
    label: 'Árbol binario completo',
    graph: binaryTree,
    start: 0,
    caption:
      'En cada vértice el hijo izquierdo es el pesado (empatan en tamaño y gana el primero) y el derecho es ligero. Cada vértice se suma una vez por su color propio y una vez por cada arista ligera de su camino a la raíz: 32 add = 15 + 17, y 17 borrados. En los árboles binarios completos la suma llega a Θ(n log n): en promedio, la mitad de las aristas de un camino hasta una hoja son ligeras.',
  },
  {
    label: 'Camino (todo es pesado)',
    graph: chainTree,
    start: 0,
    caption:
      'Un camino 0–1–…–7: todos los hijos son pesados, no hay aristas ligeras y la bolsa solo crece. Cada vértice se suma una sola vez (8 add) y no se borra nada, así que aquí la técnica no cuesta más que un recorrido.',
  },
];
