import { edgeKey } from '../../engine/graphUtils';
import type { CellRole, EdgeState, Graph, NodeState, Step } from '../../engine/types';
import { parseCode } from '../bst/treeCommon';
import { rootTree, upPath, upVertices } from './lcaCommon';

const parsed = parseCode(String.raw`vector<int> euler;     // recorrido de Euler: v se escribe al entrar y tras volver de cada hijo
int d[N], first[N];      // profundidad y primera posición de cada vértice en euler
int sp[K][2 * N];        // sp[k][i] = vértice de menor profundidad en euler[i .. i + 2^k - 1]
int lg[2 * N];           // lg[x] = ⌊log2 x⌋

int better(int a, int b) { return d[a] <= d[b] ? a : b; }

void dfs(int v, int p) {§dSig
  first[v] = euler.size();§dFirst
  euler.push_back(v);§dPush
  for (int c : adj[v]) if (c != p) {§dKids
    d[c] = d[v] + 1;
    dfs(c, v);
    euler.push_back(v);§dBack
  }
}

void build() {
  int m = euler.size();
  for (int i = 0; i < m; i++) sp[0][i] = euler[i];§bBase
  for (int k = 1; (1 << k) <= m; k++)§bK
    for (int i = 0; i + (1 << k) <= m; i++)
      sp[k][i] = better(sp[k - 1][i], sp[k - 1][i + (1 << (k - 1))]);§bCell
}

int lca(int u, int v) {§qSig
  int l = first[u], r = first[v];§qFirst
  if (l > r) swap(l, r);§qSwap
  int k = lg[r - l + 1];§qK
  return better(sp[k][l], sp[k][r - (1 << k) + 1]);§qRet
}`);

/** Código mostrado; los pasos de la animación se enlazan a él por etiqueta (ver parseCode). */
export const lcaEulerTourCode = parsed.code;
const L = parsed.L;

export function* lcaEulerTour(graph: Graph, start: number): Generator<Step, void, undefined> {
  const t = rootTree(graph, start);
  const n = t.n;
  const m = 2 * n - 1;
  const K = Math.floor(Math.log2(m)) + 1;
  const euler: number[] = [];
  const first: (number | null)[] = new Array(n).fill(null);
  const sp: (number | null)[][] = Array.from({ length: K }, () => new Array(m).fill(null));
  const queries = graph.queries ?? [];

  let opLabel = '–';
  let extra: { name: string; items: (number | string)[] }[] = [];
  let hl: Record<string, CellRole> = {};
  let nodeSt: Record<number, NodeState> = {};
  let edgeSt: Record<string, EdgeState> = {};
  let focus: number[] = [];
  const profRow = (): string[] => Array.from({ length: m }, (_, i) => (i < euler.length ? String(t.depth[euler[i]]) : ''));

  const snap = (line: number, note: string): Step => ({
    line,
    note,
    nodeStates: { ...nodeSt },
    edgeStates: { ...edgeSt },
    nodeLabels: Object.fromEntries(first.map((f, i) => [i, f === null ? '' : `i=${f}`])),
    focus: [...focus],
    structures: [{ name: 'Operación', items: [opLabel] }, ...extra],
    table: {
      title: 'Recorrido de Euler y sp[k][i] = vértice de menor profundidad en euler[i .. i + 2^k − 1]',
      rowLabels: ['profundidad', ...Array.from({ length: K }, (_, k) => (k === 0 ? 'k=0 (euler)' : `k=${k} (long. ${1 << k})`))],
      colLabels: Array.from({ length: m }, (_, i) => String(i)),
      cells: [profRow(), ...sp.map((row) => row.map((v) => (v === null ? '' : String(v))))],
      highlights: { ...hl },
    },
  });

  const path: number[] = [];
  const paint = () => {
    nodeSt = {};
    edgeSt = {};
    for (let i = 0; i < path.length; i++) {
      nodeSt[path[i]] = i === path.length - 1 ? 'current' : 'frontier';
      if (i > 0) edgeSt[edgeKey(path[i - 1], path[i], false)] = 'active';
    }
  };
  function* dfs(v: number): Generator<Step, void, undefined> {
    path.push(v);
    paint();
    hl = {};
    yield snap(L.dSig, v === t.root ? `Empezamos en la raíz ${v}.` : `Entramos en ${v} (profundidad ${t.depth[v]}).`);
    first[v] = euler.length;
    yield snap(L.dFirst, `first[${v}] = ${first[v]}: la posición de euler donde ${v} va a aparecer por primera vez.`);
    euler.push(v);
    sp[0][euler.length - 1] = v;
    hl = { [`0,${euler.length - 1}`]: 'updated', [`1,${euler.length - 1}`]: 'updated' };
    yield snap(L.dPush, `Se escribe ${v} en la posición ${euler.length - 1} del recorrido.`);
    for (const c of t.kids[v]) {
      hl = {};
      edgeSt[edgeKey(v, c, false)] = 'active';
      yield snap(L.dKids, `Bajamos al hijo ${c}.`);
      yield* dfs(c);
      paint();
      euler.push(v);
      sp[0][euler.length - 1] = v;
      hl = { [`0,${euler.length - 1}`]: 'updated', [`1,${euler.length - 1}`]: 'updated' };
      yield snap(L.dBack, `Volvemos de ${c}: ${v} se escribe otra vez, en la posición ${euler.length - 1}.`);
    }
    path.pop();
  }

  opLabel = 'recorrido';
  yield* dfs(t.root);
  nodeSt = {};
  edgeSt = {};
  hl = {};
  yield snap(L.dBack, `Recorrido terminado: ${m} = 2·${n} − 1 entradas, porque cada una de las ${n - 1} aristas se recorre dos veces.`);

  opLabel = 'build';
  hl = {};
  for (let i = 0; i < m; i++) hl[`1,${i}`] = 'updated';
  yield snap(L.bBase, 'Fila 0 de la tabla dispersa: es el propio recorrido, y la profundidad de cada entrada está en la fila de arriba.');
  hl = {};
  for (let k = 1; (1 << k) <= m; k++) {
    extra = [{ name: 'k', items: [`${k} (bloques de ${1 << k})`] }];
    yield snap(L.bK, `k = ${k}: bloques de ${1 << k} entradas, cada uno es la unión de dos de la fila ${k - 1}.`);
    for (let i = 0; i + (1 << k) <= m; i++) {
      const a = sp[k - 1][i]!;
      const b = sp[k - 1][i + (1 << (k - 1))]!;
      const w = t.depth[a] <= t.depth[b] ? a : b;
      sp[k][i] = w;
      hl = { [`${k},${i}`]: 'source', [`${k},${i + (1 << (k - 1))}`]: 'source', [`${k + 1},${i}`]: 'updated' };
      yield snap(
        L.bCell,
        `sp[${k}][${i}] = better(${a}, ${b}): profundidades ${t.depth[a]} y ${t.depth[b]}, gana ${w}.`,
      );
    }
    hl = {};
  }
  extra = [];
  yield snap(L.bCell, `Tabla construida: ${K} filas por ≤ ${m} columnas, O(n log n) celdas.`);

  const lg = (x: number) => Math.floor(Math.log2(x));
  for (let qi = 0; qi < queries.length; qi++) {
    const [u, v] = queries[qi];
    opLabel = `lca(${u}, ${v}) (${qi + 1} de ${queries.length})`;
    extra = [];
    hl = {};
    edgeSt = {};
    focus = [];
    nodeSt = { [u]: 'current', [v]: 'alt' };
    yield snap(L.qSig, `${opLabel}: u = ${u} y v = ${v}.`);
    let l = first[u]!;
    let r = first[v]!;
    for (let i = Math.min(l, r); i <= Math.max(l, r); i++) {
      hl[`0,${i}`] = 'source';
      hl[`1,${i}`] = 'source';
    }
    extra = [{ name: 'first', items: [`first[${u}] = ${l}`, `first[${v}] = ${r}`] }];
    yield snap(L.qFirst, `first[${u}] = ${l} y first[${v}] = ${r}. El LCA es la entrada de menor profundidad entre las dos posiciones del recorrido: el camino de u a v pasa por él y no sube más arriba.`);
    const swapped = l > r;
    if (swapped) [l, r] = [r, l];
    extra = [{ name: 'l, r', items: [l, r] }];
    yield snap(L.qSwap, swapped ? `l > r: se intercambian, ahora l = ${l} y r = ${r}.` : `l ≤ r: no hace falta intercambiar.`);
    const len = r - l + 1;
    const k = lg(len);
    extra = [{ name: 'l, r', items: [l, r] }, { name: 'k', items: [`lg[${len}] = ${k}`] }];
    yield snap(L.qK, `El rango [${l}, ${r}] tiene ${len} entradas; k = lg[${len}] = ${k}, la mayor potencia 2^${k} = ${1 << k} que no pasa de ${len}.`);
    const rs = r - (1 << k) + 1;
    const a = sp[k][l]!;
    const b = sp[k][rs]!;
    const w = t.depth[a] <= t.depth[b] ? a : b;
    hl = { [`${k + 1},${l}`]: 'active', [`${k + 1},${rs}`]: 'active' };
    nodeSt = { [w]: 'visited' };
    edgeSt = {};
    for (const e of upPath(t, u, w)) edgeSt[e] = 'active';
    for (const e of upPath(t, v, w)) edgeSt[e] = 'active';
    for (const x of [...upVertices(t, u, w), ...upVertices(t, v, w)]) if (x !== w) nodeSt[x] = 'frontier';
    extra = [{ name: 'Respuesta', items: [w] }];
    focus = [w];
    yield snap(
      L.qRet,
      `Dos bloques de ${1 << k}: sp[${k}][${l}] = ${a} (profundidad ${t.depth[a]}) y sp[${k}][${rs}] = ${b} (profundidad ${t.depth[b]}). Gana ${w}, el LCA. Una sola lectura de dos celdas: O(1).`,
    );
  }
  focus = [];
}
