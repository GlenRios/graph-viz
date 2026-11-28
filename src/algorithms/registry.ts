import type { Algorithm, Graph, LegendConfig } from '../engine/types';
import {
  bellmanFordGraph,
  connectivityGraph,
  dijkstraGraph,
  floydWarshallGraph,
  mstGraph,
  sampleGraph,
  sccGraph,
} from '../data/sampleGraphs';
import { articulationTheory } from '../theory/articulation';
import { bellmanFordTheory } from '../theory/bellmanFord';
import { bfsTheory } from '../theory/bfs';
import { bridgeTreeTheory } from '../theory/bridgeTree';
import { bridgesTheory } from '../theory/bridges';
import { dfsTheory } from '../theory/dfs';
import { dijkstraTheory } from '../theory/dijkstra';
import { floydWarshallTheory } from '../theory/floydWarshall';
import { kosarajuTheory } from '../theory/kosaraju';
import { kruskalTheory } from '../theory/kruskal';
import { primTheory } from '../theory/prim';
import { tarjanTheory } from '../theory/tarjan';
import type { Theory } from '../theory/types';
import {
  articulationAlg,
  articulationCode,
  bridgeTreeAlg,
  bridgeTreeCode,
  bridgesAlg,
  bridgesCode,
} from './connectivity/lowlink';
import { bfs, bfsCode } from './graphs/bfs';
import { dfs, dfsCode } from './graphs/dfs';
import { kruskal, kruskalCode } from './mst/kruskal';
import { prim, primCode } from './mst/prim';
import { bellmanFord, bellmanFordCode } from './paths/bellmanFord';
import { dijkstra, dijkstraCode } from './paths/dijkstra';
import { floydWarshall, floydWarshallCode } from './paths/floydWarshall';
import { kosaraju, kosarajuCode } from './scc/kosaraju';
import { tarjan, tarjanCode } from './scc/tarjan';

export type Category = 'graphs' | 'paths' | 'mst' | 'connectivity' | 'scc' | 'trees';

export const categoryLabels: Record<Category, string> = {
  graphs: 'Grafos',
  paths: 'Caminos mínimos',
  mst: 'Árbol de expansión mínima',
  connectivity: 'Conectividad (no dirigidos)',
  scc: 'Componentes fuertemente conexas',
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
  {
    slug: 'bridges',
    category: 'connectivity',
    name: 'Puentes',
    description:
      'Aristas cuya eliminación desconecta el grafo. Un solo DFS calcula para cada vértice su orden de entrada (tin) y su low-link; la etiqueta de cada vértice es tin/low.',
    complexity: 'O(V + E)',
    code: bridgesCode,
    run: bridgesAlg,
    graph: connectivityGraph,
    start: 0,
    theory: bridgesTheory,
    legend: {
      nodes: {
        default: 'Sin visitar',
        frontier: 'En el camino actual del DFS',
        current: 'Vértice actual',
        visited: 'Terminado',
      },
      edges: {
        active: 'Arista que se examina',
        tree: 'Arista del árbol DFS',
        discarded: 'Puente',
      },
    },
  },
  {
    slug: 'articulation-points',
    category: 'connectivity',
    name: 'Puntos de articulación',
    description:
      'Vértices cuya eliminación desconecta el grafo. Se usa el mismo DFS con low-link: un vértice que no es la raíz lo es si algún hijo no puede subir por encima de él; la raíz lo es si tiene más de un hijo.',
    complexity: 'O(V + E)',
    code: articulationCode,
    run: articulationAlg,
    graph: connectivityGraph,
    start: 0,
    theory: articulationTheory,
    legend: {
      nodes: {
        default: 'Sin visitar',
        frontier: 'En el camino actual del DFS',
        current: 'Vértice actual',
        visited: 'Terminado',
        discarded: 'Punto de articulación',
      },
      edges: {
        active: 'Arista que se examina',
        tree: 'Arista del árbol DFS',
      },
    },
  },
  {
    slug: 'bridge-tree',
    category: 'connectivity',
    name: 'Árbol de puentes',
    description:
      'Componentes 2-aristo-conexas (lo que queda al quitar los puentes) obtenidas con una pila en el mismo DFS, y árbol que resulta de contraer cada componente a un vértice y conservar los puentes.',
    complexity: 'O(V + E)',
    code: bridgeTreeCode,
    run: bridgeTreeAlg,
    graph: connectivityGraph,
    start: 0,
    theory: bridgeTreeTheory,
    legend: {
      nodes: {
        default: 'Sin visitar',
        frontier: 'En la pila st',
        current: 'Vértice actual',
        visited: 'Ya asignado a una componente',
      },
      edges: {
        active: 'Arista que se examina',
        tree: 'Arista del árbol DFS (y del árbol de puentes)',
        discarded: 'Puente',
      },
    },
  },
  {
    slug: 'tarjan',
    category: 'scc',
    name: 'Tarjan (SCC)',
    description:
      'Componentes fuertemente conexas con un solo DFS y una pila. Un vértice cuyo low-link es igual a su orden de entrada es la raíz de una componente, y se desapila toda ella. Al final se muestra el grafo de condensación.',
    complexity: 'O(V + E)',
    code: tarjanCode,
    run: tarjan,
    graph: sccGraph,
    start: 0,
    theory: tarjanTheory,
    legend: {
      nodes: {
        default: 'Sin visitar',
        frontier: 'En la pila st',
        current: 'Vértice actual',
        visited: 'Ya asignado a una componente',
      },
      edges: {
        active: 'Arista que se examina',
        tree: 'Arista del árbol DFS',
      },
    },
  },
  {
    slug: 'kosaraju',
    category: 'scc',
    name: 'Kosaraju (SCC)',
    description:
      'Componentes fuertemente conexas con dos DFS: el primero ordena los vértices por tiempo de finalización y el segundo, sobre el grafo transpuesto y en ese orden inverso, recorre una componente completa cada vez. Al final se muestra el grafo de condensación.',
    complexity: 'O(V + E)',
    code: kosarajuCode,
    run: kosaraju,
    graph: sccGraph,
    start: 0,
    theory: kosarajuTheory,
    legend: {
      nodes: {
        default: 'Sin visitar',
        frontier: 'En el camino actual del DFS',
        current: 'Vértice actual',
        visited: 'Terminado (fase 1) o con componente (fase 2)',
      },
      edges: {
        active: 'Arista que se examina',
        tree: 'Arista del árbol DFS',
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