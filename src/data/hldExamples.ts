import type { Example } from '../algorithms/registry';
import type { Graph, PathOp } from '../engine/types';
import { plainTree } from './centroidExamples';

const q = (a: number, b: number): PathOp => ({ kind: 'query', a, b });
const u = (a: number, b: number): PathOp => ({ kind: 'update', a, b });

export const hldGeneral: Graph = {
  ...plainTree([-1, 0, 0, 1, 1, 2, 2, 3, 3, 4, 6, 6]),
  values: [5, 3, 8, 2, 7, 1, 9, 4, 6, 2, 3, 5],
  pathOps: [q(7, 10), q(8, 9), u(6, 1), q(5, 11), q(9, 10)],
};
export const hldCaterpillar: Graph = {
  ...plainTree([-1, 0, 1, 2, 3, 4, 0, 1, 2, 3, 4]),
  values: [4, 1, 6, 2, 5, 3, 7, 2, 1, 8, 2],
  pathOps: [q(6, 10), q(7, 9), u(3, 9), q(5, 6)],
};
export const hldBinary: Graph = {
  ...plainTree([-1, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6]),
  values: [1, 5, 3, 2, 9, 4, 6, 7, 8, 1, 2, 3, 4, 5, 6],
  pathOps: [q(7, 14), q(9, 10), u(4, 1), q(8, 12), q(3, 4)],
};

export const hldExamples: Example[] = [
  { label: 'Árbol de 12 vértices', graph: hldGeneral, start: 0, caption:
      'Las etiquetas v=… son los valores. El preprocesamiento deja 6 cadenas (cabezas 0, 2, 4, 5, 8 y 11); la cadena principal es 0–1–3–7 y las aristas gruesas son las pesadas. query(7, 10) cruza dos cadenas y da 9; query(8, 9) da 7; update(6, 1) baja el valor del 6 de 9 a 1, y entonces query(5, 11) da 8 y query(9, 10) también 8.' },
  { label: 'Oruga (cadena larga con hojas)', graph: hldCaterpillar, start: 0, caption:
      'Una oruga: la columna vertebral 0–1–2–3–4–5 es una sola cadena y cada hoja es una cadena de un vértice (6 cadenas). query(6, 10) da 7, query(7, 9) da 8, update(3, 9) sube el valor del 3 a 9 y query(5, 6) da 9. Cada consulta recorre a lo sumo dos aristas ligeras.' },
  { label: 'Árbol binario completo (15)', graph: hldBinary, start: 0, caption:
      'En el árbol binario completo hay 8 cadenas (cabezas 0, 2, 4, 6, 8, 10, 12 y 14). Las consultas son query(7, 14) = 7, query(9, 10) = 9, update(4, 1) y query(8, 12) = 8, query(3, 4) = 5. Un camino entre dos hojas atraviesa pocas aristas ligeras, de acuerdo con la cota log2 n.' },
];
