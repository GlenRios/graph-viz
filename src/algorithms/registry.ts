import type { Algorithm, Graph, LegendConfig } from '../engine/types';
import {
  bellmanFordGraph,
  dijkstraGraph,
  floydWarshallGraph,
  sampleGraph,
} from '../data/sampleGraphs';
import { bellmanFordTheory } from '../theory/bellmanFord';
import { bfsTheory } from '../theory/bfs';
import { dfsTheory } from '../theory/dfs';
import { dijkstraTheory } from '../theory/dijkstra';
import { floydWarshallTheory } from '../theory/floydWarshall';
import type { Theory } from '../theory/types';
import { bfs, bfsCode } from './graphs/bfs';
import { dfs, dfsCode } from './graphs/dfs';
import { bellmanFord, bellmanFordCode } from './paths/bellmanFord';
import { dijkstra, dijkstraCode } from './paths/dijkstra';
import { floydWarshall, floydWarshallCode } from './paths/floydWarshall';

export type Category = 'graphs' | 'paths' | 'trees';

export const categoryLabels: Record<Category, string> = {
  graphs: 'Grafos',
  paths: 'Caminos mínimos',
  trees: 'Árboles',
};

export interface AlgorithmDef {
  slug: string;
  category: Category;
  name: string;
  description: string;
  complexity: string;
  code: string;
  run: Algorithm;
  graph: Graph;
  start: number;
  theory: Theory;
  /** Leyenda propia; si falta se usa la de los recorridos (BFS/DFS). */
  legend?: LegendConfig;
}

export const algorithms: AlgorithmDef[] = [
  {
    slug: 'bfs',
    category: 'graphs',
    name: 'BFS (búsqueda en anchura)',
    description:
      'Explora los vértices por niveles de distancia (en número de aristas) desde el origen, usando una cola. En un grafo no ponderado calcula las distancias mínimas.',
    complexity: 'O(V + E)',
    code: bfsCode,
    run: bfs,
    graph: sampleGraph,
    start: 0,
    theory: bfsTheory,
  },
  {
    slug: 'dfs',
    category: 'graphs',
    name: 'DFS (búsqueda en profundidad)',
    description:
      'Avanza lo más profundo posible antes de retroceder, usando recursión. Calcula los tiempos de entrada y salida de cada vértice, que son la base de muchas aplicaciones: ciclos, componentes, ordenación topológica y propiedades de árboles.',
    complexity: 'O(V + E)',
    code: dfsCode,
    run: dfs,
    graph: sampleGraph,
    start: 0,
    theory: dfsTheory,
  },
  {
    slug: 'dijkstra',
    category: 'paths',
    name: 'Dijkstra',
    description:
      'Caminos de costo mínimo desde un origen en grafos con pesos no negativos. Procesa siempre el vértice pendiente con menor distancia provisional, usando una cola de prioridad.',
    complexity: 'O((V + E) log V)',
    code: dijkstraCode,
    run: dijkstra,
    graph: dijkstraGraph,
    start: 0,
    theory: dijkstraTheory,
    legend: {
      nodes: {
        default: 'Sin alcanzar (∞)',
        frontier: 'En la cola (distancia provisional)',
        current: 'Vértice que se procesa',
        visited: 'Distancia definitiva',
      },
      edges: {
        active: 'Arista que se examina',
        tree: 'Arista del árbol de caminos mínimos',
      },
    },
  },
  {
    slug: 'bellman-ford',
    category: 'paths',
    name: 'Bellman–Ford',
    description:
      'Caminos de costo mínimo desde un origen con pesos que pueden ser negativos. Relaja todas las aristas |V|−1 veces y una pasada final detecta ciclos negativos alcanzables.',
    complexity: 'O(V · E)',
    code: bellmanFordCode,
    run: bellmanFord,
    graph: bellmanFordGraph,
    start: 0,
    theory: bellmanFordTheory,
    legend: {
      nodes: {
        default: 'Sin alcanzar (∞)',
        frontier: 'Distancia provisional',
        current: 'Distancia recién actualizada',
        visited: 'Distancia final',
      },
      edges: {
        active: 'Arista que se examina',
        tree: 'Arista del árbol de caminos',
        discarded: 'Arista todavía relajable (ciclo negativo)',
      },
    },
  },
  {
    slug: 'floyd-warshall',
    category: 'paths',
    name: 'Floyd–Warshall',
    description:
      'Distancias mínimas entre todos los pares de vértices, con pesos que pueden ser negativos (sin ciclos negativos). Va permitiendo, uno a uno, cada vértice como intermedio.',
    complexity: 'Θ(V³)',
    code: floydWarshallCode,
    run: floydWarshall,
    graph: floydWarshallGraph,
    start: 0,
    theory: floydWarshallTheory,
    legend: {
      nodes: {
        default: 'Resto de vértices',
        frontier: 'Extremos i y j del par que se prueba',
        current: 'Intermedio k',
      },
      edges: {},
    },
  },
];

export function findAlgorithm(
  category: string | undefined,
  slug: string | undefined,
): AlgorithmDef | undefined {
  return algorithms.find((a) => a.category === category && a.slug === slug);
}