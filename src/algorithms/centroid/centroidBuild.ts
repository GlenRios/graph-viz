import { edgeKey } from '../../engine/graphUtils';
import type { CellRole, EdgeState, Graph, NodeState, Step } from '../../engine/types';
import { parseCode } from '../bst/treeCommon';
import { adjOf, centroidTreeGraph } from './centroidCommon';

const parsed = parseCode(String.raw`vector<int> adj[N];
bool removed[N];
int sz[N], cpar[N], level[N];

int calcSize(int v, int p) {
  sz[v] = 1;§szInit
  for (int u : adj[v]) if (u != p && !removed[u])
    sz[v] += calcSize(u, v);§szAdd
  return sz[v];
}

int findCentroid(int v, int p, int total) {
  for (int u : adj[v]) if (u != p && !removed[u] && sz[u] > total / 2)
    return findCentroid(u, v, total);§fcDown
  return v;§fcRet
}

void decompose(int v, int parent, int lvl) {
  int total = calcSize(v, -1);§dcSize
  int c = findCentroid(v, -1, total);§dcFind
  removed[c] = true;§dcRemove
  cpar[c] = parent; level[c] = lvl;§dcLink
  for (int u : adj[c]) if (!removed[u])
    decompose(u, c, lvl + 1);§dcRec
}`);

/** Código mostrado; los pasos de la animación se enlazan a él por etiqueta (ver parseCode). */
export const centroidBuildCode = parsed.code;
const L = parsed.L;

export function* centroidBuild(graph: Graph, start: number): Generator<Step, void, undefined> {
  const n = graph.nodes.length;
  const adj = adjOf(graph);
  const removed = new Array<boolean>(n).fill(false);
  const sz: (number | null)[] = new Array(n).fill(null);
  const cpar: (number | null)[] = new Array(n).fill(null);
  const level: (number | null)[] = new Array(n).fill(null);
  const calls: string[] = [];
  let comp = new Set<number>();
  let cur = -1;
  let walk: number[] = [];
  let hl: Record<string, CellRole> = {};
  const centroidsInOrder: number[] = [];

  const snap = (line: number, note: string): Step => {
    const nodeStates: Record<number, NodeState> = {};
    const edgeStates: Record<string, EdgeState> = {};
    for (const e of graph.edges) {
      const k = edgeKey(e.from, e.to, false);
      if (removed[e.from] || removed[e.to]) edgeStates[k] = 'discarded';
      else if (comp.has(e.from) && comp.has(e.to)) edgeStates[k] = 'tree';
    }
    for (let i = 0; i + 1 < walk.length; i++) edgeStates[edgeKey(walk[i], walk[i + 1], false)] = 'active';
    for (let x = 0; x < n; x++) {
      if (removed[x]) nodeStates[x] = 'visited';
      else if (comp.has(x)) nodeStates[x] = 'frontier';
    }
    if (cur >= 0) nodeStates[cur] = 'current';
    const labels: Record<number, string> = {};
    for (let x = 0; x < n; x++) {
      if (removed[x]) {
        if (level[x] !== null) labels[x] = `L${level[x]}`;
      } else if (sz[x] !== null && comp.has(x)) labels[x] = `s=${sz[x]}`;
    }
    const s = (a: (number | null)[]) => a.map((x) => (x === null ? '' : String(x)));
    return {
      line,
      note,
      nodeStates,
      edgeStates,
      nodeLabels: labels,
      focus: cur >= 0 ? [cur] : [],
      structures: [
        { name: 'Pila de llamadas', items: calls.length === 0 ? ['(vacía)'] : [...calls] },
        { name: 'Componente actual', items: comp.size === 0 ? ['(ninguna)'] : [...comp].sort((a, b) => a - b) },
        { name: 'Centroides elegidos (en orden)', items: centroidsInOrder.length === 0 ? ['(ninguno)'] : [...centroidsInOrder] },
      ],
      table: {
        title: 'Tamaños y árbol de centroides',
        rowLabels: ['sz', 'level', 'cpar'],
        colLabels: Array.from({ length: n }, (_, i) => String(i)),
        cells: [s(sz), s(level), cpar.map((x) => (x === null ? '' : x < 0 ? '–' : String(x)))],
        highlights: { ...hl },
      },
    };
  };

  /** Vértices de la componente de v (los que se alcanzan sin pasar por centroides ya elegidos). */
  const componentOf = (v: number): Set<number> => {
    const seen = new Set<number>([v]);
    const stack = [v];
    while (stack.length > 0) {
      const x = stack.pop()!;
      for (const u of adj[x]) if (!removed[u] && !seen.has(u)) {
        seen.add(u);
        stack.push(u);
      }
    }
    return seen;
  };

  function* calcSize(v: number, p: number): Generator<Step, number, undefined> {
    sz[v] = 1;
    hl = { [`0,${v}`]: 'updated' };
    yield snap(L.szInit, `Entramos en ${v}: sz[${v}] = 1 (de momento solo él mismo).`);
    for (const u of adj[v]) {
      if (u === p || removed[u]) continue;
      const r: number = yield* calcSize(u, v);
      sz[v]! += r;
      hl = { [`0,${v}`]: 'updated', [`0,${u}`]: 'source' };
      yield snap(L.szAdd, `sz[${v}] += sz[${u}] = ${r}: ahora sz[${v}] = ${sz[v]}.`);
    }
    return sz[v]!;
  }

  function* findCentroid(v: number, p: number, total: number): Generator<Step, number, undefined> {
    cur = v;
    walk = [...walk.filter((x) => x !== v), v];
    for (const u of adj[v]) {
      if (u === p || removed[u] || !(sz[u]! > Math.floor(total / 2))) continue;
      hl = { [`0,${u}`]: 'source' };
      yield snap(L.fcDown, `sz[${u}] = ${sz[u]} > total/2 = ${Math.floor(total / 2)}: la componente de ${u} es demasiado grande, así que ${v} no sirve y se baja a ${u}.`);
      return yield* findCentroid(u, v, total);
    }
    const parts = adj[v].filter((u) => !removed[u] && u !== p).map((u) => sz[u]!);
    const up = total - sz[v]!;
    hl = { [`0,${v}`]: 'updated' };
    yield snap(
      L.fcRet,
      `Ningún hijo tiene más de ${Math.floor(total / 2)} vértices${p >= 0 ? ` y la parte de arriba tiene ${up}` : ''}: ${v} es el centroide. Al quitarlo quedan componentes de tamaños ${[...parts, ...(up > 0 ? [up] : [])].sort((a, b) => b - a).join(', ') || '(ninguna)'}.`,
    );
    return v;
  }

  function* decomp(v: number, parent: number, lvl: number): Generator<Step, void, undefined> {
    calls.push(`decompose(${v}, ${parent}, ${lvl})`);
    comp = componentOf(v);
    sz.fill(null);
    cur = -1;
    walk = [];
    hl = {};
    const total: number = yield* calcSize(v, -1);
    hl = { [`0,${v}`]: 'source' };
    yield snap(L.dcSize, `calcSize terminó: la componente tiene total = ${total} vértices.`);
    walk = [];
    const c: number = yield* findCentroid(v, -1, total);
    hl = { [`0,${c}`]: 'updated' };
    yield snap(L.dcFind, `c = ${c}: es el centroide de esta componente (nivel ${lvl}).`);
    removed[c] = true;
    comp.delete(c);
    walk = [];
    yield snap(L.dcRemove, `removed[${c}] = true: ${c} sale del árbol y sus aristas se cortan; la componente se parte.`);
    cpar[c] = parent;
    level[c] = lvl;
    centroidsInOrder.push(c);
    hl = { [`1,${c}`]: 'updated', [`2,${c}`]: 'updated' };
    yield snap(L.dcLink, parent < 0 ? `cpar[${c}] = -1 (raíz del árbol de centroides) y level[${c}] = ${lvl}.` : `cpar[${c}] = ${parent} y level[${c}] = ${lvl}: ${c} cuelga de ${parent} en el árbol de centroides.`);
    cur = -1;
    for (const u of adj[c]) {
      if (removed[u]) continue;
      comp = componentOf(u);
      hl = {};
      yield snap(L.dcRec, `Siguiente componente: la que contiene a ${u} (${comp.size} vértices). Se llama a decompose(${u}, ${c}, ${lvl + 1}).`);
      yield* decomp(u, c, lvl + 1);
    }
    calls.pop();
  }

  yield* decomp(start, -1, 0);
  comp = new Set();
  cur = -1;
  walk = [];
  hl = {};
  const maxLevel = Math.max(...level.map((x) => x!));
  const last = snap(
    L.dcRec,
    `Listo: el árbol de centroides tiene altura ${maxLevel} (el límite es ⌊log2 ${n}⌋ = ${Math.floor(Math.log2(n))}). Se dibuja ahora ese árbol: cada vértice cuelga de su cpar y su nivel es su profundidad en el dibujo.`,
  );
  last.graph = centroidTreeGraph(cpar.map((x) => x!));
  const ns: Record<number, NodeState> = {};
  for (let x = 0; x < n; x++) {
    ns[x] = 'visited';
  }
  last.nodeLabels = {};
  last.nodeStates = ns;
  last.edgeStates = {};
  last.structures = [
    { name: 'Respuesta', items: cpar.map((x) => x!) },
    { name: 'Niveles', items: level.map((x) => x!) },
    ...last.structures.filter((x) => x.name.startsWith('Centroides')),
  ];
  yield last;
}
