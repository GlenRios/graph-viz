import type { Algorithm, Graph } from '../engine/types';
import { sampleGraph } from '../data/sampleGraphs';
import { bfsTheory } from '../theory/bfs';
import { dfsTheory } from '../theory/dfs';
import type { Theory } from '../theory/types';
import { bfs, bfsCode } from './graphs/bfs';
import { dfs, dfsCode } from './graphs/dfs';

export type Category = 'graphs' | 'trees';

export const categoryLabels: Record<Category, string> = {
  graphs: 'Grafos',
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
];

export function findAlgorithm(
  category: string | undefined,
  slug: string | undefined,
): AlgorithmDef | undefined {
  return algorithms.find((a) => a.category === category && a.slug === slug);
}