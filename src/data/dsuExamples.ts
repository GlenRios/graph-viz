import type { Example } from '../algorithms/registry';
import type { DsuOp, Graph } from '../engine/types';

const dsuGraph = (n: number, dsuOps: DsuOp[]): Graph => ({ directed: true, nodes: [], edges: [], dsuSize: n, dsuOps });
const u = (a: number, b: number): DsuOp => ({ kind: 'union', a, b });
const f = (a: number): DsuOp => ({ kind: 'find', a });
const s = (a: number, b: number): DsuOp => ({ kind: 'same', a, b });

const chainOps = [u(0, 1), u(1, 2), u(2, 3), u(3, 4), u(4, 5), f(0), s(0, 5)];
const starOps = [u(1, 0), u(2, 0), u(3, 0), u(4, 0), u(5, 0), f(5), s(1, 4)];
const binomialOps = [u(0, 1), u(2, 3), u(4, 5), u(6, 7), u(0, 2), u(4, 6), u(0, 4)];

export const dsuNaiveExamples: Example[] = [
  {
    label: 'Cadena de uniones (peor caso)',
    graph: dsuGraph(6, chainOps),
    start: 0,
    caption: 'Cada unite(i, i+1) cuelga la raíz de i de i+1 y el árbol crece como un camino 0 → 1 → … → 5. Entonces find(0) recorre 5 aristas: el coste de una búsqueda llega a n − 1.',
  },
  {
    label: 'Mismos conjuntos, otro orden',
    graph: dsuGraph(6, starOps),
    start: 0,
    caption: 'Se forma el mismo conjunto {0, …, 5}, pero uniendo siempre contra 0 el árbol queda con todos los elementos colgando de la raíz y find(5) hace un solo paso. El ingenuo depende del orden de las uniones.',
  },
];

export const dsuBySizeExamples: Example[] = [
  {
    label: 'Las uniones de la cadena',
    graph: dsuGraph(6, chainOps),
    start: 0,
    caption: 'Son las mismas operaciones que dieron un camino en el ingenuo. Con unión por tamaño siempre se cuelga el árbol pequeño del grande, así que quedan todos los elementos colgando de la raíz 0 y find(0) hace 0 pasos.',
  },
  {
    label: 'Árbol binomial (altura log n)',
    graph: dsuGraph(8, [...binomialOps, f(7), s(3, 6)]),
    start: 0,
    caption: 'Unir siempre árboles de igual tamaño es el peor caso: tras 7 uniones el árbol de 8 elementos tiene altura 3 = log2 8, y find(7) sube 3 aristas. La altura nunca pasa de log2 n.',
  },
];

export const dsuPathCompressionExamples: Example[] = [
  {
    label: 'Compresión de un camino profundo',
    graph: dsuGraph(8, [...binomialOps, f(7), f(3), s(5, 7)]),
    start: 0,
    caption: 'Las mismas uniones que el árbol binomial: altura 3 y rango 3 en la raíz 0. find(7) recorre 7 → 6 → 4 → 0 y al volver cuelga 6 y 7 directamente de la raíz 0; find(3) recorre 3 → 2 → 0 y cuelga 3 de 0. Los rangos no cambian al comprimir.',
  },
  {
    label: 'Mezcla de uniones y consultas',
    graph: dsuGraph(10, [u(0, 1), u(2, 3), u(1, 3), u(4, 5), u(6, 7), u(5, 7), u(3, 7), u(8, 9), u(9, 0), f(6), s(2, 9), s(4, 8), u(2, 8), f(9)]),
    start: 0,
    caption: 'Diez elementos y 14 operaciones. Se ve cómo unite() también comprime, porque llama a find() dos veces, y cómo, una vez comprimido un camino, buscar de nuevo esos elementos cuesta una sola arista.',
  },
];
