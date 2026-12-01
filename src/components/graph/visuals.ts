import type { EdgeState, LegendConfig, NodeState } from '../../engine/types';

export interface NodeVisual {
  fill: string;
  stroke: string;
  strokeWidth: number;
  dash?: string;
  /** Anillo exterior (refuerza el estado sin depender solo del color). */
  ring?: string;
  text: string;
}

export interface EdgeVisual {
  stroke: string;
  strokeWidth: number;
  dash?: string;
}

export const nodeVisuals: Record<NodeState, NodeVisual> = {
  default: {
    fill: 'var(--node-default)',
    stroke: 'var(--text-muted)',
    strokeWidth: 2,
    text: 'var(--text)',
  },
  frontier: {
    fill: 'var(--surface)',
    stroke: 'var(--state-frontier)',
    strokeWidth: 3,
    dash: '5 3',
    text: 'var(--text)',
  },
  current: {
    fill: 'var(--state-current)',
    stroke: 'var(--state-current)',
    strokeWidth: 2,
    ring: 'var(--state-current)',
    text: 'var(--on-state)',
  },
  visited: {
    fill: 'var(--state-visited)',
    stroke: 'var(--state-visited)',
    strokeWidth: 2,
    text: 'var(--on-state)',
  },
  discarded: {
    fill: 'var(--state-discarded)',
    stroke: 'var(--state-discarded)',
    strokeWidth: 2,
    text: 'var(--on-state)',
  },
  /** Segundo color de relleno (p. ej. el otro lado de una bipartición). */
  alt: {
    fill: 'var(--state-alt)',
    stroke: 'var(--state-alt)',
    strokeWidth: 2,
    text: 'var(--on-state)',
  },
  /** Nodo rojo de un árbol rojinegro. */
  red: {
    fill: 'var(--state-red)',
    stroke: 'var(--state-red)',
    strokeWidth: 2,
    text: '#ffffff',
  },
  /** Nodo negro de un árbol rojinegro. */
  black: {
    fill: 'var(--state-black)',
    stroke: 'var(--state-black-edge)',
    strokeWidth: 2,
    text: '#ffffff',
  },
};

/** Color del anillo con el que se señalan los nodos de `Step.focus`. */
export const FOCUS_RING = 'var(--state-current)';

export const edgeVisuals: Record<EdgeState, EdgeVisual> = {
  default: { stroke: 'var(--text-muted)', strokeWidth: 2 },
  active: { stroke: 'var(--state-current)', strokeWidth: 4 },
  tree: { stroke: 'var(--state-tree)', strokeWidth: 4 },
  discarded: { stroke: 'var(--state-discarded)', strokeWidth: 2, dash: '6 4' },
};

/** Orden en que se muestran los estados en la leyenda. */
export const NODE_LEGEND_ORDER: NodeState[] = [
  'default',
  'frontier',
  'current',
  'visited',
  'alt',
  'red',
  'black',
  'discarded',
];
export const EDGE_LEGEND_ORDER: EdgeState[] = ['default', 'active', 'tree', 'discarded'];

/** Leyenda por defecto (recorridos BFS y DFS). */
export const defaultLegend: LegendConfig = {
  nodes: {
    default: 'Sin visitar',
    frontier: 'En espera (cola/pila)',
    current: 'Nodo actual',
    visited: 'Procesado',
  },
  edges: {
    tree: 'Arista del árbol',
    discarded: 'Arista descartada',
  },
};
