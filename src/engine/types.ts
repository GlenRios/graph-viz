export interface GraphNode {
  id: number;
  x: number;
  y: number;
  /** Texto que se dibuja dentro del nodo en lugar del id (p. ej. "¬x2" en 2-SAT). */
  label?: string;
}

export interface GraphEdge {
  from: number;
  to: number;
  weight?: number;
}

export interface Graph {
  directed: boolean;
  nodes: GraphNode[];
  edges: GraphEdge[];
  /**
   * Solo 2-SAT: cláusulas (a ∨ b) dadas por literales, con la codificación
   * literal 2i = x_i y 2i+1 = ¬x_i. Las aristas del grafo son sus implicaciones.
   */
  clauses?: [number, number][];
  /** Solo redes de flujo: vértice sumidero (el origen es el `start` del algoritmo). */
  sink?: number;
  /**
   * Solo Gale–Shapley: lista de preferencias de cada vértice (ids del otro lado,
   * de más a menos preferido), indexada por el id del vértice.
   */
  prefs?: Record<number, number[]>;
  /** Solo grafos bipartitos de emparejamiento: los ids menores que este valor son el lado izquierdo. */
  leftCount?: number;
  /** Solo árboles de búsqueda: la secuencia de operaciones que se aplican, empezando con el árbol vacío. */
  ops?: TreeOp[];
  /** Solo tries: la secuencia de operaciones sobre palabras, empezando con el trie vacío. */
  wordOps?: WordOp[];
  /** Solo árbol de sufijos: el texto (sin el terminador, que se añade solo). */
  text?: string;
  /** Solo estructuras de rango: el arreglo inicial. */
  array?: number[];
  /** Solo estructuras de rango: la secuencia de consultas y actualizaciones (índices desde 0). */
  rangeOps?: RangeOp[];
  /** Solo LCA: las consultas (u, v) que se responden sobre el árbol enraizado en `start`. */
  queries?: [number, number][];
  /** Solo DSU: número de elementos (0..n-1) y operaciones que se aplican en orden. */
  dsuSize?: number;
  dsuOps?: DsuOp[];
  /** Solo DSU on tree: el color de cada vértice; el árbol se enraíza en el `start` del algoritmo. */
  colors?: number[];
  /** Solo centroides (vértice marcado más cercano): las operaciones, sobre el árbol enraizado en `start` y sin vértices marcados al inicio. */
  nearOps?: NearOp[];
  /** Solo HLD: el valor de cada vértice y las operaciones sobre caminos, sobre el árbol enraizado en `start`. */
  values?: number[];
  pathOps?: PathOp[];
}

/** Marcar el vértice `v` o preguntar por la distancia del vértice `v` al marcado más cercano. */
export interface NearOp {
  kind: 'mark' | 'query';
  v: number;
}

/** Cambiar el valor del vértice `a` por `b` (`update`) o consultar el máximo del camino entre `a` y `b` (`query`). */
export interface PathOp {
  kind: 'update' | 'query';
  a: number;
  b: number;
}

/** Una operación sobre un trie. */
export interface DsuOp {
  kind: 'union' | 'find' | 'same';
  a: number;
  b?: number;
}

export interface WordOp {
  kind: 'insert' | 'search' | 'prefix' | 'delete';
  word: string;
}

/** Una operación sobre una estructura de rango: consulta del intervalo [l, r] o suma de `value` en la posición `l`. */
export interface RangeOp {
  kind: 'query' | 'update';
  l: number;
  /** Solo en las consultas. */
  r?: number;
  /** Solo en las actualizaciones. */
  value?: number;
}

/** Una operación sobre un árbol de búsqueda; `priority` solo la usa el treap al insertar. */
export interface TreeOp {
  kind: 'insert' | 'search' | 'delete';
  key: number;
  priority?: number;
}

/** Estado visual de un nodo en un paso de la animación. */
export type NodeState =
  | 'default'
  | 'current'
  | 'visited'
  | 'frontier'
  | 'discarded'
  | 'alt'
  /** Solo árboles rojinegros: nodo rojo y nodo negro. */
  | 'red'
  | 'black';

/** Estado visual de una arista en un paso de la animación. */
export type EdgeState = 'default' | 'active' | 'tree' | 'discarded';

/** Estructura auxiliar mostrada junto al grafo (cola, pila, etc.). */
export interface StructureSnapshot {
  name: string;
  items: (number | string)[];
}

/** Papel de una celda resaltada en una tabla. */
export type CellRole = 'active' | 'updated' | 'source';

/** Tabla mostrada junto al grafo (distancias, matriz de distancias...). */
export interface TableSnapshot {
  title: string;
  rowLabels: string[];
  colLabels: string[];
  cells: string[][];
  /** Celdas resaltadas; la clave es "fila,columna". */
  highlights?: Record<string, CellRole>;
}

/** Una "foto" completa del estado del algoritmo; permite ir adelante y atrás. */
export interface Step {
  /** Línea (1-indexada) del código mostrado que se está ejecutando. */
  line: number;
  nodeStates: Record<number, NodeState>;
  /** Clave de arista: ver edgeKey en graphUtils.ts. */
  edgeStates: Record<string, EdgeState>;
  note: string;
  structures: StructureSnapshot[];
  /** Texto pequeño sobre cada nodo (p. ej. su distancia provisional). */
  nodeLabels?: Record<number, string>;
  /** Texto de cada arista en lugar de su peso (p. ej. "f/c" en flujos); clave como en edgeStates. */
  edgeLabels?: Record<string, string>;
  table?: TableSnapshot;
  /** Nodos que se señalan con un anillo además de su estado (p. ej. el nodo z de un árbol rojinegro). */
  focus?: number[];
  /**
   * Grafo alterno que se dibuja en este paso en lugar del original (p. ej. el
   * grafo transpuesto o el grafo de componentes). Los estados y etiquetas del
   * paso se refieren a los vértices y aristas de este grafo.
   */
  graph?: Graph;
}

export type Algorithm = (graph: Graph, start: number) => Generator<Step, void, undefined>;

/** Qué significa cada estado en un algoritmo concreto; los ausentes no se muestran. */
export interface LegendConfig {
  nodes: Partial<Record<NodeState, string>>;
  edges: Partial<Record<EdgeState, string>>;
}
