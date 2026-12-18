import type { Algorithm, Graph, LegendConfig } from '../engine/types';
import {
  bellmanFordGraph,
  connectivityGraph,
  assignmentGraph,
  bipartiteGraph,
  cyclicGraph,
  dagGraph,
  dagWeightedGraph,
  dijkstraGraph,
  floydWarshallGraph,
  flowGraph,
  matchingGraph,
  mstGraph,
  nonBipartiteGraph,
  sampleGraph,
  sccGraph,
  stableGraph,
  twoSatSatGraph,
  twoSatUnsatGraph,
} from '../data/sampleGraphs';
import { dsuBySizeExamples, dsuNaiveExamples, dsuPathCompressionExamples } from '../data/dsuExamples';
import { centroidBuildExamples, nearestMarkedExamples } from '../data/centroidExamples';
import { hldExamples } from '../data/hldExamples';
import { sackExamples, smallToLargeExamples } from '../data/dsuTreeExamples';
import { lcaBinaryLiftingExamples, lcaEulerTourExamples } from '../data/lcaExamples';
import { fenwickExamples, segmentTreeExamples, sparseTableExamples } from '../data/rangeExamples';
import { suffixTreeExamples, trieExamples } from '../data/stringExamples';
import { avlExamples, bstExamples, rbtExamples, splayExamples, treapExamples } from '../data/treeExamples';
import { formulaText } from '../engine/graphUtils';
import { articulationTheory } from '../theory/articulation';
import { avlTheory } from '../theory/avl';
import { bstTheory } from '../theory/bst';
import { bipartiteCheckTheory } from '../theory/bipartiteCheck';
import { bellmanFordTheory } from '../theory/bellmanFord';
import { bfsTheory } from '../theory/bfs';
import { galeShapleyTheory } from '../theory/galeShapley';
import { hopcroftKarpTheory } from '../theory/hopcroftKarp';
import { hungarianTheory } from '../theory/hungarian';
import { kuhnTheory } from '../theory/kuhn';
import { bridgeTreeTheory } from '../theory/bridgeTree';
import { bridgesTheory } from '../theory/bridges';
import { dagPathsTheory } from '../theory/dagPaths';
import { dfsTheory } from '../theory/dfs';
import { dinicTheory } from '../theory/dinic';
import { dijkstraTheory } from '../theory/dijkstra';
import { edmondsKarpTheory } from '../theory/edmondsKarp';
import { dsuBySizeTheory } from '../theory/dsuBySize';
import { dsuNaiveTheory } from '../theory/dsuNaive';
import { dsuPathCompressionTheory } from '../theory/dsuPathCompression';
import { centroidBuildTheory } from '../theory/centroidBuild';
import { hldTheory } from '../theory/hld';
import { nearestMarkedTheory } from '../theory/nearestMarked';
import { sackTheory } from '../theory/sack';
import { smallToLargeTheory } from '../theory/smallToLarge';
import { fenwickTheory } from '../theory/fenwick';
import { floydWarshallTheory } from '../theory/floydWarshall';
import { fordFulkersonTheory } from '../theory/fordFulkerson';
import { kahnTheory } from '../theory/kahn';
import { kosarajuTheory } from '../theory/kosaraju';
import { lcaBinaryLiftingTheory } from '../theory/lcaBinaryLifting';
import { lcaEulerTourTheory } from '../theory/lcaEulerTour';
import { kruskalTheory } from '../theory/kruskal';
import { primTheory } from '../theory/prim';
import { segmentTreeTheory } from '../theory/segmentTree';
import { sparseTableTheory } from '../theory/sparseTable';
import { suffixTreeTheory } from '../theory/suffixTree';
import { redBlackTheory } from '../theory/redBlack';
import { splayTheory } from '../theory/splay';
import { tarjanTheory } from '../theory/tarjan';
import { topoDfsTheory } from '../theory/topoDfs';
import { treapTheory } from '../theory/treap';
import { trieTheory } from '../theory/trie';
import { twoSatTheory } from '../theory/twoSat';
import type { Theory } from '../theory/types';
import {
  articulationAlg,
  articulationCode,
  bridgeTreeAlg,
  bridgeTreeCode,
  bridgesAlg,
  bridgesCode,
} from './connectivity/lowlink';
import { dagPaths, dagPathsCode } from './dag/dagPaths';
import { kahn, kahnCode } from './dag/kahn';
import { topoDfs, topoDfsCode } from './dag/topoDfs';
import { avl, avlCode } from './bst/avl';
import { bst, bstCode } from './bst/bst';
import { dsuBySize, dsuBySizeCode } from './dsu/bySize';
import { dsuNaive, dsuNaiveCode } from './dsu/naive';
import { dsuPathCompression, dsuPathCompressionCode } from './dsu/pathCompression';
import { centroidBuild, centroidBuildCode } from './centroid/centroidBuild';
import { nearestMarked, nearestMarkedCode } from './centroid/nearestMarked';
import { hld, hldCode } from './hld/hld';
import { sack, sackCode } from './dsutree/sack';
import { smallToLarge, smallToLargeCode } from './dsutree/smallToLarge';
import { lcaBinaryLifting, lcaBinaryLiftingCode } from './lca/binaryLifting';
import { lcaEulerTour, lcaEulerTourCode } from './lca/eulerTour';
import { fenwick, fenwickCode } from './ranges/fenwick';
import { segmentTree, segmentTreeCode } from './ranges/segmentTree';
import { sparseTable, sparseTableCode } from './ranges/sparseTable';
import { suffixTree, suffixTreeCode } from './strings/suffixTree';
import { trie, trieCode } from './strings/trie';
import { rbt, rbtCode } from './bst/rbt';
import { splayCode, splayTree } from './bst/splay';
import { treap, treapCode } from './bst/treap';
import { bipartiteCheck, bipartiteCheckCode } from './bipartite/bipartiteCheck';
import { galeShapley, galeShapleyCode } from './bipartite/galeShapley';
import { hopcroftKarp, hopcroftKarpCode } from './bipartite/hopcroftKarp';
import { hungarian, hungarianCode } from './bipartite/hungarian';
import { kuhn, kuhnCode } from './bipartite/kuhn';
import { dinic, dinicCode } from './flow/dinic';
import { edmondsKarp, edmondsKarpCode } from './flow/edmondsKarp';
import { fordFulkerson, fordFulkersonCode } from './flow/fordFulkerson';
import { bfs, bfsCode } from './graphs/bfs';
import { dfs, dfsCode } from './graphs/dfs';
import { kruskal, kruskalCode } from './mst/kruskal';
import { prim, primCode } from './mst/prim';
import { bellmanFord, bellmanFordCode } from './paths/bellmanFord';
import { dijkstra, dijkstraCode } from './paths/dijkstra';
import { floydWarshall, floydWarshallCode } from './paths/floydWarshall';
import { kosaraju, kosarajuCode } from './scc/kosaraju';
import { tarjan, tarjanCode } from './scc/tarjan';
import { twoSat, twoSatCode } from './scc/twoSat';

export type Category = 'graphs' | 'paths' | 'mst' | 'connectivity' | 'scc' | 'dag' | 'flow' | 'bipartite' | 'bst' | 'strings' | 'ranges' | 'lca' | 'dsu' | 'dsutree' | 'centroid' | 'hld' | 'trees';

export const categoryLabels: Record<Category, string> = {
  graphs: 'Grafos',
  paths: 'Caminos mínimos',
  mst: 'Árbol de expansión mínima',
  connectivity: 'Conectividad (no dirigidos)',
  scc: 'Componentes fuertemente conexas',
  dag: 'Grafos acíclicos dirigidos (DAG)',
  flow: 'Redes de flujo',
  bipartite: 'Grafos bipartitos y emparejamientos',
  bst: 'Árboles binarios y de búsqueda',
  strings: 'Árboles de cadenas',
  ranges: 'Consultas de rango',
  lca: 'Ancestro común más bajo (LCA)',
  dsu: 'Conjuntos disjuntos (DSU)',
  dsutree: 'DSU on tree (small-to-large)',
  centroid: 'Descomposición por centroides',
  hld: 'Descomposición heavy-light (HLD)',
  trees: 'Árboles',
};

/** Un grafo de ejemplo seleccionable en la página del algoritmo. */
export interface Example {
  label: string;
  graph: Graph;
  start: number;
  /** Texto bajo el selector (p. ej. la fórmula de 2-SAT). */
  caption?: string;
}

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
  /** Ejemplos alternativos; si faltan solo se usa `graph` y `start`. */
  examples?: Example[];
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
  {
    slug: '2-sat',
    category: 'scc',
    name: '2-SAT',
    description:
      'Decide si una fórmula con cláusulas de dos literales es satisfacible. Cada cláusula (a ∨ b) se convierte en las implicaciones ¬a → b y ¬b → a; la fórmula es satisfacible si y solo si ninguna variable comparte componente fuertemente conexa con su negación, y las componentes dan una asignación. Usa el Tarjan de su página.',
    complexity: 'O(n + m)',
    code: twoSatCode,
    run: twoSat,
    graph: twoSatSatGraph,
    start: 0,
    theory: twoSatTheory,
    examples: [
      {
        label: 'Satisfacible',
        graph: twoSatSatGraph,
        start: 0,
        caption: formulaText(twoSatSatGraph.clauses ?? []),
      },
      {
        label: 'No satisfacible',
        graph: twoSatUnsatGraph,
        start: 0,
        caption: formulaText(twoSatUnsatGraph.clauses ?? []),
      },
    ],
    legend: {
      nodes: {
        default: 'Sin visitar (al final: literal falso)',
        frontier: 'En la pila st',
        current: 'Vértice actual o variable que se comprueba',
        visited: 'Con componente asignada (al final: literal verdadero)',
        discarded: 'Conflicto: x y ¬x en la misma componente',
      },
      edges: {
        active: 'Arista que se añade o se examina',
        tree: 'Arista del árbol DFS',
      },
    },
  },
  {
    slug: 'kahn',
    category: 'dag',
    name: 'Orden topológico (Kahn)',
    description:
      'Ordena los vértices de un grafo dirigido para que toda arista vaya de un vértice anterior a uno posterior. Saca repetidamente un vértice sin aristas entrantes pendientes, usando una cola. Si no se pueden sacar todos, hay un ciclo. La etiqueta de cada vértice es su grado de entrada pendiente y, al salir, su posición #k.',
    complexity: 'O(V + E)',
    code: kahnCode,
    run: kahn,
    graph: dagGraph,
    start: 0,
    theory: kahnTheory,
    examples: [
      { label: 'DAG', graph: dagGraph, start: 0 },
      { label: 'Con un ciclo', graph: cyclicGraph, start: 0 },
    ],
    legend: {
      nodes: {
        default: 'Esperando a sus predecesores',
        frontier: 'En la cola (indeg = 0)',
        current: 'Vértice que se saca',
        visited: 'Ya en el orden (#posición)',
        discarded: 'No se pudo sacar: está en un ciclo o depende de uno',
      },
      edges: {
        active: 'Arista que se examina',
        discarded: 'Arista ya quitada (contada)',
      },
    },
  },
  {
    slug: 'topological-dfs',
    category: 'dag',
    name: 'Orden topológico (DFS)',
    description:
      'Hace un DFS y apunta los vértices en el orden en que terminan; el orden inverso es topológico. Con tres colores (WHITE, GRAY, BLACK) detecta también los ciclos: una arista hacia un vértice GRAY es de retroceso. La etiqueta de cada vértice es su orden de finalización y, al final, su posición.',
    complexity: 'O(V + E)',
    code: topoDfsCode,
    run: topoDfs,
    graph: dagGraph,
    start: 0,
    theory: topoDfsTheory,
    examples: [
      { label: 'DAG', graph: dagGraph, start: 0 },
      { label: 'Con un ciclo', graph: cyclicGraph, start: 0 },
    ],
    legend: {
      nodes: {
        default: 'WHITE (sin visitar)',
        frontier: 'GRAY (en la recursión)',
        current: 'Vértice actual',
        visited: 'BLACK (terminado)',
        discarded: 'En un ciclo detectado',
      },
      edges: {
        active: 'Arista que se examina',
        tree: 'Arista del árbol DFS',
        discarded: 'Arista de retroceso (cierra un ciclo)',
      },
    },
  },
  {
    slug: 'dag-shortest-paths',
    category: 'dag',
    name: 'Caminos mínimos en un DAG',
    description:
      'Distancias mínimas desde un origen en un grafo dirigido acíclico, con pesos de cualquier signo. Se procesan los vértices en orden topológico y se relajan sus aristas salientes: una sola pasada, sin cola de prioridad.',
    complexity: 'O(V + E)',
    code: dagPathsCode,
    run: dagPaths,
    graph: dagWeightedGraph,
    start: 5,
    theory: dagPathsTheory,
    legend: {
      nodes: {
        default: 'Sin alcanzar (∞)',
        frontier: 'Distancia provisional',
        current: 'Vértice que se procesa',
        visited: 'Procesado (distancia definitiva)',
      },
      edges: {
        active: 'Arista que se examina',
        tree: 'Arista del árbol de caminos mínimos',
      },
    },
  },
  {
    slug: 'ford-fulkerson',
    category: 'flow',
    name: 'Ford–Fulkerson',
    description:
      'Flujo máximo de s a t: mientras exista un camino de aumento en el grafo residual (aristas con capacidad sobrante, más las inversas que deshacen flujo), se envía por él su cuello de botella. Aquí el camino se busca con DFS. Cada arista muestra flujo/capacidad. Al final se marca el corte mínimo.',
    complexity: 'O(f* · E), con f* el valor del flujo máximo',
    code: fordFulkersonCode,
    run: fordFulkerson,
    graph: flowGraph,
    start: 0,
    theory: fordFulkersonTheory,
    legend: {
      nodes: {
        default: 'Sin visitar',
        frontier: 'En el camino actual (pila)',
        current: 'Vértice actual',
        visited: 'Visitado en esta búsqueda (al final: lado S del corte)',
      },
      edges: {
        active: 'Arista residual que se examina o se actualiza',
        tree: 'Arista del camino actual (al final: arista del corte mínimo)',
        discarded: 'Arista saturada (f = c)',
      },
    },
  },
  {
    slug: 'edmonds-karp',
    category: 'flow',
    name: 'Edmonds–Karp',
    description:
      'Ford–Fulkerson donde el camino de aumento se busca con BFS, así que siempre es uno con el menor número de aristas. Eso acota el número de aumentos por V·E sin depender de las capacidades. La etiqueta de cada vértice es su distancia en la BFS actual.',
    complexity: 'O(V · E²)',
    code: edmondsKarpCode,
    run: edmondsKarp,
    graph: flowGraph,
    start: 0,
    theory: edmondsKarpTheory,
    legend: {
      nodes: {
        default: 'Sin descubrir',
        frontier: 'En la cola (o en el camino de aumento)',
        current: 'Vértice que se saca de la cola',
        visited: 'Ya procesado (al final: lado S del corte)',
      },
      edges: {
        active: 'Arista residual que se examina o se actualiza',
        tree: 'Arista del árbol BFS o del camino de aumento (al final: arista del corte mínimo)',
        discarded: 'Arista saturada (f = c)',
      },
    },
  },
  {
    slug: 'dinic',
    category: 'flow',
    name: 'Dinic',
    description:
      'Flujo máximo por fases: una BFS asigna a cada vértice su nivel en el grafo residual y un DFS envía flujo solo por aristas que suben exactamente un nivel, hasta bloquear todos los caminos de ese tipo. Tras cada fase la distancia de s a t crece. La etiqueta de cada vértice es su nivel.',
    complexity: 'O(V² · E)',
    code: dinicCode,
    run: dinic,
    graph: flowGraph,
    start: 0,
    theory: dinicTheory,
    legend: {
      nodes: {
        default: 'Sin nivel',
        frontier: 'En la cola o en el camino actual',
        current: 'Vértice actual',
        visited: 'Con nivel (al final: lado S del corte)',
      },
      edges: {
        active: 'Arista residual que se examina o se actualiza',
        tree: 'Arista del camino actual (al final: arista del corte mínimo)',
        discarded: 'Arista saturada (f = c)',
      },
    },
  },
  {
    slug: 'bipartite-check',
    category: 'bipartite',
    name: 'Comprobar si un grafo es bipartito',
    description:
      'Colorea con dos colores mediante BFS: cada vértice recibe el color contrario al de su padre. Si ninguna arista une dos vértices del mismo color, el grafo es bipartito y los colores son los dos lados. Si hay una, los árboles BFS de sus extremos y esa arista cierran un ciclo de longitud impar, que se muestra: es la prueba de que el grafo no es bipartito.',
    complexity: 'O(V + E)',
    code: bipartiteCheckCode,
    run: bipartiteCheck,
    graph: bipartiteGraph,
    start: 0,
    theory: bipartiteCheckTheory,
    examples: [
      { label: 'Bipartito', graph: bipartiteGraph, start: 0 },
      { label: 'No bipartito', graph: nonBipartiteGraph, start: 0 },
    ],
    legend: {
      nodes: {
        default: 'Sin color',
        visited: 'Color 0',
        alt: 'Color 1',
        current: 'Vértice que se saca de la cola',
        discarded: 'Vértice del ciclo impar',
      },
      edges: {
        active: 'Arista que se examina',
        tree: 'Arista del árbol BFS',
        discarded: 'Arista del ciclo impar',
      },
    },
  },
  {
    slug: 'kuhn',
    category: 'bipartite',
    name: 'Emparejamiento máximo (Kuhn)',
    description:
      'Para cada vértice izquierdo busca con DFS un camino de aumento: alterna aristas libres y aristas del emparejamiento hasta llegar a un vértice derecho libre. Si lo encuentra, invierte el camino y el emparejamiento crece en uno. Al final se muestran, como pasos que no son código, la cobertura mínima de König y, si el emparejamiento no cubre el lado izquierdo, el violador de Hall.',
    complexity: 'O(V · E)',
    code: kuhnCode,
    run: kuhn,
    graph: matchingGraph,
    start: 0,
    theory: kuhnTheory,
    legend: {
      nodes: {
        default: 'Sin visitar',
        frontier: 'Izquierdo en la pila de la recursión',
        current: 'Izquierdo que se explora',
        visited: 'Derecho ya probado en esta búsqueda (al final: en Z)',
        alt: 'Vértice de la cobertura mínima de König',
      },
      edges: {
        active: 'Arista que se examina o del camino de aumento actual',
        tree: 'Arista del emparejamiento',
      },
    },
  },
  {
    slug: 'hopcroft-karp',
    category: 'bipartite',
    name: 'Emparejamiento máximo (Hopcroft–Karp)',
    description:
      'Busca por fases: una BFS da a cada vértice izquierdo su capa (la etiqueta) y un DFS encuentra varios caminos de aumento de longitud mínima a la vez, disjuntos entre sí. Tras cada fase el camino de aumento más corto es más largo, y eso acota el número de fases por O(√V). Termina con la cobertura de König y el violador de Hall.',
    complexity: 'O(E · √V)',
    code: hopcroftKarpCode,
    run: hopcroftKarp,
    graph: matchingGraph,
    start: 0,
    theory: hopcroftKarpTheory,
    legend: {
      nodes: {
        default: 'Sin capa',
        frontier: 'En la cola o en la pila del DFS',
        current: 'Izquierdo que se explora',
        visited: 'Con capa (la etiqueta); al final: en Z',
        alt: 'Derecho libre alcanzado por la BFS; al final: cobertura de König',
      },
      edges: {
        active: 'Arista que se examina o del camino de aumento actual',
        tree: 'Arista del emparejamiento',
      },
    },
  },
  {
    slug: 'hungarian',
    category: 'bipartite',
    name: 'Húngaro (problema de asignación)',
    description:
      'Asigna a cada fila una columna distinta con costo total mínimo. Mantiene potenciales u (filas) y v (columnas) con u[i] + v[j] ≤ a[i][j] y solo dibuja las aristas ajustadas (igualdad). Cada fila busca un camino de aumento entre ellas y, si no lo hay, modifica los potenciales por la holgura mínima δ. El costo mínimo es −v[0] y coincide con Σu + Σv.',
    complexity: 'O(n² · m)',
    code: hungarianCode,
    run: hungarian,
    graph: assignmentGraph,
    start: 0,
    theory: hungarianTheory,
    legend: {
      nodes: {
        default: 'Fuera del árbol alternante',
        current: 'Fila que se inserta',
        visited: 'En el árbol alternante',
        frontier: 'Columna con la menor holgura (j1)',
      },
      edges: {
        default: 'Arista ajustada (a = u + v), etiqueta = costo',
        tree: 'Arista asignada',
      },
    },
  },
  {
    slug: 'gale-shapley',
    category: 'bipartite',
    name: 'Emparejamiento estable (Gale–Shapley)',
    description:
      'Cada proponente se declara, por orden de preferencia, al mejor receptor al que aún no se ha declarado. Cada receptor se queda con la mejor propuesta recibida y rechaza las demás. El resultado es estable (ningún par prefiere estar junto antes que con su pareja) y es el mejor posible para quienes proponen. El dibujo solo contiene las propuestas ya hechas.',
    complexity: 'O(n²)',
    code: galeShapleyCode,
    run: galeShapley,
    graph: stableGraph,
    start: 0,
    theory: galeShapleyTheory,
    legend: {
      nodes: {
        default: 'Receptor sin compromiso',
        frontier: 'Proponente libre (en la cola)',
        current: 'Proponente que se declara',
        visited: 'Proponente comprometido',
        alt: 'Receptor comprometido',
      },
      edges: {
        active: 'Propuesta que se hace ahora',
        tree: 'Compromiso actual',
        discarded: 'Propuesta rechazada o compromiso roto',
      },
    },
  },
  {
    slug: 'bst',
    category: 'bst',
    name: 'Árbol binario de búsqueda (BST)',
    description:
      'Cada nodo guarda una clave; las menores van a su izquierda y las mayores a su derecha. Buscar, insertar y borrar bajan por un único camino, así que cuestan la altura del árbol. Al borrar un nodo con dos hijos, se copia en él la clave de su sucesor y se borra el sucesor. Sin equilibrado, el orden de llegada decide la forma: con claves ya ordenadas el árbol es una lista.',
    complexity: 'O(h) por operación',
    code: bstCode,
    run: bst,
    graph: bstExamples[0].graph,
    start: 0,
    theory: bstTheory,
    legend: {
      nodes: {
        current: 'Nodo que se compara',
        frontier: 'Antecesor en la bajada (llamada pendiente)',
        visited: 'Nodo insertado o encontrado',
        discarded: 'Nodo que se borra',
        alt: 'Hijo que lo sustituye, o sucesor',
      },
      edges: {
        active: 'Camino recorrido desde la raíz',
      },
    },
    examples: bstExamples,
  },
  {
    slug: 'avl',
    category: 'bst',
    name: 'Árbol AVL',
    description:
      'Un BST en el que, en cada nodo, las alturas de los dos subárboles difieren como mucho en 1. El número sobre cada nodo es su altura. Al volver de cada llamada se recalcula la altura y, si la diferencia llega a 2, una rotación simple o doble (casos LL, LR, RR, RL) restaura el equilibrio. La altura es como mucho 1,44·log₂(n+1).',
    complexity: 'O(log n) por operación',
    code: avlCode,
    run: avl,
    graph: avlExamples[0].graph,
    start: 0,
    theory: avlTheory,
    legend: {
      nodes: {
        current: 'Nodo que se examina',
        frontier: 'Antecesor en la bajada (llamada pendiente)',
        visited: 'Nodo insertado o encontrado',
        discarded: 'Nodo desequilibrado, o que baja en una rotación',
        alt: 'Nodo que sube en una rotación, o sucesor',
      },
      edges: {
        active: 'Camino recorrido desde la raíz',
      },
    },
    examples: avlExamples,
  },
  {
    slug: 'red-black',
    category: 'bst',
    name: 'Árbol rojinegro (red-black)',
    description:
      'Un BST con nodos rojos y negros: la raíz es negra, un rojo no tiene hijos rojos y todos los caminos de un nodo a sus hojas tienen el mismo número de negros. Así ningún camino es más del doble de largo que otro. Esta es la versión de CLRS, con centinela NIL. Tras insertar o borrar, se repara subiendo hacia la raíz con recoloreos y a lo sumo 2 rotaciones (inserción) o 3 (borrado). El anillo marca el nodo que se está reparando.',
    complexity: 'O(log n) por operación',
    code: rbtCode,
    run: rbt,
    graph: rbtExamples[0].graph,
    start: 0,
    theory: redBlackTheory,
    legend: {
      nodes: {
        red: 'Nodo rojo',
        black: 'Nodo negro',
        frontier: 'NIL dibujado a trazos, o nodo aún sin enlazar',
      },
      edges: {
        active: 'Camino recorrido desde la raíz',
      },
    },
    examples: rbtExamples,
  },
  {
    slug: 'splay',
    category: 'bst',
    name: 'Árbol splay',
    description:
      'Un BST sin información de equilibrio. Tras cada acceso, el nodo x sube a la raíz con rotaciones en parejas: zig (una), zig-zig (y sobre z, luego x sobre y) o zig-zag (x sobre y, luego x sobre z). Una operación aislada puede costar O(n), pero m operaciones cuestan O(m log n), y los nodos recientes quedan cerca de la raíz.',
    complexity: 'O(log n) amortizado por operación',
    code: splayCode,
    run: splayTree,
    graph: splayExamples[0].graph,
    start: 0,
    theory: splayTheory,
    legend: {
      nodes: {
        current: 'Nodo x que sube',
        frontier: 'Padre y de x, o antecesor en la bajada',
        visited: 'Nodo insertado o encontrado',
        discarded: 'Nodo que se borra',
        alt: 'Abuelo z de x',
      },
      edges: {
        active: 'Camino recorrido desde la raíz',
      },
    },
    examples: splayExamples,
  },
  {
    slug: 'treap',
    category: 'bst',
    name: 'Treap',
    description:
      'Un BST por clave y un montículo máximo por prioridad. El número sobre cada nodo es su prioridad, aleatoria. Con prioridades distintas, el treap de un conjunto es único: es el BST que resulta de insertar las claves por orden decreciente de prioridad. La inserción rota hacia arriba al nodo cuya prioridad supera a la de su padre, y el borrado rota el nodo hacia abajo, con el hijo de mayor prioridad, hasta que tenga a lo sumo un hijo. Altura esperada O(log n).',
    complexity: 'O(log n) esperado por operación',
    code: treapCode,
    run: treap,
    graph: treapExamples[0].graph,
    start: 0,
    theory: treapTheory,
    legend: {
      nodes: {
        current: 'Nodo que se examina',
        frontier: 'Antecesor en la bajada (llamada pendiente)',
        visited: 'Nodo insertado o encontrado',
        discarded: 'Nodo que se borra, o que baja en una rotación',
        alt: 'Nodo que sube en una rotación',
      },
      edges: {
        active: 'Camino recorrido desde la raíz',
      },
    },
    examples: treapExamples,
  },
  {
    slug: 'trie',
    category: 'strings',
    name: 'Trie (árbol de prefijos)',
    description:
      'Un árbol cuyas aristas llevan un carácter: el camino de la raíz a un nodo deletrea un prefijo, y las palabras con el mismo prefijo comparten ese tramo. Un anillo marca los nodos donde acaba una palabra. Insertar, buscar, buscar un prefijo y borrar cuestan O(|w|), sin importar cuántas palabras hay. El borrado poda la rama solo hasta el primer nodo que aún hace falta.',
    complexity: 'O(|w|) por operación',
    code: trieCode,
    run: trie,
    graph: trieExamples[0].graph,
    start: 0,
    theory: trieTheory,
    legend: {
      nodes: {
        current: 'Nodo al que se ha llegado',
        frontier: 'Nodo del camino ya recorrido',
        visited: 'Palabra encontrada o recién marcada',
        discarded: 'Nodo ausente o que se poda',
        alt: 'Nodo cuya marca de fin de palabra cambia',
      },
      edges: {
        active: 'Camino recorrido desde la raíz',
      },
    },
    examples: trieExamples,
  },
  {
    slug: 'suffix-tree',
    category: 'strings',
    name: 'Árbol de sufijos (Ukkonen)',
    description:
      'El trie de todos los sufijos de un texto, con los caminos sin ramificación comprimidos en una arista. Se construye en tiempo lineal leyendo el texto de izquierda a derecha, un carácter por fase. El algoritmo mantiene el punto activo (nodo, arista y longitud), el número de sufijos pendientes y los enlaces de sufijo. El anillo marca el nodo activo; el número sobre cada hoja es el inicio de su sufijo.',
    complexity: 'O(n) construcción (Ukkonen)',
    code: suffixTreeCode,
    run: suffixTree,
    graph: suffixTreeExamples[0].graph,
    start: 0,
    theory: suffixTreeTheory,
    legend: {
      nodes: {
        current: 'Nodo activo',
        frontier: 'Último nodo interno a la espera de enlace',
        visited: 'Nodo o hoja recién creados',
      },
      edges: {
        active: 'Arista por la que baja el punto activo',
      },
    },
    examples: suffixTreeExamples,
  },
  {
    slug: 'segment-tree',
    category: 'ranges',
    name: 'Árbol de segmentos',
    description:
      'Cada nodo guarda la suma de un segmento del arreglo y sus hijos guardan las dos mitades. Una consulta de rango se arma con pocos nodos disjuntos; una actualización recalcula solo el camino de la hoja a la raíz. El número sobre cada nodo es su segmento. Aquí se suma; con mínimo o máximo solo cambia la línea que combina a los hijos.',
    complexity: 'O(log n) por consulta/actualización',
    code: segmentTreeCode,
    run: segmentTree,
    graph: segmentTreeExamples[0].graph,
    start: 0,
    theory: segmentTreeTheory,
    legend: {
      nodes: {
        current: 'Nodo que se visita',
        frontier: 'Antecesor en la bajada (llamada pendiente)',
        visited: 'Nodo ya calculado, o cuyo valor se usa en la respuesta',
        discarded: 'Segmento fuera del rango: no aporta',
      },
      edges: {
        active: 'Camino recorrido desde la raíz',
      },
    },
    examples: segmentTreeExamples,
  },
  {
    slug: 'fenwick',
    category: 'ranges',
    name: 'Árbol de Fenwick (BIT)',
    description:
      'Un solo arreglo con índices desde 1 en el que bit[i] guarda la suma de las a[i - lowbit(i) + 1 .. i], donde lowbit(i) es el bit más bajo encendido de i. El prefijo se obtiene apagando bits del índice, y la actualización sumando lowbit hasta salir del arreglo. El número sobre cada nodo es el rango que cubre.',
    complexity: 'O(log n) por consulta/actualización',
    code: fenwickCode,
    run: fenwick,
    graph: fenwickExamples[0].graph,
    start: 0,
    theory: fenwickTheory,
    legend: {
      nodes: {
        current: 'Posición que se lee o se actualiza',
        frontier: 'Siguiente posición del camino',
        visited: 'Posición ya actualizada, o sumada en la consulta',
        discarded: 'Posición cuyo prefijo se resta',
      },
      edges: {
        active: 'Salto de i a i + lowbit(i)',
      },
    },
    examples: fenwickExamples,
  },
  {
    slug: 'sparse-table',
    category: 'ranges',
    name: 'Sparse table (tabla dispersa)',
    description:
      'Para un arreglo que no cambia, guarda el mínimo de todos los segmentos de longitud potencia de 2: sp[k][i] cubre a[i .. i + 2^k - 1]. Cada celda sale de dos de la fila anterior, y una celda sirve a dos de la siguiente, así que forma un grafo acíclico y no un árbol. Cualquier rango se cubre con dos bloques que se solapan, lo que vale para el mínimo pero no para la suma.',
    complexity: 'O(n log n) construcción, O(1) por consulta',
    code: sparseTableCode,
    run: sparseTable,
    graph: sparseTableExamples[0].graph,
    start: 0,
    theory: sparseTableTheory,
    legend: {
      nodes: {
        current: 'Primer bloque (o primera mitad de la celda que se calcula)',
        alt: 'Segundo bloque (o segunda mitad)',
        visited: 'Posición cubierta por los dos bloques (solapamiento)',
        discarded: 'Rango de la consulta',
      },
      edges: {},
    },
    examples: sparseTableExamples,
  },
  {
    slug: 'lca-binary-lifting',
    category: 'lca',
    name: 'LCA con binary lifting',
    description:
      'Para cada vértice se guardan sus antecesores a 1, 2, 4, 8… pasos: up[k][v] es el antecesor de v a 2^k pasos. Una consulta primero sube el vértice más profundo hasta la profundidad del otro, con un salto por cada bit de la diferencia, y después sube a los dos a la vez, de mayor a menor k, saltando solo si los destinos difieren. Al final los dos son hijos del LCA. La etiqueta d=… sobre cada nodo es su profundidad.',
    complexity: 'O(n log n) preprocesamiento, O(log n) por consulta',
    code: lcaBinaryLiftingCode,
    run: lcaBinaryLifting,
    graph: lcaBinaryLiftingExamples[0].graph,
    start: 0,
    theory: lcaBinaryLiftingTheory,
    legend: {
      nodes: {
        current: 'Vértice que se visita, o u en la consulta',
        frontier: 'Antecesor en el dfs, o candidato a salto',
        visited: 'Vértice por el que ya pasó u, o el LCA',
        alt: 'Vértice v de la consulta',
      },
      edges: {
        active: 'Camino del dfs, o caminos de u y v hasta el LCA',
      },
    },
    examples: lcaBinaryLiftingExamples,
  },
  {
    slug: 'lca-euler-tour',
    category: 'lca',
    name: 'LCA con recorrido de Euler y sparse table',
    description:
      'Se recorre el árbol en profundidad escribiendo cada vértice al entrar y al volver de cada hijo, lo que da 2n − 1 entradas. El LCA de u y v es el vértice de menor profundidad entre sus primeras apariciones, y una tabla dispersa de mínimos por profundidad lo devuelve con dos lecturas. La etiqueta i=… sobre cada nodo es su primera posición en el recorrido.',
    complexity: 'O(n log n) preprocesamiento, O(1) por consulta',
    code: lcaEulerTourCode,
    run: lcaEulerTour,
    graph: lcaEulerTourExamples[0].graph,
    start: 0,
    theory: lcaEulerTourTheory,
    legend: {
      nodes: {
        current: 'Vértice que se visita, o u en la consulta',
        frontier: 'Antecesor en el dfs, o vértice del camino al LCA',
        visited: 'El LCA',
        alt: 'Vértice v de la consulta',
      },
      edges: {
        active: 'Camino del dfs, o caminos de u y v hasta el LCA',
      },
    },
    examples: lcaEulerTourExamples,
  },
  {
    slug: 'dsu-naive',
    category: 'dsu',
    name: 'DSU ingenuo (union-find)',
    description:
      'Cada conjunto es un árbol cuyas flechas apuntan al padre; la raíz es su representante. find sube hasta la raíz, y unite cuelga la raíz de un conjunto de la del otro. Es correcto, pero la forma de los árboles depende del orden de las uniones: una cadena de uniones deja un camino y cada búsqueda cuesta hasta n − 1 pasos.',
    complexity: 'O(n) por operación (peor caso)',
    code: dsuNaiveCode,
    run: dsuNaive,
    graph: dsuNaiveExamples[0].graph,
    start: 0,
    theory: dsuNaiveTheory,
    legend: {
      nodes: {
        current: 'Elemento por el que va find, o raíz a de unite',
        frontier: 'Elemento ya recorrido en el camino',
        visited: 'Raíz encontrada (anillo) o mismo conjunto',
        alt: 'Raíz b de unite',
      },
      edges: {
        active: 'Camino recorrido, o enlace recién creado',
      },
    },
    examples: dsuNaiveExamples,
  },
  {
    slug: 'dsu-by-size',
    category: 'dsu',
    name: 'DSU con unión por tamaño',
    description:
      'Igual que el ingenuo, pero cada raíz guarda el tamaño de su conjunto (la etiqueta s=… sobre las raíces) y unite cuelga siempre la raíz del conjunto más pequeño de la del más grande. Un elemento solo baja de nivel cuando su conjunto al menos se duplica, así que la altura nunca pasa de log2 n.',
    complexity: 'O(log n) por operación',
    code: dsuBySizeCode,
    run: dsuBySize,
    graph: dsuBySizeExamples[0].graph,
    start: 0,
    theory: dsuBySizeTheory,
    legend: {
      nodes: {
        current: 'Elemento por el que va find, o raíz del conjunto grande',
        frontier: 'Elemento ya recorrido en el camino',
        visited: 'Raíz encontrada (anillo) o mismo conjunto',
        alt: 'Raíz del conjunto pequeño',
      },
      edges: {
        active: 'Camino recorrido, o enlace recién creado',
      },
    },
    examples: dsuBySizeExamples,
  },
  {
    slug: 'dsu-path-compression',
    category: 'dsu',
    name: 'DSU con unión por rango y compresión de caminos',
    description:
      'Se añade el rango (la etiqueta r=… sobre cada nodo): unite cuelga la raíz de menor rango de la de mayor rango y solo sube el rango cuando son iguales. find es recursivo y, al volver, cuelga cada nodo del camino directamente de la raíz. Los rangos no cambian al comprimir. El coste amortizado por operación es O(log* n) (Tarjan demostró Θ(α(n))).',
    complexity: 'O(log* n) amortizado (Θ(α(n)) según Tarjan)',
    code: dsuPathCompressionCode,
    run: dsuPathCompression,
    graph: dsuPathCompressionExamples[0].graph,
    start: 0,
    theory: dsuPathCompressionTheory,
    legend: {
      nodes: {
        current: 'Elemento de la llamada recursiva que se está resolviendo',
        frontier: 'Elemento cuya llamada espera a la de más abajo',
        visited: 'Elemento ya comprimido, o raíz encontrada',
        alt: 'Raíz b de unite',
      },
      edges: {
        active: 'Camino recorrido, o nueva arista hacia la raíz',
      },
    },
    examples: dsuPathCompressionExamples,
  },
  {
    slug: 'small-to-large',
    category: 'dsutree',
    name: 'Small-to-large con mapas (O(n log² n))',
    description:
      'Se quiere, para cada vértice, una respuesta sobre los colores de su subárbol; aquí, la suma de los colores más frecuentes. Cada vértice tiene un mapa de color a frecuencia: toma prestado el del hijo cuyo mapa tiene más entradas (se intercambian los punteros, sin copiar) y le pasa, una a una, las entradas de los demás. Como solo se insertan colores, basta mantener la frecuencia máxima best y la suma sum de los colores que la alcanzan. La etiqueta cN sobre cada nodo es su color y las entradas se escriben cN×k.',
    complexity: 'O(n log² n): n log n entradas movidas, cada una cuesta O(log n) en un mapa ordenado',
    code: smallToLargeCode,
    run: smallToLarge,
    graph: smallToLargeExamples[0].graph,
    start: 0,
    theory: smallToLargeTheory,
    legend: {
      nodes: {
        current: 'Vértice cuya llamada se está resolviendo',
        frontier: 'Antecesor esperando a sus hijos',
        visited: 'Vértice ya resuelto (su mapa se fusionó en el de su padre)',
        alt: 'Hijo cuyo mapa se está fusionando',
      },
      edges: {
        active: 'Camino de llamadas, o hijo que se fusiona',
      },
    },
    examples: smallToLargeExamples,
  },
  {
    slug: 'dsu-on-tree',
    category: 'dsutree',
    name: 'Sack (DSU on tree) con arreglo global (O(n log n))',
    description:
      'Mismo problema, pero con una sola «bolsa»: un arreglo cnt indexado por color. El preprocesamiento calcula los tamaños de los subárboles, marca el hijo pesado de cada vértice (el de mayor subárbol) y numera los vértices en un recorrido de Euler, de modo que cada subárbol es un intervalo. Para un vértice v se resuelven primero los hijos ligeros, vaciando la bolsa tras cada uno, y al final el pesado, cuyos datos se conservan; después se suman a la bolsa los vértices de los subárboles ligeros recorriendo sus intervalos, y por último el propio v. Si v es un hijo ligero, se vacía la bolsa antes de volver.',
    complexity: 'O(n log n): cada vértice se suma y se borra una vez por cada arista ligera de su camino a la raíz',
    code: sackCode,
    run: sack,
    graph: sackExamples[0].graph,
    start: 0,
    theory: sackTheory,
    legend: {
      nodes: {
        current: 'Vértice cuya llamada se está resolviendo',
        frontier: 'Antecesor esperando a sus hijos',
        visited: 'Vértice ya resuelto y fuera de la bolsa',
        alt: 'Vértice contado ahora en la bolsa cnt',
        discarded: 'Vértice de un subárbol ligero que aún no se ha sumado',
      },
      edges: {
        tree: 'Arista al hijo pesado',
        active: 'Camino de llamadas',
      },
    },
    examples: sackExamples,
  },
  {
    slug: 'centroid-decomposition',
    category: 'centroid',
    name: 'Descomposición por centroides: construcción',
    description:
      'Se busca un vértice que parta el árbol en trozos de a lo sumo la mitad de su tamaño (el centroide), se retira, y se repite en cada trozo; el centroide de cada trozo cuelga del que lo creó. Para elegirlo, calcSize calcula los tamaños de los subárboles desde un vértice y findCentroid desciende hacia el hijo cuyo subárbol supera la mitad. El resultado es un árbol de centroides de altura a lo sumo log2 n sobre los mismos vértices. Las etiquetas L son el nivel de cada centroide y s, el tamaño del subárbol durante la búsqueda; al final se dibuja el árbol de centroides.',
    complexity: 'O(n log n): n vértices por nivel y a lo sumo log2 n + 1 niveles',
    code: centroidBuildCode,
    run: centroidBuild,
    graph: centroidBuildExamples[0].graph,
    start: 0,
    theory: centroidBuildTheory,
    legend: {
      nodes: {
        current: 'Vértice que se está examinando',
        frontier: 'Componente que se está descomponiendo',
        visited: 'Centroide ya elegido (retirado del árbol)',
      },
      edges: {
        tree: 'Arista de la componente actual',
        active: 'Descenso de findCentroid',
        discarded: 'Arista que toca un centroide retirado',
      },
    },
    examples: centroidBuildExamples,
  },
  {
    slug: 'centroid-nearest-marked',
    category: 'centroid',
    name: 'Centroides: vértice marcado más cercano',
    description:
      'Se marcan vértices uno a uno y, en cualquier momento, se pregunta la distancia de un vértice v al marcado más cercano. Tras construir la descomposición, cada vértice guarda su distancia a cada antecesor centroide, y cada centroide a guarda best[a], la distancia al marcado más cercano de su componente. Marcar v actualiza los best de sus antecesores y consultar v combina best[a] más la distancia de v a a en cada uno de ellos; el mínimo es la respuesta porque, para cualquier par de vértices, su antecesor común más bajo está en el camino que los une. Las etiquetas b son best (∞ si no hay marcados en la componente).',
    complexity: 'O(n log n) para construir y O(log n) por marca o consulta',
    code: nearestMarkedCode,
    run: nearestMarked,
    graph: nearestMarkedExamples[0].graph,
    start: 0,
    theory: nearestMarkedTheory,
    legend: {
      nodes: {
        current: 'Vértice de la operación',
        frontier: 'Antecesor centroide del vértice de la operación',
        alt: 'Vértice marcado',
        visited: 'Centroide ya elegido (durante la construcción)',
      },
      edges: {
        active: 'Camino del vértice a su antecesor centroide',
        discarded: 'Arista que toca un centroide retirado',
      },
    },
    examples: nearestMarkedExamples,
  },
  {
    slug: 'hld-path-queries',
    category: 'hld',
    name: 'HLD: consultas de máximo en un camino',
    description:
      'Cada vértice tiene un valor y se piden el máximo de los valores de un camino entre dos vértices y cambios del valor de un vértice. El primer recorrido calcula los tamaños y elige el hijo pesado de cada vértice (el de mayor subárbol); el segundo agrupa los vértices en cadenas de aristas pesadas y los numera de modo que cada cadena ocupa posiciones consecutivas, y sobre ese orden se construye un árbol de segmentos de máximo. Una consulta sube de cadena en cadena, consultando en el árbol de segmentos el tramo de cada una, hasta que ambos extremos caen en la misma. Las etiquetas h son la cabeza de cada cadena y, tras el preprocesamiento, v es el valor.',
    complexity: 'O(n) de preprocesamiento, O(log n) por actualización y O(log² n) por consulta',
    code: hldCode,
    run: hld,
    graph: hldExamples[0].graph,
    start: 0,
    theory: hldTheory,
    legend: {
      nodes: {
        current: 'Vértice que se está examinando (u y v en la consulta)',
        alt: 'Vértice del camino ya consultado',
      },
      edges: {
        tree: 'Arista pesada (une los vértices de una cadena)',
        active: 'Arista ligera que cruza la consulta',
      },
    },
    examples: hldExamples,
  },
];

export function findAlgorithm(
  category: string | undefined,
  slug: string | undefined,
): AlgorithmDef | undefined {
  return algorithms.find((a) => a.category === category && a.slug === slug);
}
