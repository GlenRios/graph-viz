import { edgeKey } from '../../engine/graphUtils';
import type { Graph, GraphEdge, GraphNode } from '../../engine/types';

/** Nodo de un árbol n-ario que se va a dibujar; cada hijo cuelga de una arista con texto. */
export interface LNode {
  uid: number;
  text: string;
  kids: { label: string; node: LNode }[];
}

const VIEW_W = 600;
const MARGIN_TOP = 62;

/** Clave de la arista (padre, hijo) del grafo dibujado. */
export const ek = (a: number, b: number): string => edgeKey(a, b, false);

/**
 * Dibuja un árbol n-ario: las hojas ocupan lugares consecutivos de izquierda a derecha, cada nodo
 * interno se centra sobre sus hijos y la altura es la profundidad. Devuelve también el texto de cada arista.
 */
export function layoutNary(root: LNode): { graph: Graph; edgeLabels: Record<string, string> } {
  const slot = new Map<number, number>();
  const depthOf = new Map<number, number>();
  const edges: GraphEdge[] = [];
  const edgeLabels: Record<string, string> = {};
  const order: LNode[] = [];
  let leaves = 0;
  let maxDepth = 0;
  const go = (n: LNode, d: number) => {
    maxDepth = Math.max(maxDepth, d);
    depthOf.set(n.uid, d);
    order.push(n);
    if (n.kids.length === 0) {
      slot.set(n.uid, leaves++);
      return;
    }
    for (const k of n.kids) {
      edges.push({ from: n.uid, to: k.node.uid });
      edgeLabels[ek(n.uid, k.node.uid)] = k.label;
      go(k.node, d + 1);
    }
    slot.set(n.uid, (slot.get(n.kids[0].node.uid)! + slot.get(n.kids[n.kids.length - 1].node.uid)!) / 2);
  };
  go(root, 0);
  const span = Math.max(0, leaves - 1);
  const dx = span > 0 ? Math.min(70, (VIEW_W - 80) / span) : 0;
  const x0 = VIEW_W / 2 - (dx * span) / 2;
  const dy = Math.min(75, 290 / Math.max(1, maxDepth));
  const nodes: GraphNode[] = order.map((n) => ({
    id: n.uid,
    x: x0 + slot.get(n.uid)! * dx,
    y: MARGIN_TOP + depthOf.get(n.uid)! * dy,
    label: n.text,
  }));
  return { graph: { directed: false, nodes, edges }, edgeLabels };
}

/**
 * Dibuja un bosque: cada árbol con el mismo criterio que `layoutNary`, uno junto a otro de izquierda a derecha
 * y con un pequeño hueco entre árboles. Las aristas van del hijo al padre (grafo dirigido, flechas hacia arriba).
 */
export function layoutForest(roots: LNode[]): Graph {
  const slot = new Map<number, number>();
  const depthOf = new Map<number, number>();
  const edges: GraphEdge[] = [];
  const order: LNode[] = [];
  let leaves = 0;
  let maxDepth = 0;
  const go = (n: LNode, d: number) => {
    maxDepth = Math.max(maxDepth, d);
    depthOf.set(n.uid, d);
    order.push(n);
    if (n.kids.length === 0) {
      slot.set(n.uid, leaves++);
      return;
    }
    for (const k of n.kids) {
      edges.push({ from: k.node.uid, to: n.uid });
      go(k.node, d + 1);
    }
    slot.set(n.uid, (slot.get(n.kids[0].node.uid)! + slot.get(n.kids[n.kids.length - 1].node.uid)!) / 2);
  };
  roots.forEach((r, i) => {
    go(r, 0);
    if (i < roots.length - 1) leaves += 0.3;
  });
  const span = Math.max(0, leaves - 1);
  const dx = span > 0 ? Math.min(70, (VIEW_W - 80) / span) : 0;
  const x0 = VIEW_W / 2 - (dx * span) / 2;
  const dy = Math.min(75, 290 / Math.max(1, maxDepth));
  const nodes: GraphNode[] = order.map((n) => ({
    id: n.uid,
    x: x0 + slot.get(n.uid)! * dx,
    y: MARGIN_TOP + depthOf.get(n.uid)! * dy,
    label: n.text,
  }));
  nodes.sort((a, b) => a.id - b.id);
  return { directed: true, nodes, edges };
}
