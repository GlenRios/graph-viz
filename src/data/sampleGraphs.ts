import type { Graph } from '../engine/types';

/** Grafo no dirigido de ejemplo, con coordenadas para un lienzo de 600x400. */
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