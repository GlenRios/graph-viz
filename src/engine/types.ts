export interface GraphNode {
  id: number;
  x: number;
  y: number;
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
}

/** Estado visual de un nodo en un paso de la animación. */
export type NodeState = 'default' | 'current' | 'visited' | 'frontier' | 'discarded';

/** Estado visual de una arista en un paso de la animación. */
export type EdgeState = 'default' | 'active' | 'tree' | 'discarded';

/** Estructura auxiliar mostrada junto al grafo (cola, pila, etc.). */
export interface StructureSnapshot {
  name: string;
  items: (number | string)[];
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
}

export type Algorithm = (graph: Graph, start: number) => Generator<Step, void, undefined>;