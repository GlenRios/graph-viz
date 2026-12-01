import { edgeKey } from '../../engine/graphUtils';
import type {
  EdgeState,
  Graph,
  GraphEdge,
  GraphNode,
  NodeState,
  Step,
  StructureSnapshot,
  TreeOp,
} from '../../engine/types';

/** Lo mínimo que necesita el dibujo de un árbol binario. `uid` identifica al nodo aunque cambie su clave. */
export interface BNode {
  uid: number;
  key: number;
  left: BNode | null;
  right: BNode | null;
}

/** Hueco vacío que se dibuja como un nodo "NIL" (lo usa el rojinegro para señalar a x cuando es el centinela). */
export interface Ghost {
  parent: BNode;
  side: 'left' | 'right';
  label: string;
}

/** Identificador del nodo fantasma en el grafo dibujado. */
export const GHOST_UID = -1;

const VIEW_W = 600;
const MARGIN_TOP = 45;

/**
 * Dibuja un árbol como grafo: la posición horizontal es el lugar del nodo en el recorrido inorden
 * (así una rotación no cambia las abscisas, solo las alturas) y la vertical es su profundidad.
 * `nil` es el centinela de los rojinegros: un hijo igual a `nil` cuenta como hijo ausente.
 */
export function treeGraph(
  root: BNode | null,
  opts: { nil?: BNode; ghost?: Ghost; more?: BNode[] } = {},
): Graph {
  const { nil, ghost } = opts;
  const order: { uid: number; label: string; depth: number; slot: number }[] = [];
  const edges: GraphEdge[] = [];
  let maxDepth = 0;
  let slot = 0;

  const child = (n: BNode, side: 'left' | 'right'): BNode | null => {
    const c = n[side];
    if (c !== null && c !== nil) return c;
    if (ghost && ghost.parent === n && ghost.side === side) {
      return { uid: GHOST_UID, key: 0, left: null, right: null };
    }
    return null;
  };

  const visit = (n: BNode, depth: number) => {
    maxDepth = Math.max(maxDepth, depth);
    const l = child(n, 'left');
    if (l) {
      edges.push({ from: n.uid, to: l.uid });
      visit(l, depth + 1);
    }
    order.push({ uid: n.uid, label: n.uid === GHOST_UID ? (ghost?.label ?? 'NIL') : String(n.key), depth, slot: slot++ });
    const r = child(n, 'right');
    if (r) {
      edges.push({ from: n.uid, to: r.uid });
      visit(r, depth + 1);
    }
  };
  // Cada árbol de un bosque (p. ej. los dos trozos de un splay al borrar) va a continuación del anterior, con un hueco.
  let first = true;
  for (const r of [root, ...(opts.more ?? [])]) {
    if (r === null || r === nil) continue;
    if (!first) slot += 0.8;
    first = false;
    visit(r, 0);
  }

  const span = order.length > 0 ? order[order.length - 1].slot : 0;
  const dx = span > 0 ? Math.min(64, (VIEW_W - 80) / span) : 0;
  const x0 = VIEW_W / 2 - (dx * span) / 2;
  const dy = Math.min(70, 320 / Math.max(1, maxDepth));
  const nodes: GraphNode[] = order.map((o) => ({
    id: o.uid,
    x: x0 + o.slot * dx,
    y: MARGIN_TOP + o.depth * dy,
    label: o.label,
  }));
  return { directed: false, nodes, edges };
}

/** Claves en inorden (si el árbol es de búsqueda, salen ordenadas). */
export function inorderKeys(root: BNode | null, nil?: BNode): number[] {
  const out: number[] = [];
  const go = (n: BNode | null) => {
    if (n === null || n === nil) return;
    go(n.left);
    out.push(n.key);
    go(n.right);
  };
  go(root);
  return out;
}

/** Número de nodos. */
export function sizeOf(root: BNode | null, nil?: BNode): number {
  return root === null || root === nil ? 0 : 1 + sizeOf(root.left, nil) + sizeOf(root.right, nil);
}

/** Altura en nodos (el árbol vacío tiene altura 0, una hoja 1). */
export function heightOf(root: BNode | null, nil?: BNode): number {
  return root === null || root === nil ? 0 : 1 + Math.max(heightOf(root.left, nil), heightOf(root.right, nil));
}

/** Clave de la arista (padre, hijo) en el grafo dibujado. */
export const ek = (a: number, b: number): string => edgeKey(a, b, false);

/**
 * Estados de la pila de la recursión: el último nodo es el "actual" y los anteriores esperan
 * (están en espera, `frontier`).
 */
export function stackStates(stack: BNode[]): Record<number, NodeState> {
  const states: Record<number, NodeState> = {};
  stack.forEach((n, i) => {
    states[n.uid] = i === stack.length - 1 ? 'current' : 'frontier';
  });
  return states;
}

/** Aristas del camino que recorre la pila (de la raíz hacia abajo), marcadas como activas. */
export function stackEdges(stack: BNode[]): Record<string, EdgeState> {
  const edges: Record<string, EdgeState> = {};
  for (let i = 1; i < stack.length; i++) edges[ek(stack[i - 1].uid, stack[i].uid)] = 'active';
  return edges;
}

/** Texto de una operación: insert(5), search(5), delete(5). */
export function opText(op: TreeOp, withPriority = false): string {
  const name = { insert: 'insert', search: 'search', delete: 'delete' }[op.kind];
  return op.kind === 'insert' && withPriority && op.priority !== undefined
    ? `${name}(${op.key}, p=${op.priority})`
    : `${name}(${op.key})`;
}

/** Operaciones del ejemplo (las que trae el grafo). */
export function opsOf(graph: Graph): TreeOp[] {
  return graph.ops ?? [];
}

/**
 * Separa las marcas de un código fuente. Una línea que termina en `§etiqueta` queda numerada con ese
 * nombre, de modo que los pasos de la animación se enlazan al código por nombre y no por número.
 * Devuelve el código sin las marcas y la tabla etiqueta → línea (1-indexada). Usar una etiqueta
 * inexistente lanza un error, para detectar erratas.
 */
export function parseCode(src: string): { code: string; L: Record<string, number> } {
  const table: Record<string, number> = {};
  const lines = src.split('\n').map((text, i) => {
    const m = /\s*§(\w+)\s*$/.exec(text);
    if (!m) return text;
    if (m[1] in table) throw new Error(`Etiqueta repetida: ${m[1]}`);
    table[m[1]] = i + 1;
    return text.slice(0, m.index);
  });
  const L = new Proxy(table, {
    get(target, prop) {
      if (typeof prop !== 'string') return undefined;
      if (!(prop in target)) throw new Error(`Etiqueta de código inexistente: ${prop}`);
      return target[prop];
    },
  });
  return { code: lines.join('\n'), L };
}

/** Grafo de un ejemplo: no tiene nodos propios, solo la lista de operaciones. */
export function opsGraph(ops: TreeOp[]): Graph {
  return { directed: false, nodes: [], edges: [], ops };
}

/** Lo que un paso añade a lo que se deduce del árbol y de la pila de la recursión. */
export interface SnapEx {
  /** Estados por uid; mandan sobre los de la pila. */
  states?: Record<number, NodeState>;
  /** Estados de aristas (clave `ek`); mandan sobre los de la pila. */
  edges?: Record<string, EdgeState>;
  /** Texto sobre cada nodo (altura, prioridad...). */
  labels?: Record<number, string>;
  /** Nodos con anillo. */
  focus?: number[];
  /** Estructuras adicionales que se muestran entre la operación y el recorrido inorden. */
  extra?: StructureSnapshot[];
  /** Nodo NIL dibujado en un hueco. */
  ghost?: Ghost;
  /** Otros árboles que se dibujan a la derecha del principal (un bosque). */
  more?: BNode[];
}

/**
 * Construye un paso: dibuja el árbol actual, mezcla los estados de la pila con los del paso y
 * añade siempre la operación en curso y el recorrido inorden (que, en un árbol de búsqueda, sale ordenado).
 */
export function buildStep(args: {
  root: BNode | null;
  nil?: BNode;
  line: number;
  note: string;
  op: string;
  stack?: BNode[];
  ex?: SnapEx;
}): Step {
  const { root, nil, line, note, op, stack = [], ex = {} } = args;
  const graph = treeGraph(root, { nil, ghost: ex.ghost, more: ex.more });
  // Tras una rotación dos nodos consecutivos de la pila pueden dejar de ser padre e hijo: se descartan esas aristas.
  const present = new Set(graph.edges.map((e) => ek(e.from, e.to)));
  const edgeStates: Record<string, EdgeState> = {};
  for (const [key, state] of Object.entries({ ...stackEdges(stack), ...ex.edges })) {
    if (present.has(key)) edgeStates[key] = state;
  }
  // Estados, etiquetas y anillos solo de nodos que de verdad se dibujan.
  const ids = new Set(graph.nodes.map((n) => n.id));
  const only = <T,>(rec: Record<number, T> | undefined): Record<number, T> | undefined => {
    if (!rec) return undefined;
    const out: Record<number, T> = {};
    for (const [id, v] of Object.entries(rec)) if (ids.has(Number(id))) out[Number(id)] = v;
    return out;
  };
  return {
    line,
    note,
    graph,
    nodeStates: only({ ...stackStates(stack), ...ex.states }) ?? {},
    edgeStates,
    nodeLabels: only(ex.labels),
    focus: ex.focus?.filter((id) => ids.has(id)),
    structures: [
      { name: 'Operación', items: [op] },
      ...(ex.extra ?? []),
      { name: 'Recorrido inorden', items: [root, ...(ex.more ?? [])].flatMap((r) => inorderKeys(r, nil)) },
    ],
  };
}

/** Líneas del código a las que se enlaza la animación de una búsqueda iterativa. */
export interface SearchLines {
  sig: number;
  loop: number;
  step: number;
  ret: number;
}

/**
 * Animación de la búsqueda iterativa de la clave k (bucle `while (t && t->key != k) t = ...`).
 * Deja en `stack` el camino recorrido y, al terminar, devuelve el nodo hallado (o null).
 * `nil` es el centinela de los rojinegros, si lo hay.
 */
export function* searchSteps(args: {
  root: BNode | null;
  nil?: BNode;
  k: number;
  stack: BNode[];
  snap: (line: number, note: string, ex?: SnapEx) => Step;
  lines: SearchLines;
  opName: string;
  /** Cómo se llama el puntero vacío en el código mostrado (nullptr, o NIL en los rojinegros). */
  nullName?: string;
}): Generator<Step, BNode | null, undefined> {
  const { nil, k, stack, snap, lines, opName, nullName = 'nullptr' } = args;
  const none = (n: BNode | null): BNode | null => (n === nil ? null : n);
  let t = none(args.root);
  stack.length = 0;
  if (t) stack.push(t);
  yield snap(lines.sig, `${opName}: empezamos con t = root${t ? ` = ${t.key}` : ', pero el árbol está vacío'}.`);
  while (t && t.key !== k) {
    yield snap(lines.loop, `t = ${t.key} ≠ ${k}: seguimos buscando.`);
    const goLeft = k < t.key;
    const from: BNode = t;
    t = none(goLeft ? from.left : from.right);
    if (t) stack.push(t);
    yield snap(
      lines.step,
      `${k} ${goLeft ? '<' : '>'} ${from.key}: t pasa al hijo ${goLeft ? 'izquierdo' : 'derecho'} de ${from.key}${t ? `, que es ${t.key}` : ', que es nulo'}.`,
    );
  }
  if (t) {
    yield snap(lines.ret, `t = ${t.key} = ${k}: return t. ${k} está en el árbol.`, { states: { [t.uid]: 'visited' } });
  } else {
    yield snap(lines.ret, `t es nulo: return ${nullName}. ${k} no está en el árbol.`);
  }
  return t;
}
