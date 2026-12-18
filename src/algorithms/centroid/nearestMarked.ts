import { edgeKey } from '../../engine/graphUtils';
import type { CellRole, EdgeState, Graph, NodeState, Step } from '../../engine/types';
import { parseCode } from '../bst/treeCommon';
import { adjOf, decompose } from './centroidCommon';

const parsed = parseCode(String.raw`const int INF = 1e9;
vector<int> adj[N];
bool removed[N];
int sz[N], cpar[N], level[N];
int dist[LOG][N];            // dist[l][v]: distancia de v a su antecesor centroide de nivel l
int best[N];                 // best[a]: distancia de a al marcado más cercano de su componente (INF al inicio)

int calcSize(int v, int p) {
  sz[v] = 1;
  for (int u : adj[v]) if (u != p && !removed[u])
    sz[v] += calcSize(u, v);
  return sz[v];
}

int findCentroid(int v, int p, int total) {
  for (int u : adj[v]) if (u != p && !removed[u] && sz[u] > total / 2)
    return findCentroid(u, v, total);
  return v;
}

void collect(int v, int p, int l, int d) {
  dist[l][v] = d;
  for (int u : adj[v]) if (u != p && !removed[u])
    collect(u, v, l, d + 1);
}

void decompose(int v, int parent, int lvl) {
  int c = findCentroid(v, -1, calcSize(v, -1));
  collect(c, -1, lvl, 0);§deColl
  removed[c] = true;
  cpar[c] = parent; level[c] = lvl;§deLink
  for (int u : adj[c]) if (!removed[u])
    decompose(u, c, lvl + 1);
}

void mark(int v) {
  for (int a = v; a != -1; a = cpar[a])
    best[a] = min(best[a], dist[level[a]][v]);§mkUpd
}

int query(int v) {
  int ans = INF;
  for (int a = v; a != -1; a = cpar[a])
    ans = min(ans, best[a] + dist[level[a]][v]);§qUpd
  return ans;§qRet
}`);

/** Código mostrado; los pasos de la animación se enlazan a él por etiqueta (ver parseCode). */
export const nearestMarkedCode = parsed.code;
const L = parsed.L;

const INF = 1e9;
const show = (x: number) => (x >= INF ? '∞' : String(x));

export function* nearestMarked(graph: Graph, start: number): Generator<Step, void, undefined> {
  const n = graph.nodes.length;
  const adj = adjOf(graph);
  const dec = decompose(graph, start);
  const ops = graph.nearOps ?? [];

  const best = new Array<number>(n).fill(INF);
  const marked = new Set<number>();
  const built = new Set<number>(); // centroides ya elegidos (descomposición hecha)
  const levelShown: (number | null)[] = new Array(n).fill(null);
  const cparShown: (number | null)[] = new Array(n).fill(null);
  const distShown: (number | null)[] = new Array(n).fill(null);
  let phase: 'build' | 'ops' = 'build';
  let curV = -1;
  let ancestors: number[] = [];
  let ringed = -1;
  let walk: number[] = [];
  let hl: Record<string, CellRole> = {};
  let compNow = new Set<number>();
  let opName = '';
  let extra: { name: string; items: (number | string)[] }[] = [];

  /** Camino de a a b en el árbol (lista de vértices). */
  const pathBetween = (a: number, b: number): number[] => {
    const par = new Array<number>(n).fill(-2);
    par[a] = -1;
    const q = [a];
    for (let i = 0; i < q.length; i++) for (const u of adj[q[i]]) if (par[u] === -2) {
      par[u] = q[i];
      q.push(u);
    }
    const p: number[] = [];
    for (let x = b; x !== -1; x = par[x]) p.push(x);
    return p.reverse();
  };

  const snap = (line: number, note: string): Step => {
    const nodeStates: Record<number, NodeState> = {};
    const edgeStates: Record<string, EdgeState> = {};
    if (phase === 'build') {
      for (const x of built) nodeStates[x] = 'visited';
      for (const x of compNow) nodeStates[x] = 'frontier';
      for (const e of graph.edges) if (built.has(e.from) || built.has(e.to)) edgeStates[edgeKey(e.from, e.to, false)] = 'discarded';
    } else {
      for (const x of ancestors) nodeStates[x] = 'frontier';
      for (const x of marked) nodeStates[x] = 'alt';
      if (curV >= 0) nodeStates[curV] = 'current';
      for (let i = 0; i + 1 < walk.length; i++) edgeStates[edgeKey(walk[i], walk[i + 1], false)] = 'active';
    }
    const labels: Record<number, string> = {};
    for (let x = 0; x < n; x++) {
      if (phase === 'build') {
        if (levelShown[x] !== null) labels[x] = `L${levelShown[x]}`;
      } else labels[x] = `b=${show(best[x])}`;
    }
    const s = (a: (number | null)[]) => a.map((x) => (x === null ? '' : String(x)));
    return {
      line,
      note,
      nodeStates,
      edgeStates,
      nodeLabels: labels,
      focus: ringed >= 0 ? [ringed] : [],
      structures: [
        ...(opName ? [{ name: 'Operación', items: [opName] }] : []),
        ...extra,
        { name: 'Marcados', items: marked.size === 0 ? ['(ninguno)'] : [...marked].sort((a, b) => a - b) },
      ],
      table: {
        title: 'Árbol de centroides, best y distancias',
        rowLabels: ['level', 'cpar', 'best', 'dist'],
        colLabels: Array.from({ length: n }, (_, i) => String(i)),
        cells: [s(levelShown), cparShown.map((x) => (x === null ? '' : x < 0 ? '–' : String(x))), best.map((b) => (b >= INF && phase === 'build' ? '' : show(b))), s(distShown)],
        highlights: { ...hl },
      },
    };
  };

  // ---- Construcción: un paso por centroide para colocar las distancias y otro para enlazarlo ----
  const inSubtree = (c: number): Set<number> => {
    const kids: number[][] = Array.from({ length: n }, () => []);
    dec.cpar.forEach((p, v) => {
      if (p >= 0) kids[p].push(v);
    });
    const out = new Set<number>();
    const stack = [c];
    while (stack.length > 0) {
      const x = stack.pop()!;
      out.add(x);
      for (const k of kids[x]) stack.push(k);
    }
    return out;
  };
  for (const c of dec.order) {
    const l = dec.level[c];
    compNow = inSubtree(c);
    for (const x of compNow) distShown[x] = dec.dist[l][x];
    ringed = c;
    hl = Object.fromEntries([...compNow].map((x) => [`3,${x}`, 'updated' as CellRole]));
    yield snap(L.deColl, `El centroide de esta componente (${compNow.size} vértices) es ${c}, de nivel ${l}. collect(${c}, -1, ${l}, 0) guarda en dist[${l}][x] la distancia de cada x de la componente a ${c}.`);
    built.add(c);
    levelShown[c] = l;
    cparShown[c] = dec.cpar[c];
    hl = { [`0,${c}`]: 'updated', [`1,${c}`]: 'updated' };
    yield snap(L.deLink, dec.cpar[c] < 0 ? `removed[${c}] = true, cpar[${c}] = -1 y level[${c}] = 0: ${c} es la raíz del árbol de centroides.` : `removed[${c}] = true, cpar[${c}] = ${dec.cpar[c]} y level[${c}] = ${l}.`);
    distShown.fill(null);
  }
  phase = 'ops';
  compNow = new Set();
  ringed = -1;
  hl = {};
  yield snap(L.deLink, `Descomposición terminada: cada vértice conoce a sus antecesores centroides y la distancia a cada uno. best[a] = ∞ en todos (no hay marcados). Cada etiqueta b=… es best.`);

  const answers: number[] = [];
  for (const op of ops) {
    curV = op.v;
    ancestors = [];
    for (let a = op.v; a !== -1; a = dec.cpar[a]) ancestors.push(a);
    ringed = -1;
    walk = [];
    distShown.fill(null);
    hl = {};
    if (op.kind === 'mark') {
      opName = `mark(${op.v})`;
      marked.add(op.v);
      for (const a of ancestors) {
        const d = dec.dist[dec.level[a]][op.v];
        const old = best[a];
        best[a] = Math.min(old, d);
        distShown[a] = d;
        ringed = a;
        walk = pathBetween(op.v, a);
        hl = { [`2,${a}`]: 'updated', [`3,${a}`]: 'source' };
        extra = [{ name: 'Antecesores centroides de ' + op.v, items: ancestors.map((x) => `c${x}`) }];
        yield snap(
          L.mkUpd,
          a === op.v
            ? `a = ${a} (el propio vértice): dist[${dec.level[a]}][${op.v}] = 0, así que best[${a}] = min(${show(old)}, 0) = ${best[a]}.`
            : `a = ${a}: la distancia de ${op.v} a ${a} es dist[${dec.level[a]}][${op.v}] = ${d}; best[${a}] = min(${show(old)}, ${d}) = ${best[a]}${best[a] === old ? ' (no mejora)' : ''}.`,
        );
      }
    } else {
      opName = `query(${op.v})`;
      let ans = INF;
      for (const a of ancestors) {
        const d = dec.dist[dec.level[a]][op.v];
        const cand = best[a] >= INF ? INF : best[a] + d;
        const old = ans;
        ans = Math.min(ans, cand);
        distShown[a] = d;
        ringed = a;
        walk = pathBetween(op.v, a);
        hl = { [`2,${a}`]: 'source', [`3,${a}`]: 'source' };
        extra = [
          { name: 'Antecesores centroides de ' + op.v, items: ancestors.map((x) => `c${x}`) },
          { name: 'ans', items: [show(ans)] },
        ];
        yield snap(
          L.qUpd,
          best[a] >= INF
            ? `a = ${a}: best[${a}] = ∞ (no hay marcados en su componente), así que no aporta nada. ans = ${show(ans)}.`
            : `a = ${a}: best[${a}] + dist = ${best[a]} + ${d} = ${cand}; ans = min(${show(old)}, ${cand}) = ${show(ans)}.`,
        );
      }
      answers.push(ans);
      ringed = -1;
      walk = [];
      hl = {};
      extra = [{ name: 'Respuesta de la consulta', items: [show(ans)] }];
      yield snap(L.qRet, ans >= INF ? `return ∞: todavía no hay ningún vértice marcado.` : `return ${ans}: el marcado más cercano a ${op.v} está a distancia ${ans}.`);
    }
  }
  curV = -1;
  ancestors = [];
  ringed = -1;
  walk = [];
  hl = {};
  opName = '';
  extra = [];
  const last = snap(L.qRet, `Fin de las operaciones. Respuestas a las consultas, en orden: ${answers.map(show).join(', ') || '(ninguna)'}.`);
  last.structures = [{ name: 'Respuesta', items: answers }, ...last.structures];
  yield last;
}
