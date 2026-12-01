import { opsGraph } from '../algorithms/bst/treeCommon';
import type { Example } from '../algorithms/registry';
import type { TreeOp } from '../engine/types';

const ins = (key: number, priority?: number): TreeOp => ({ kind: 'insert', key, priority });
const sea = (key: number): TreeOp => ({ kind: 'search', key });
const del = (key: number): TreeOp => ({ kind: 'delete', key });
const insAll = (...keys: number[]): TreeOp[] => keys.map((k) => ins(k));
const example = (label: string, ops: TreeOp[], caption: string): Example => ({
  label,
  graph: opsGraph(ops),
  start: 0,
  caption,
});

export const bstExamples: Example[] = [
  example(
    'Altas, búsquedas y bajas',
    [...insAll(50, 30, 70, 20, 40, 60, 80, 65, 35), sea(65), sea(45), del(20), del(30), del(50)],
    'Nueve inserciones, dos búsquedas (65 está; 45 no) y tres borrados: una hoja (20), un nodo con un solo hijo (30) y un nodo con dos hijos (50), que se sustituye por su sucesor, 60.',
  ),
  example(
    'Claves en orden creciente',
    [...insAll(10, 20, 30, 40, 50, 60, 70), sea(70)],
    'Siete inserciones con las claves ya ordenadas: cada clave nueva cuelga a la derecha de la anterior y el árbol degenera en una lista. Buscar 70 recorre los siete nodos.',
  ),
];

export const avlExamples: Example[] = [
  example(
    'Los cuatro casos de rotación',
    [...insAll(7, 18, 12, 8, 11, 2, 14, 20, 5), del(8)],
    'Nueve inserciones que provocan los cuatro casos: derecha-izquierda (al insertar 12), derecha-derecha (11), izquierda-izquierda (2) e izquierda-derecha (5). El borrado de 8 también obliga a rotar. El número sobre cada nodo es su altura h.',
  ),
  example(
    'Claves en orden creciente',
    [...insAll(1, 2, 3, 4, 5, 6, 7, 8, 9, 10), sea(10)],
    'Con el mismo orden que dejaba el árbol de búsqueda simple convertido en una lista, el AVL rota a tiempo y mantiene la altura logarítmica.',
  ),
];

export const rbtExamples: Example[] = [
  example(
    'Altas y bajas con todos los casos',
    [...insAll(12, 16, 4, 13, 11, 15, 5, 8, 14), del(15), del(12), del(13), del(8), del(16)],
    'Nueve inserciones que usan los tres casos de insertFix y cinco borrados que recorren los cuatro casos de eraseFix (el nodo doblemente negro se marca con un anillo, y se dibuja como NIL cuando es el centinela).',
  ),
  example(
    'Claves en orden creciente',
    [...insAll(1, 2, 3, 4, 5, 6, 7, 8, 9, 10), sea(10)],
    'Con las claves ya ordenadas, los recoloreos y las rotaciones mantienen el árbol equilibrado.',
  ),
];

export const splayExamples: Example[] = [
  example(
    'Altas, accesos y bajas',
    [...insAll(5, 3, 8, 1, 4, 7, 9), sea(1), sea(8), sea(4), sea(6), del(4), del(9)],
    'Siete inserciones (cada clave nueva acaba en la raíz), cuatro búsquedas (la de 6 falla, y aun así se hace splay del último nodo visitado) y dos borrados, que parten el árbol en dos y lo vuelven a unir.',
  ),
  example(
    'Acceso a claves consecutivas',
    [...insAll(1, 2, 3, 4, 5, 6, 7, 8), sea(1), sea(2), sea(3)],
    'Insertar 1…8 en orden deja el árbol como una lista. Buscar 1 cuesta 7 rotaciones, pero deja el árbol reorganizado: buscar 2 cuesta 4 y buscar 3, 3.',
  ),
];

export const treapExamples: Example[] = [
  example(
    'Prioridades dadas',
    [ins(50, 50), ins(30, 30), ins(70, 35), ins(20, 20), ins(40, 45), ins(60, 40), ins(80, 25), ins(35, 95), sea(60), del(35)],
    'El número sobre cada nodo es su prioridad. Insertar 40 (prioridad 45) obliga a una rotación y 60 (prioridad 40), a otra. 35 tiene prioridad 95: entra como hoja y sube con tres rotaciones hasta la raíz; al borrarlo baja con dos rotaciones hasta ser una hoja.',
  ),
  example(
    'Claves en orden creciente',
    [ins(1, 30), ins(2, 60), ins(3, 20), ins(4, 90), ins(5, 25), ins(6, 55), ins(7, 10)],
    'Las claves llegan ordenadas, pero las prioridades las colocan como un árbol equilibrado: la forma del treap solo depende de las claves y de las prioridades, no del orden de inserción.',
  ),
];
