import type { Graph } from '../engine/types';
import { implicationEdges, litName } from '../engine/graphUtils';

/** Grafo no dirigido de ejemplo (BFS y DFS), con coordenadas para un lienzo de 600x400. */
export const sampleGraph: Graph = {
  directed: false,
  nodes: [
    { id: 0, x: 300, y: 50 },
    { id: 1, x: 150, y: 130 },
    { id: 2, x: 450, y: 130 },
    { id: 3, x: 80, y: 260 },
    { id: 4, x: 230, y: 260 },
    { id: 5, x: 370, y: 260 },
    { id: 6, x: 520, y: 260 },
    { id: 7, x: 300, y: 350 },
  ],
  edges: [
    { from: 0, to: 1 },
    { from: 0, to: 2 },
    { from: 1, to: 3 },
    { from: 1, to: 4 },
    { from: 2, to: 5 },
    { from: 2, to: 6 },
    { from: 4, to: 5 },
    { from: 4, to: 7 },
    { from: 5, to: 7 },
  ],
};

/** Grafo no dirigido con pesos no negativos para Dijkstra. */
export const dijkstraGraph: Graph = {
  directed: false,
  nodes: [
    { id: 0, x: 80, y: 200 },
    { id: 1, x: 220, y: 80 },
    { id: 2, x: 220, y: 320 },
    { id: 3, x: 380, y: 80 },
    { id: 4, x: 380, y: 320 },
    { id: 5, x: 520, y: 200 },
  ],
  edges: [
    { from: 0, to: 1, weight: 4 },
    { from: 0, to: 2, weight: 2 },
    { from: 1, to: 2, weight: 1 },
    { from: 1, to: 3, weight: 5 },
    { from: 2, to: 3, weight: 8 },
    { from: 2, to: 4, weight: 10 },
    { from: 3, to: 4, weight: 2 },
    { from: 3, to: 5, weight: 6 },
    { from: 4, to: 5, weight: 3 },
  ],
};

/**
 * Grafo dirigido con una arista negativa y sin ciclos negativos para Bellman-Ford.
 * Las aristas están en un orden desfavorable a propósito: el algoritmo necesita
 * las |V|-1 pasadas completas para converger.
 */
export const bellmanFordGraph: Graph = {
  directed: true,
  nodes: [
    { id: 0, x: 70, y: 200 },
    { id: 1, x: 230, y: 80 },
    { id: 2, x: 250, y: 320 },
    { id: 3, x: 420, y: 200 },
    { id: 4, x: 540, y: 200 },
  ],
  edges: [
    { from: 3, to: 4, weight: 2 },
    { from: 2, to: 3, weight: 3 },
    { from: 2, to: 4, weight: 7 },
    { from: 1, to: 3, weight: 6 },
    { from: 1, to: 2, weight: -2 },
    { from: 0, to: 2, weight: 5 },
    { from: 0, to: 1, weight: 4 },
  ],
};

/** Grafo dirigido de 5 vértices con pesos negativos y sin ciclos negativos (ejemplo clásico de CLRS). */
export const floydWarshallGraph: Graph = {
  directed: true,
  nodes: [
    { id: 0, x: 300, y: 50 },
    { id: 1, x: 500, y: 160 },
    { id: 2, x: 110, y: 160 },
    { id: 3, x: 190, y: 330 },
    { id: 4, x: 410, y: 330 },
  ],
  edges: [
    { from: 0, to: 1, weight: 3 },
    { from: 0, to: 2, weight: 8 },
    { from: 0, to: 4, weight: -4 },
    { from: 1, to: 3, weight: 1 },
    { from: 1, to: 4, weight: 7 },
    { from: 2, to: 1, weight: 4 },
    { from: 3, to: 0, weight: 2 },
    { from: 3, to: 2, weight: -5 },
    { from: 4, to: 3, weight: 6 },
  ],
};

/**
 * Grafo no dirigido, conexo y con pesos distintos para Kruskal y Prim (7 vértices).
 * Al ser los pesos distintos, el árbol de expansión mínima es único y ambos
 * algoritmos obtienen exactamente el mismo.
 */
export const mstGraph: Graph = {
  directed: false,
  nodes: [
    { id: 0, x: 80, y: 200 },
    { id: 1, x: 200, y: 70 },
    { id: 2, x: 370, y: 70 },
    { id: 3, x: 200, y: 330 },
    { id: 4, x: 400, y: 200 },
    { id: 5, x: 370, y: 340 },
    { id: 6, x: 540, y: 260 },
  ],
  edges: [
    { from: 0, to: 1, weight: 7 },
    { from: 0, to: 3, weight: 5 },
    { from: 1, to: 2, weight: 8 },
    { from: 1, to: 3, weight: 9 },
    { from: 1, to: 4, weight: 12 },
    { from: 2, to: 4, weight: 3 },
    { from: 3, to: 4, weight: 15 },
    { from: 3, to: 5, weight: 6 },
    { from: 4, to: 5, weight: 10 },
    { from: 4, to: 6, weight: 11 },
    { from: 5, to: 6, weight: 13 },
  ],
};

/**
 * Grafo no dirigido y conexo para puentes, puntos de articulación y árbol de
 * puentes. Tiene tres puentes (0-3, 4-9 y 5-6) y cuatro componentes
 * 2-aristo-conexas: {0,1,2}, {3,4,5}, {6,7,8} y {9}. Desde el origen 0 el DFS
 * tiene dos hijos (1 y 3), así que 0 es punto de articulación por la regla de la raíz.
 */
export const connectivityGraph: Graph = {
  directed: false,
  nodes: [
    { id: 0, x: 170, y: 200 },
    { id: 1, x: 60, y: 100 },
    { id: 2, x: 60, y: 300 },
    { id: 3, x: 280, y: 200 },
    { id: 4, x: 370, y: 110 },
    { id: 5, x: 370, y: 300 },
    { id: 6, x: 470, y: 300 },
    { id: 7, x: 530, y: 220 },
    { id: 8, x: 520, y: 350 },
    { id: 9, x: 480, y: 60 },
  ],
  edges: [
    { from: 0, to: 1 },
    { from: 0, to: 2 },
    { from: 1, to: 2 },
    { from: 0, to: 3 },
    { from: 3, to: 4 },
    { from: 3, to: 5 },
    { from: 4, to: 5 },
    { from: 4, to: 9 },
    { from: 5, to: 6 },
    { from: 6, to: 7 },
    { from: 6, to: 8 },
    { from: 7, to: 8 },
  ],
};

/**
 * Grafo dirigido para componentes fuertemente conexas. Sus componentes son
 * {0,1,2}, {3,4,5}, {6,7,8} y {9}; el grafo de condensación no es un camino.
 * No hay aristas antiparalelas, para que el dibujo no superponga flechas.
 */
export const sccGraph: Graph = {
  directed: true,
  nodes: [
    { id: 0, x: 70, y: 90 },
    { id: 1, x: 200, y: 50 },
    { id: 2, x: 140, y: 200 },
    { id: 3, x: 220, y: 320 },
    { id: 4, x: 340, y: 210 },
    { id: 5, x: 360, y: 340 },
    { id: 6, x: 440, y: 330 },
    { id: 7, x: 520, y: 225 },
    { id: 8, x: 545, y: 345 },
    { id: 9, x: 450, y: 100 },
  ],
  edges: [
    { from: 0, to: 1 },
    { from: 1, to: 2 },
    { from: 2, to: 0 },
    { from: 2, to: 3 },
    { from: 1, to: 4 },
    { from: 3, to: 4 },
    { from: 4, to: 5 },
    { from: 5, to: 3 },
    { from: 5, to: 6 },
    { from: 5, to: 9 },
    { from: 6, to: 7 },
    { from: 7, to: 8 },
    { from: 8, to: 6 },
    { from: 7, to: 9 },
  ],
};

/**
 * DAG de 8 vértices dibujado por capas. Los ids no siguen un orden topológico
 * a propósito, para que el orden que se obtiene no sea simplemente 0, 1, 2...
 */
const dagNodes = [
  { id: 5, x: 60, y: 200 },
  { id: 2, x: 190, y: 100 },
  { id: 6, x: 190, y: 300 },
  { id: 0, x: 340, y: 60 },
  { id: 4, x: 340, y: 200 },
  { id: 7, x: 340, y: 340 },
  { id: 1, x: 500, y: 120 },
  { id: 3, x: 500, y: 280 },
].sort((a, b) => a.id - b.id);

/** Grafo dirigido acíclico para el orden topológico. */
export const dagGraph: Graph = {
  directed: true,
  nodes: dagNodes,
  edges: [
    { from: 5, to: 2 },
    { from: 5, to: 6 },
    { from: 2, to: 0 },
    { from: 2, to: 4 },
    { from: 6, to: 4 },
    { from: 6, to: 7 },
    { from: 0, to: 1 },
    { from: 4, to: 1 },
    { from: 4, to: 3 },
    { from: 7, to: 3 },
  ],
};

/** El mismo grafo con la arista 1→2 añadida, que cierra el ciclo 2 → 0 → 1 → 2. */
export const cyclicGraph: Graph = {
  directed: true,
  nodes: dagNodes,
  edges: [...dagGraph.edges, { from: 1, to: 2 }],
};

/** El mismo DAG con pesos, uno de ellos negativo, para caminos mínimos en un DAG. */
export const dagWeightedGraph: Graph = {
  directed: true,
  nodes: dagNodes,
  edges: [
    { from: 5, to: 2, weight: 4 },
    { from: 5, to: 6, weight: 2 },
    { from: 2, to: 0, weight: 3 },
    { from: 2, to: 4, weight: 5 },
    { from: 6, to: 4, weight: 1 },
    { from: 6, to: 7, weight: 6 },
    { from: 0, to: 1, weight: 2 },
    { from: 4, to: 1, weight: -3 },
    { from: 4, to: 3, weight: 4 },
    { from: 7, to: 3, weight: 1 },
  ],
};

/**
 * Grafo de implicaciones de una fórmula 2-SAT. Cada variable x_i da dos
 * vértices: 2(i-1) para x_i y 2(i-1)+1 para ¬x_i. Las aristas salen de las cláusulas.
 */
function implicationGraph(positions: [number, number][], clauses: [number, number][]): Graph {
  return {
    directed: true,
    nodes: positions.map(([x, y], id) => ({ id, x, y, label: litName(id) })),
    edges: implicationEdges(clauses),
    clauses,
  };
}

/**
 * 2-SAT satisfiable: (x1∨x2) ∧ (x1∨x3) ∧ (x1∨x4) ∧ (x2∨x3) ∧ (¬x2∨x4) ∧ (¬x3∨¬x4).
 * Sus componentes son {¬x1}, {x1} y dos ciclos de tres literales, uno simétrico del otro.
 */
export const twoSatSatGraph: Graph = implicationGraph(
  [
    [300, 345], // x1 (sumidero)
    [300, 60], // ¬x1 (fuente)
    [470, 120], // x2
    [130, 120], // ¬x2
    [70, 250], // x3
    [530, 250], // ¬x3
    [400, 280], // x4
    [200, 280], // ¬x4
  ],
  [
    [0, 2],
    [0, 4],
    [0, 6],
    [2, 4],
    [3, 6],
    [5, 7],
  ],
);

/** 2-SAT insatisfacible: (x1∨x2) ∧ (x1∨¬x2) ∧ (¬x1∨x3) ∧ (¬x1∨¬x3). */
export const twoSatUnsatGraph: Graph = implicationGraph(
  [
    [150, 200], // x1
    [450, 200], // ¬x1
    [300, 60], // x2
    [300, 150], // ¬x2
    [300, 250], // x3
    [300, 340], // ¬x3
  ],
  [
    [0, 2],
    [0, 3],
    [1, 4],
    [1, 5],
  ],
);

/**
 * Red de flujo de 6 vértices (origen s, sumidero t) sin aristas antiparalelas,
 * para que cada arista se dibuje una sola vez con su etiqueta "flujo/capacidad".
 * Valor del flujo máximo: 12. Corte mínimo: {s→1, 2→4}.
 */
export const flowGraph: Graph = {
  directed: true,
  sink: 5,
  nodes: [
    { id: 0, x: 60, y: 200, label: 's' },
    { id: 1, x: 210, y: 80 },
    { id: 2, x: 210, y: 320 },
    { id: 3, x: 390, y: 80 },
    { id: 4, x: 390, y: 320 },
    { id: 5, x: 540, y: 200, label: 't' },
  ],
  edges: [
    { from: 0, to: 1, weight: 7 },
    { from: 0, to: 2, weight: 6 },
    { from: 1, to: 2, weight: 5 },
    { from: 1, to: 3, weight: 5 },
    { from: 1, to: 4, weight: 4 },
    { from: 2, to: 4, weight: 5 },
    { from: 3, to: 5, weight: 8 },
    { from: 4, to: 3, weight: 4 },
    { from: 4, to: 5, weight: 5 },
  ],
};

/** Octógono con tres cuerdas; sus vértices pares e impares forman los dos lados (0-1-…-7-0, 0-3, 2-5 y 4-7 unen un par con un impar). */
const ringNodes = Array.from({ length: 8 }, (_, i) => ({
  id: i,
  x: Math.round(300 + 150 * Math.cos(((i * 45 - 90) * Math.PI) / 180)),
  y: Math.round(200 + 150 * Math.sin(((i * 45 - 90) * Math.PI) / 180)),
}));
const ringEdges = [
  { from: 0, to: 1 },
  { from: 1, to: 2 },
  { from: 2, to: 3 },
  { from: 3, to: 4 },
  { from: 4, to: 5 },
  { from: 5, to: 6 },
  { from: 6, to: 7 },
  { from: 0, to: 7 },
  { from: 0, to: 3 },
  { from: 2, to: 5 },
  { from: 4, to: 7 },
];

/** Grafo bipartito disfrazado: los lados son los vértices pares e impares. */
export const bipartiteGraph: Graph = { directed: false, nodes: ringNodes, edges: ringEdges };

/** El mismo grafo con la arista 2-4 añadida, que cierra el ciclo impar 2 → 1 → 0 → 3 → 4 → 2. */
export const nonBipartiteGraph: Graph = {
  directed: false,
  nodes: ringNodes,
  edges: [...ringEdges, { from: 2, to: 4 }],
};

/** Grafo bipartito de 6 + 6 vértices para Kuhn y Hopcroft–Karp. Su emparejamiento máximo tiene 5 aristas. */
function bipartiteMatching(adj: number[][]): Graph {
  const n = adj.length;
  const y = (i: number) => 50 + i * 60;
  return {
    directed: false,
    leftCount: n,
    nodes: [
      ...adj.map((_, i) => ({ id: i, x: 150, y: y(i), label: `u${i + 1}` })),
      ...adj.map((_, j) => ({ id: n + j, x: 450, y: y(j), label: `v${j + 1}` })),
    ],
    edges: adj.flatMap((list, u) => list.map((j) => ({ from: u, to: n + j }))),
  };
}

export const matchingGraph: Graph = bipartiteMatching([
  [0, 3, 4, 5],
  [1, 3],
  [0, 1],
  [0],
  [5],
  [0],
]);

/** Matriz de costos 4×4 (filas = trabajadores, columnas = tareas) para el algoritmo húngaro. Costo mínimo: 9. */
const costs = [
  [5, 8, 8, 1],
  [7, 1, 3, 6],
  [4, 5, 9, 4],
  [3, 1, 5, 4],
];
export const assignmentGraph: Graph = {
  directed: false,
  leftCount: 4,
  nodes: [
    ...costs.map((_, i) => ({ id: i, x: 150, y: 50 + i * 100, label: `f${i + 1}` })),
    ...costs.map((_, j) => ({ id: 4 + j, x: 450, y: 50 + j * 100, label: `c${j + 1}` })),
  ],
  edges: costs.flatMap((row, i) => row.map((w, j) => ({ from: i, to: 4 + j, weight: w }))),
};

/**
 * Emparejamiento estable: 4 proponentes (p1-p4) y 4 receptores (r1-r4). Los
 * proponentes tienen id 0-3 y los receptores 4-7; las listas van de más a menos preferido.
 * Hay dos emparejamientos estables: el de los proponentes (el que calcula el algoritmo) y otro.
 */
const proposerPrefs = [
  [1, 2, 0, 3],
  [0, 3, 1, 2],
  [1, 0, 3, 2],
  [1, 0, 2, 3],
];
const receiverPrefs = [
  [0, 3, 2, 1],
  [1, 0, 2, 3],
  [2, 3, 0, 1],
  [2, 1, 0, 3],
];
export const stableGraph: Graph = {
  directed: false,
  leftCount: 4,
  nodes: [
    ...proposerPrefs.map((_, i) => ({ id: i, x: 150, y: 60 + i * 93, label: `p${i + 1}` })),
    ...receiverPrefs.map((_, j) => ({ id: 4 + j, x: 450, y: 60 + j * 93, label: `r${j + 1}` })),
  ],
  edges: [],
  prefs: {
    ...Object.fromEntries(proposerPrefs.map((list, p) => [p, list.map((r) => 4 + r)])),
    ...Object.fromEntries(receiverPrefs.map((list, r) => [4 + r, list])),
  },
};
