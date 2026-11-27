import type { Algorithm, Graph, LegendConfig } from '../engine/types';
import {
  bellmanFordGraph,
  dijkstraGraph,
  floydWarshallGraph,
  mstGraph,
  sampleGraph,
} from '../data/sampleGraphs';
import { bellmanFordTheory } from '../theory/bellmanFord';
import { bfsTheory } from '../theory/bfs';
import { dfsTheory } from '../theory/dfs';
import { dijkstraTheory } from '../theory/dijkstra';
import { floydWarshallTheory } from '../theory/floydWarshall';
import { kruskalTheory } from '../theory/kruskal';
import { primTheory } from '../theory/prim';
import type { Theory } from '../theory/types';
import { bfs, bfsCode } from './graphs/bfs';
import { dfs, dfsCode } from './graphs/dfs';
import { kruskal, kruskalCode } from './mst/kruskal';
import { prim, primCode } from './mst/prim';
import { bellmanFord, bellmanFordCode } from './paths/bellmanFord';
import { dijkstra, dijkstraCode } from './paths/dijkstra';
import { floydWarshall, floydWarshallCode } from './paths/floydWarshall';

export type Category = 'graphs' | 'paths' | 'mst' | 'trees';

export const categoryLabels: Record<Category, string> = {
  graphs: 'Grafos',
  paths: 'Caminos mínimos',
  mst: 'Árbol de expansión mínima',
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
  {
    slug: 'kruskal',
    category: 'mst',
    name: 'Kruskal',
    description:
      'Árbol de expansión mínima: examina las aristas de menor a mayor peso y acepta las que no cierran un ciclo, usando una estructura unión-búsqueda (DSU) para saber si dos vértices ya están conectados.',
    complexity: 'O(E log V)',
    code: kruskalCode,
    run: kruskal,
    graph: mstGraph,
    start: 0,
    theory: kruskalTheory,
    legend: {
      nodes: {
        default: 'Sin aristas del árbol todavía',
        frontier: 'Extremos de la arista que se examina',
        visited: 'Con alguna arista del árbol',
      },
      edges: {
        active: 'Arista que se examina',
        tree: 'Arista del árbol de expansión mínima',
        discarded: 'Descartada (cerraría un ciclo)',
      },
    },
  },
  {
    slug: 'prim',
    category: 'mst',
    name: 'Prim',
    description:
      'Árbol de expansión mínima: hace crecer un solo árbol desde el origen, añadiendo siempre el vértice que se conecta con el árbol por la arista más barata, con ayuda de una cola de prioridad.',
    complexity: 'O(E log V)',
    code: primCode,
    run: prim,
    graph: mstGraph,
    start: 0,
    theory: primTheory,
    legend: {
      nodes: {
        default: 'Sin alcanzar (clave ∞)',
        frontier: 'En la cola (clave provisional)',
        current: 'Vértice que se añade',
        visited: 'En el árbol',
      },
      edges: {
        active: 'Arista candidata o que se examina',
        tree: 'Arista del árbol de expansión mínima',
        discarded: 'Descartada (cerraría un ciclo)',
      },
    },
  },
];

export function findAlgorithm(
  category: string | undefined,
  slug: string | undefined,
): AlgorithmDef | undefined {
  return algorithms.find((a) => a.category === category && a.slug === slug);
}