import type { Graph } from '../engine/types';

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