import type {
  CellRole,
  EdgeState,
  Graph,
  NodeState,
  Step,
  StructureSnapshot,
  TableSnapshot,
} from '../../engine/types';
import { edgeKey } from '../../engine/graphUtils';

/** Estructura y construcción de la red que muestran los tres algoritmos de flujo. */
export const flowPrefix = `struct Edge { int to, cap, flow, rev; };
vector<vector<Edge>> adj;

void addEdge(int u, int v, int c) {
  adj[u].push_back({v, c, 0, (int)adj[v].size()});
  adj[v].push_back({u, 0, 0, (int)adj[u].size() - 1});
}

`;

/** Líneas que ocupa flowPrefix: el algoritmo propiamente dicho empieza en la siguiente. */
export const FLOW_OFFSET = flowPrefix.split('\n').length - 1;

/**
 * Arista del grafo residual. Cada arista de la red genera dos: la directa
 * (cap = capacidad) y la inversa (cap = 0), enlazadas por `rev`. Siempre se
 * cumple flow(inversa) = −flow(directa) y la capacidad residual es cap − flow.
 */
export interface FlowEdge {
  from: number;
  to: number;
  cap: number;
  flow: number;
  rev: number;
  /** Clave de la arista dibujada (la misma para la directa y su inversa). */
  key: string;
  fwd: boolean;
}

export interface Flow {
  adj: Map<number, FlowEdge[]>;
  /** Las aristas directas, en el orden del grafo. */
  fwd: FlowEdge[];
}

export function buildNetwork(graph: Graph): Flow {
  const adj = new Map<number, FlowEdge[]>(graph.nodes.map((n) => [n.id, []]));
  const fwd: FlowEdge[] = [];
  for (const e of graph.edges) {
    const key = edgeKey(e.from, e.to, true);
    const a = adj.get(e.from)!;
    const b = adj.get(e.to)!;
    const f: FlowEdge = { from: e.from, to: e.to, cap: e.weight ?? 0, flow: 0, rev: b.length, key, fwd: true };
    a.push(f);
    b.push({ from: e.to, to: e.from, cap: 0, flow: 0, rev: a.length - 1, key, fwd: false });
    fwd.push(f);
  }
  return { adj, fwd };
}

export const residual = (e: FlowEdge) => e.cap - e.flow;

/** Arista directa asociada a e (e misma si es directa). */
export function forwardOf(net: Flow, e: FlowEdge): FlowEdge {
  return e.fwd ? e : net.adj.get(e.to)![e.rev];
}

export function nameOf(graph: Graph): (id: number) => string {
  const names = new Map(graph.nodes.map((n) => [n.id, n.label ?? String(n.id)] as const));
  return (id) => names.get(id) ?? String(id);
}

export function sinkOf(graph: Graph): number {
  return graph.sink ?? graph.nodes[graph.nodes.length - 1].id;
}

/** Descripción de una arista residual para las notas. */
export function edgeNote(e: FlowEdge, nm: (id: number) => string): string {
  const name = `${nm(e.from)}→${nm(e.to)}`;
  return e.fwd
    ? `la arista ${name} (flujo ${e.flow}, capacidad ${e.cap}, residual ${residual(e)})`
    : `la arista inversa ${name} (deshace ${nm(e.to)}→${nm(e.from)}, que lleva ${residual(e)})`;
}

/**
 * Textos de las dos líneas que actualizan el flujo (e.flow += d y la de su
 * arista opuesta), calculados antes de modificar nada.
 */
export function updateNotes(net: Flow, e: FlowEdge, d: number, nm: (id: number) => string): [string, string] {
  const real = forwardOf(net, e);
  const name = `${nm(real.from)}→${nm(real.to)}`;
  if (e.fwd) {
    return [
      `e.flow += ${d}: el flujo de ${name} pasa de ${e.flow} a ${e.flow + d} (capacidad ${e.cap}).`,
      `adj[${nm(e.to)}][e.rev].flow −= ${d}: la arista inversa ${nm(e.to)}→${nm(e.from)} (que no se dibuja) anota lo contrario, y su residual pasa a ser ${e.flow + d}.`,
    ];
  }
  return [
    `e.flow += ${d}: en la arista inversa ${nm(e.from)}→${nm(e.to)} solo se anota el cambio; el flujo real de ${name} se actualiza en la línea siguiente.`,
    `adj[${nm(e.to)}][e.rev].flow −= ${d}: el flujo de ${name} baja de ${real.flow} a ${real.flow - d}. Cancelamos ${d} unidades que se habían enviado antes por ${name}.`,
  ];
}

/** e.flow += d y su par opuesto, en dos mutaciones separadas como en el código. */
export const applyForward = (e: FlowEdge, d: number) => {
  e.flow += d;
};
export const applyReverse = (net: Flow, e: FlowEdge, d: number) => {
  net.adj.get(e.to)![e.rev].flow -= d;
};

export function flowTable(net: Flow, nm: (id: number) => string, hl: Record<string, CellRole> = {}): TableSnapshot {
  const highlights: Record<string, CellRole> = {};
  net.fwd.forEach((e, j) => {
    const role = hl[e.key];
    if (role) {
      highlights[`0,${j}`] = role;
      highlights[`2,${j}`] = role;
    }
  });
  return {
    title: 'Flujo f, capacidad c y residual c − f de cada arista',
    rowLabels: ['f', 'c', 'c − f'],
    colLabels: net.fwd.map((e) => `${nm(e.from)}→${nm(e.to)}`),
    cells: [
      net.fwd.map((e) => String(e.flow)),
      net.fwd.map((e) => String(e.cap)),
      net.fwd.map((e) => String(residual(e))),
    ],
    highlights,
  };
}

interface StepOptions {
  line: number;
  note: string;
  nodeStates: Record<number, NodeState>;
  /** Aristas (claves) que se dibujan como "tree": el camino o el árbol de búsqueda. */
  tree: Iterable<string>;
  active?: string;
  hl?: Record<string, CellRole>;
  nodeLabels?: Record<number, string>;
  structures: StructureSnapshot[];
}

/** Paso con las etiquetas f/c, los estados de arista y la tabla derivados de la red. */
export function flowStep(net: Flow, nm: (id: number) => string, o: StepOptions): Step {
  const tree = new Set(o.tree);
  const edgeStates: Record<string, EdgeState> = {};
  const edgeLabels: Record<string, string> = {};
  for (const e of net.fwd) {
    edgeStates[e.key] =
      o.active === e.key ? 'active' : tree.has(e.key) ? 'tree' : e.flow === e.cap ? 'discarded' : 'default';
    edgeLabels[e.key] = `${e.flow}/${e.cap}`;
  }
  return {
    line: o.line,
    note: o.note,
    nodeStates: o.nodeStates,
    edgeStates,
    edgeLabels,
    nodeLabels: o.nodeLabels,
    structures: o.structures,
    table: flowTable(net, nm, o.hl),
  };
}

/** Corte (S, T): aristas de S a T y su capacidad total. */
export function cutOf(net: Flow, S: Set<number>) {
  const edges = net.fwd.filter((e) => S.has(e.from) && !S.has(e.to));
  return { edges, capacity: edges.reduce((sum, e) => sum + e.cap, 0) };
}

/** Último paso: el corte mínimo que sale de los vértices alcanzables en el grafo residual. */
export function cutStep(
  net: Flow,
  graph: Graph,
  nm: (id: number) => string,
  S: Set<number>,
  line: number,
  flow: number,
  structures: StructureSnapshot[],
): Step {
  const { edges, capacity } = cutOf(net, S);
  const keys = new Set(edges.map((e) => e.key));
  const nodeStates: Record<number, NodeState> = {};
  for (const n of graph.nodes) nodeStates[n.id] = S.has(n.id) ? 'visited' : 'default';
  const side = (inside: boolean) =>
    graph.nodes
      .filter((n) => S.has(n.id) === inside)
      .map((n) => nm(n.id))
      .join(', ');
  const list = edges.map((e) => `${nm(e.from)}→${nm(e.to)} (${e.cap})`).join(' + ');
  return flowStep(net, nm, {
    line,
    note: `Fin: flujo máximo = ${flow}. Los vértices alcanzables desde el origen en el grafo residual son S = {${side(true)}}; el resto forman T = {${side(false)}}. Las aristas de S a T son ${list || 'ninguna'}: todas están saturadas, y su capacidad total ${list ? `${list} = ` : ''}${capacity}${capacity === flow ? ' coincide con el valor del flujo, así que es un corte mínimo' : ''}.`,
    nodeStates,
    tree: keys,
    hl: Object.fromEntries(edges.map((e) => [e.key, 'active' as CellRole])),
    structures,
  });
}