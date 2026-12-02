import type { Example } from '../algorithms/registry';
import type { Graph, RangeOp } from '../engine/types';

const arrGraph = (array: number[], rangeOps: RangeOp[]): Graph => ({ directed: false, nodes: [], edges: [], array, rangeOps });
const q = (l: number, r: number): RangeOp => ({ kind: 'query', l, r });
const u = (i: number, value: number): RangeOp => ({ kind: 'update', l: i, value });

export const segmentTreeExamples: Example[] = [
  {
    label: 'Ocho elementos',
    graph: arrGraph([2, 5, 1, 4, 9, 3, 7, 6], [q(1, 5), q(0, 7), u(3, 5), q(2, 4), q(6, 6)]),
    start: 0,
    caption: 'Con n = 8 el árbol es perfecto. La consulta (1, 5) se descompone en 3 segmentos disjuntos; la actualización de la posición 3 solo toca los 4 nodos de su camino.',
  },
  {
    label: 'Siete elementos',
    graph: arrGraph([5, -2, 8, 1, 9, -4, 7], [q(0, 3), q(2, 6), u(4, -3), q(2, 6), u(0, 10), q(0, 6)]),
    start: 0,
    caption: 'Con n = 7 los segmentos no son todos de la misma longitud. Los números negativos también valen: solo hace falta que la operación sea la suma.',
  },
];

export const fenwickExamples: Example[] = [
  {
    label: 'Ocho elementos',
    graph: arrGraph([3, 2, -1, 6, 5, 4, -3, 3], [q(3, 7), u(3, 5), q(1, 8), q(5, 5), u(8, -2), q(2, 6)]),
    start: 0,
    caption: 'Índices desde 1. Con n = 8 el árbol es una sola raíz (8). El número sobre cada nodo es el rango que cubre; prefix(7) suma bit[7], bit[6] y bit[4].',
  },
  {
    label: 'Seis elementos',
    graph: arrGraph([4, 1, 7, 2, 6, 3], [q(2, 5), u(1, 3), q(1, 6), u(4, 4), q(3, 4)]),
    start: 0,
    caption: 'Con n = 6 no es una potencia de 2, y el árbol queda en dos partes: raíces 4 y 6.',
  },
];

export const sparseTableExamples: Example[] = [
  {
    label: 'Ocho elementos',
    graph: arrGraph([5, 2, 4, 7, 1, 3, 6, 8], [q(0, 3), q(1, 5), q(2, 6), q(0, 7), q(3, 3)]),
    start: 0,
    caption: 'Mínimos de rango. La consulta (1, 5) mide 5: k = 2, y se cubre con dos bloques de 4, [1, 4] y [2, 5], que se solapan en tres posiciones.',
  },
  {
    label: 'Diez elementos',
    graph: arrGraph([9, 3, 7, 3, 8, 1, 6, 2, 5, 4], [q(0, 9), q(2, 8), q(4, 4), q(6, 9)]),
    start: 0,
    caption: 'Con valores repetidos (el 3 aparece dos veces) y n = 10, que no es potencia de 2: la última fila tiene solo 3 celdas.',
  },
];
