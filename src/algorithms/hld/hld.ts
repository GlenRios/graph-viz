import { edgeKey } from '../../engine/graphUtils';
import type { CellRole, EdgeState, Graph, NodeState, Step } from '../../engine/types';
import { parseCode } from '../bst/treeCommon';
import { rootTree } from '../lca/lcaCommon';

const parsed = parseCode(String.raw`const int INF = 1e9;
vector<int> adj[N];
int par[N], dep[N], sz[N], heavy[N], head[N], pos[N], timer;
// seg: árbol de segmentos de máximo sobre las posiciones 0..n-1 (update y query en O(log n))

void dfs1(int v, int p) {
  par[v] = p; sz[v] = 1; heavy[v] = -1;§d1Init
  for (int u : adj[v]) if (u != p) {
    dep[u] = dep[v] + 1;
    dfs1(u, v);
    sz[v] += sz[u];§d1Sz
    if (heavy[v] == -1 || sz[u] > sz[heavy[v]]) heavy[v] = u;§d1Heavy
  }
}

void dfs2(int v, int h) {
  head[v] = h; pos[v] = timer++;§d2Set
  if (heavy[v] != -1) dfs2(heavy[v], h);
  for (int u : adj[v]) if (u != par[v] && u != heavy[v])
    dfs2(u, u);
}

void update(int v, int x) {
  seg.update(pos[v], x);§upd
}

int query(int u, int v) {
  int res = -INF;
  while (head[u] != head[v]) {§qLoop
    if (dep[head[u]] < dep[head[v]]) swap(u, v);§qSwap
    res = max(res, seg.query(pos[head[u]], pos[u]));§qSeg
    u = par[head[u]];§qJump
  }
  if (dep[u] > dep[v]) swap(u, v);
  res = max(res, seg.query(pos[u], pos[v]));§qLast
  return res;§qRet
}`);

/** Código mostrado; los pasos de la animación se enlazan a él por etiqueta (ver parseCode). */
export const hldCode = parsed.code;
const L = parsed.L;

const NEG = -1e9;

export function* hld(graph: Graph, start: number): Generator<Step, void, undefined> {
  const t = rootTree(graph, start);
  const n = t.n;
  const val = graph.nodes.map((_, i) => graph.values?.[i] ?? 0);
  const ops = graph.pathOps ?? [];

  const sz: (number | null)[] = new Array(n).fill(null);
  const heavy: (number | null)[] = new Array(n).fill(null);
  const head: (number | null)[] = new Array(n).fill(null);
  const pos: (number | null)[] = new Array(n).fill(null);
  const ver: (number | null)[] = new Array(n).fill(null);
  const calls: string[] = [];
  let heavyEdges: Record<string, EdgeState> = {};
  let cur = -1;
  let cur2 = -1;
  let ring: number[] = [];
  let seen = new Set<number>(); // vértices del camino ya contados
  let walk: [number, number][] = []; // aristas ligeras usadas
  let hl: Record<string, CellRole> = {};
  let opName = '';
  let extra: { name: string; items: (number | string)[] }[] = [];
  let showVal = false;

  const snap = (line: number, note: string): Step => {
    const nodeStates: Record<number, NodeState> = {};
    for (const x of seen) nodeStates[x] = 'alt';
    if (cur >= 0) nodeStates[cur] = 'current';
    if (cur2 >= 0) nodeStates[cur2] = 'current';
    const edgeStates: Record<string, EdgeState> = { ...heavyEdges };
    for (const [a, b] of walk) edgeStates[edgeKey(a, b, false)] = 'active';
    for (const c of calls) void c;
    const labels: Record<number, string> = {};
    for (let x = 0; x < n; x++) {
      if (showVal) labels[x] = `v=${val[x]}`;
      else if (head[x] !== null) labels[x] = `h=${head[x]}`;
    }
    const s = (a: (number | null)[]) => a.map((x) => (x === null ? '' : String(x)));
    return {
      line,
      note,
      nodeStates,
      edgeStates,
      nodeLabels: labels,
      focus: [...ring],
      structures: [
        ...(opName ? [{ name: 'Operación', items: [opName] }] : []),
        ...(calls.length > 0 ? [{ name: 'Pila de llamadas', items: [...calls] }] : []),
        ...extra,
      ],
      table: {
        title: 'Por vértice: sz, hijo pesado, cadena y posición',
        rowLabels: ['sz', 'heavy', 'head', 'pos', 'val'],
        colLabels: Array.from({ length: n }, (_, i) => String(i)),
        cells: [s(sz), heavy.map((h) => (h === null ? '' : h < 0 ? '–' : String(h))), s(head), s(pos), val.map(String)],
        highlights: { ...hl },
      },
    };
  };

  // ---- dfs1: tamaños, profundidad e hijo pesado ----
  function* dfs1(v: number): Generator<Step, void, undefined> {
    calls.push(`dfs1(${v})`);
    sz[v] = 1;
    heavy[v] = -1;
    cur = v;
    hl = { [`0,${v}`]: 'updated', [`1,${v}`]: 'updated' };
    yield snap(L.d1Init, `Entramos en ${v} (profundidad ${t.depth[v]}): sz[${v}] = 1 y todavía no tiene hijo pesado.`);
    for (const u of t.kids[v]) {
      yield* dfs1(u);
      cur = v;
      sz[v]! += sz[u]!;
      hl = { [`0,${v}`]: 'updated', [`0,${u}`]: 'source' };
      yield snap(L.d1Sz, `sz[${v}] += sz[${u}] = ${sz[u]}: ahora sz[${v}] = ${sz[v]}.`);
      const h = heavy[v]!;
      if (h === -1 || sz[u]! > sz[h]!) {
        if (h !== -1) delete heavyEdges[edgeKey(v, h, false)];
        heavy[v] = u;
        heavyEdges[edgeKey(v, u, false)] = 'tree';
        hl = { [`1,${v}`]: 'updated', [`0,${u}`]: 'source' };
        yield snap(L.d1Heavy, h === -1 ? `${v} aún no tenía hijo pesado: heavy[${v}] = ${u}.` : `sz[${u}] = ${sz[u]} > sz[${h}] = ${sz[h]}: ${u} pasa a ser el hijo pesado de ${v}.`);
      } else {
        hl = { [`1,${v}`]: 'source', [`0,${u}`]: 'source' };
        yield snap(L.d1Heavy, `sz[${u}] = ${sz[u]} no supera a sz[${h}] = ${sz[h]}: ${u} queda como hijo ligero.`);
      }
    }
    calls.pop();
  }
  yield* dfs1(t.root);

  // ---- dfs2: cadenas y posiciones ----
  let timer = 0;
  function* dfs2(v: number, h: number): Generator<Step, void, undefined> {
    calls.push(`dfs2(${v}, ${h})`);
    head[v] = h;
    pos[v] = timer;
    ver[timer] = v;
    timer++;
    cur = v;
    hl = { [`2,${v}`]: 'updated', [`3,${v}`]: 'updated' };
    yield snap(L.d2Set, v === h ? `${v} es la cabeza de una cadena nueva: head[${v}] = ${v} y pos[${v}] = ${pos[v]}.` : `${v} sigue la cadena de ${h}: head[${v}] = ${h} y pos[${v}] = ${pos[v]}, justo después de su padre.`);
    if (heavy[v]! !== -1) yield* dfs2(heavy[v]!, h);
    for (const u of t.kids[v]) if (u !== heavy[v]) yield* dfs2(u, u);
    calls.pop();
  }
  yield* dfs2(t.root, t.root);
  cur = -1;
  showVal = true;
  hl = {};
  yield snap(L.d2Set, `Preprocesamiento terminado: ${new Set(head).size} cadenas. Se construye el árbol de segmentos sobre los valores en el orden de pos. Cada etiqueta v=… es el valor del vértice.`);

  // ---- operaciones ----
  const nodeAtPos = (p: number) => ver[p]!;
  const pathMax = (a: number, b: number): number[] => {
    const up: number[] = [];
    let x = a;
    let y = b;
    const right: number[] = [];
    while (x !== y) {
      if (t.depth[x] >= t.depth[y]) {
        up.push(x);
        x = t.parent[x];
      } else {
        right.push(y);
        y = t.parent[y];
      }
    }
    return [...up, x, ...right.reverse()];
  };
  void pathMax;
  const results: number[] = [];
  const segMax = (l: number, r: number): number => {
    let m = NEG;
    for (let p = l; p <= r; p++) m = Math.max(m, val[nodeAtPos(p)]);
    return m;
  };
  const rangeHl = (l: number, r: number): Record<string, CellRole> => {
    const o: Record<string, CellRole> = {};
    for (let p = l; p <= r; p++) o[`4,${nodeAtPos(p)}`] = 'source';
    return o;
  };
  const chainVertices = (from: number, to: number): number[] => {
    // vértices de la cadena desde `from` (profundo) hasta `to` (alto), ambos incluidos
    const out: number[] = [];
    for (let p = pos[from]!; p >= pos[to]!; p--) out.push(nodeAtPos(p));
    return out;
  };

  for (const op of ops) {
    seen = new Set();
    walk = [];
    ring = [];
    extra = [];
    hl = {};
    cur = -1;
    cur2 = -1;
    if (op.kind === 'update') {
      opName = `update(${op.a}, ${op.b})`;
      const old = val[op.a];
      val[op.a] = op.b;
      cur = op.a;
      ring = [op.a];
      hl = { [`4,${op.a}`]: 'updated' };
      yield snap(L.upd, `seg.update(pos[${op.a}] = ${pos[op.a]}, ${op.b}): el valor de ${op.a} pasa de ${old} a ${op.b}. Una sola actualización de punto en el árbol de segmentos.`);
      continue;
    }
    opName = `query(${op.a}, ${op.b})`;
    let u = op.a;
    let v = op.b;
    let res = NEG;
    const shown = (x: number) => (x <= NEG ? '−∞' : String(x));
    cur = u;
    cur2 = v;
    extra = [{ name: 'u, v, res', items: [`u=${u}`, `v=${v}`, `res=${shown(res)}`] }];
    yield snap(L.qLoop, `Se empieza con u = ${u}, v = ${v} y res = −∞. head[${u}] = ${head[u]} y head[${v}] = ${head[v]}: ${head[u] === head[v] ? 'son la misma cadena' : 'cadenas distintas'}.`);
    while (head[u] !== head[v]) {
      const swapNeeded = t.depth[head[u]!] < t.depth[head[v]!];
      if (swapNeeded) [u, v] = [v, u];
      cur = u;
      cur2 = v;
      extra = [{ name: 'u, v, res', items: [`u=${u}`, `v=${v}`, `res=${shown(res)}`] }];
      yield snap(
        L.qSwap,
        swapNeeded
          ? `dep[head[u]] < dep[head[v]]: se intercambian u y v, ahora u = ${u} es el de la cabeza más profunda (head = ${head[u]}).`
          : `dep[head[${u}]] = ${t.depth[head[u]!]} ≥ dep[head[${v}]] = ${t.depth[head[v]!]}: u = ${u} ya es el de la cabeza más profunda.`,
      );
      const hu = head[u]!;
      const l = pos[hu]!;
      const r = pos[u]!;
      const m = segMax(l, r);
      res = Math.max(res, m);
      for (const x of chainVertices(u, hu)) seen.add(x);
      hl = rangeHl(l, r);
      extra = [{ name: 'u, v, res', items: [`u=${u}`, `v=${v}`, `res=${shown(res)}`] }, { name: 'Tramo de la cadena', items: [`pos ${l}..${r}`, `máx ${m}`] }];
      yield snap(L.qSeg, `seg.query(pos[${hu}] = ${l}, pos[${u}] = ${r}) = ${m}: el tramo de ${u} hasta la cabeza ${hu} de su cadena ocupa posiciones consecutivas. res = ${shown(res)}.`);
      hl = {};
      const next = t.parent[hu];
      walk.push([hu, next]);
      u = next;
      cur = u;
      extra = [{ name: 'u, v, res', items: [`u=${u}`, `v=${v}`, `res=${shown(res)}`] }];
      yield snap(L.qJump, `u = par[${hu}] = ${u}: se cruza la arista ligera (${hu}, ${u}) y se sigue desde la cadena de arriba.`);
      yield snap(L.qLoop, `head[${u}] = ${head[u]} y head[${v}] = ${head[v]}: ${head[u] === head[v] ? 'misma cadena, se sale del bucle' : 'cadenas distintas, otra vuelta'}.`);
    }
    if (t.depth[u] > t.depth[v]) [u, v] = [v, u];
    const l = pos[u]!;
    const r = pos[v]!;
    const m = segMax(l, r);
    res = Math.max(res, m);
    for (let p = l; p <= r; p++) seen.add(nodeAtPos(p));
    cur = u;
    cur2 = v;
    hl = rangeHl(l, r);
    extra = [{ name: 'u, v, res', items: [`u=${u}`, `v=${v}`, `res=${shown(res)}`] }, { name: 'Tramo de la cadena', items: [`pos ${l}..${r}`, `máx ${m}`] }];
    yield snap(L.qLast, `Los dos están en la cadena de cabeza ${head[u]}: seg.query(pos[${u}] = ${l}, pos[${v}] = ${r}) = ${m}. res = ${shown(res)}.`);
    results.push(res);
    hl = {};
    extra = [{ name: 'Respuesta de la consulta', items: [res] }];
    yield snap(L.qRet, `return ${res}: el máximo de los valores del camino entre ${op.a} y ${op.b}.`);
  }
  seen = new Set();
  walk = [];
  ring = [];
  cur = -1;
  cur2 = -1;
  hl = {};
  opName = '';
  extra = [];
  const last = snap(L.qRet, `Fin de las operaciones. Respuestas a las consultas, en orden: ${results.join(', ') || '(ninguna)'}.`);
  last.structures = [{ name: 'Respuesta', items: results }, ...last.structures];
  yield last;
}
