import { edgeKey } from '../../engine/graphUtils';
import type { CellRole, EdgeState, Graph, NodeState, Step } from '../../engine/types';
import { parseCode } from '../bst/treeCommon';
import { rootTree, upPath, upVertices } from './lcaCommon';

const parsed = parseCode(String.raw`const int LOG = 20;      // 2^LOG > profundidad máxima
int up[LOG][N];          // up[k][v] = antecesor de v a 2^k pasos (la raíz es su propio padre)
int depth[N];            // depth[raíz] = 0

void dfs(int v, int p) {§dSig
  up[0][v] = p;§dUp
  for (int k = 1; k < LOG; k++)§dFor
    up[k][v] = up[k - 1][up[k - 1][v]];§dJump
  for (int c : adj[v]) if (c != p) {§dKids
    depth[c] = depth[v] + 1;§dDepth
    dfs(c, v);
  }
}

int lca(int u, int v) {§qSig
  if (depth[u] < depth[v]) swap(u, v);§qSwap
  int diff = depth[u] - depth[v];§qDiff
  for (int k = 0; k < LOG; k++)
    if (diff >> k & 1) u = up[k][u];§qLift
  if (u == v) return u;§qSame
  for (int k = LOG - 1; k >= 0; k--)
    if (up[k][u] != up[k][v]) {§qCmp
      u = up[k][u]; v = up[k][v];§qJump
    }
  return up[0][u];§qRet
}`);

/** Código mostrado; los pasos de la animación se enlazan a él por etiqueta (ver parseCode). */
export const lcaBinaryLiftingCode = parsed.code;
const L = parsed.L;

export function* lcaBinaryLifting(graph: Graph, start: number): Generator<Step, void, undefined> {
  const t = rootTree(graph, start);
  const n = t.n;
  const LOG = Math.max(1, Math.ceil(Math.log2(Math.max(2, n))));
  const up: (number | null)[][] = Array.from({ length: LOG }, () => new Array(n).fill(null));
  const dep: (number | null)[] = new Array(n).fill(null);
  const queries = graph.queries ?? [];

  let opLabel = '–';
  let extra: { name: string; items: (number | string)[] }[] = [];
  let hl: Record<string, CellRole> = {};
  let nodeSt: Record<number, NodeState> = {};
  let edgeSt: Record<string, EdgeState> = {};
  let focus: number[] = [];

  const snap = (line: number, note: string): Step => ({
    line,
    note,
    nodeStates: { ...nodeSt },
    edgeStates: { ...edgeSt },
    nodeLabels: Object.fromEntries(dep.map((d, i) => [i, d === null ? '' : `d=${d}`])),
    focus: [...focus],
    structures: [{ name: 'Operación', items: [opLabel] }, ...extra],
    table: {
      title: 'up[k][v] = antecesor de v a 2^k pasos',
      rowLabels: ['depth', ...Array.from({ length: LOG }, (_, k) => `k=${k} (2^k=${1 << k})`)],
      colLabels: Array.from({ length: n }, (_, i) => String(i)),
      cells: [dep.map((d) => (d === null ? '' : String(d))), ...up.map((row) => row.map((v) => (v === null ? '' : String(v))))],
      highlights: { ...hl },
    },
  });

  const path: number[] = [];
  function* dfs(v: number, p: number): Generator<Step, void, undefined> {
    path.push(v);
    nodeSt = {};
    edgeSt = {};
    for (let i = 0; i < path.length; i++) {
      nodeSt[path[i]] = i === path.length - 1 ? 'current' : 'frontier';
      if (i > 0) edgeSt[edgeKey(path[i - 1], path[i], false)] = 'active';
    }
    hl = {};
    yield snap(L.dSig, v === t.root ? `Empezamos en la raíz ${v}; su padre es ella misma y depth[${v}] = 0.` : `Entramos en ${v} (padre ${p}, profundidad ${dep[v]}).`);
    up[0][v] = p;
    hl = { [`1,${v}`]: 'updated' };
    yield snap(L.dUp, `up[0][${v}] = ${p}: el antecesor a 2^0 = 1 paso es el padre.`);
    for (let k = 1; k < LOG; k++) {
      const x = up[k - 1][v]!;
      const y = up[k - 1][x]!;
      up[k][v] = y;
      hl = { [`${k},${v}`]: 'source', [`${k},${x}`]: 'source', [`${k + 1},${v}`]: 'updated' };
      yield snap(
        L.dJump,
        `up[${k}][${v}] = up[${k - 1}][up[${k - 1}][${v}]] = up[${k - 1}][${x}] = ${y}: dar 2^${k - 1} pasos dos veces son 2^${k}. Las celdas necesarias ya existen porque ${x} es un antecesor y se visitó antes.`,
      );
    }
    for (const c of t.kids[v]) {
      dep[c] = dep[v]! + 1;
      hl = { [`0,${c}`]: 'updated' };
      edgeSt[edgeKey(v, c, false)] = 'active';
      yield snap(L.dDepth, `depth[${c}] = depth[${v}] + 1 = ${dep[c]}.`);
      yield* dfs(c, v);
      nodeSt = {};
      edgeSt = {};
      for (let i = 0; i < path.length; i++) {
        nodeSt[path[i]] = i === path.length - 1 ? 'current' : 'frontier';
        if (i > 0) edgeSt[edgeKey(path[i - 1], path[i], false)] = 'active';
      }
      hl = {};
    }
    path.pop();
  }

  dep[t.root] = 0;
  opLabel = 'preprocesar';
  yield* dfs(t.root, t.root);
  nodeSt = {};
  edgeSt = {};
  hl = {};
  yield snap(L.dSig, `Tabla lista: ${LOG} filas por ${n} columnas, O(n log n) celdas, cada una calculada en O(1). Ahora vienen las consultas.`);

  for (let qi = 0; qi < queries.length; qi++) {
    let [u, v] = queries[qi];
    const u0 = u;
    const v0 = v;
    opLabel = `lca(${u0}, ${v0}) (${qi + 1} de ${queries.length})`;
    extra = [];
    hl = {};
    edgeSt = {};
    focus = [];
    nodeSt = { [u]: 'current', [v]: 'alt' };
    yield snap(L.qSig, `${opLabel}: u = ${u} (profundidad ${t.depth[u]}) y v = ${v} (profundidad ${t.depth[v]}).`);
    const swapped = t.depth[u] < t.depth[v];
    if (swapped) [u, v] = [v, u];
    nodeSt = { [u]: 'current', [v]: 'alt' };
    yield snap(L.qSwap, swapped ? `depth[u] < depth[v]: se intercambian, ahora u = ${u} es el más profundo.` : `u ya es el más profundo (o están a la misma profundidad): no se intercambian.`);
    const diff = t.depth[u] - t.depth[v];
    extra = [{ name: 'diff', items: [`${diff} = ${diff.toString(2)} en binario`] }];
    yield snap(L.qDiff, `diff = ${t.depth[u]} - ${t.depth[v]} = ${diff}. Para subir ${diff} niveles basta saltar 2^k por cada bit k encendido de ${diff.toString(2)}.`);
    const trail: number[] = [];
    for (let k = 0; k < LOG; k++) {
      if (((diff >> k) & 1) === 0) continue;
      trail.push(u);
      hl = { [`${k + 1},${u}`]: 'source' };
      u = upAt(up, k, u);
      nodeSt = { [u]: 'current', [v]: 'alt' };
      for (const x of trail) nodeSt[x] = 'visited';
      extra = [{ name: 'diff', items: [`${diff} = ${diff.toString(2)} en binario`] }, { name: 'u', items: [u] }];
      yield snap(L.qLift, `El bit ${k} de diff está encendido: u = up[${k}][${trail[trail.length - 1]}] = ${u} (sube 2^${k} = ${1 << k}).${t.depth[u] === t.depth[v] ? ` Ahora u y v están a profundidad ${t.depth[u]}.` : ''}`);
    }
    hl = {};
    if (u === v) {
      nodeSt = { [u]: 'visited' };
      edgeSt = {};
      for (const k of upPath(t, u0, u)) edgeSt[k] = 'active';
      for (const k of upPath(t, v0, u)) edgeSt[k] = 'active';
      extra = [{ name: 'Respuesta', items: [u] }];
      focus = [u];
      yield snap(L.qSame, `u == v: v era un antecesor de u, así que el LCA es ${u}.`);
      continue;
    }
    yield snap(L.qSame, `u = ${u} y v = ${v} están a la misma profundidad pero son distintos: el LCA está más arriba.`);
    for (let k = LOG - 1; k >= 0; k--) {
      const a = upAt(up, k, u);
      const b = upAt(up, k, v);
      hl = { [`${k + 1},${u}`]: 'source', [`${k + 1},${v}`]: 'source' };
      nodeSt = { [u]: 'current', [v]: 'alt', [a]: 'frontier', ...(b !== a ? { [b]: 'frontier' } : {}) };
      extra = [{ name: 'u, v', items: [u, v] }];
      if (a !== b) {
        yield snap(L.qCmp, `k = ${k}: up[${k}][${u}] = ${a} ≠ up[${k}][${v}] = ${b}. Saltar 2^${k} no llega al LCA todavía, así que es seguro saltar.`);
        u = a;
        v = b;
        nodeSt = { [u]: 'current', [v]: 'alt' };
        extra = [{ name: 'u, v', items: [u, v] }];
        yield snap(L.qJump, `u = ${u}, v = ${v}.`);
      } else {
        yield snap(L.qCmp, `k = ${k}: up[${k}][${u}] = up[${k}][${v}] = ${a}. Saltar 2^${k} llegaría al LCA o más arriba, así que no se salta.`);
      }
    }
    const l = t.parent[u];
    hl = { [`1,${u}`]: 'source' };
    nodeSt = { [l]: 'visited' };
    edgeSt = {};
    for (const k of upPath(t, u0, l)) edgeSt[k] = 'active';
    for (const k of upPath(t, v0, l)) edgeSt[k] = 'active';
    for (const x of [...upVertices(t, u0, l), ...upVertices(t, v0, l)]) if (x !== l) nodeSt[x] = 'frontier';
    extra = [{ name: 'Respuesta', items: [l] }];
    focus = [l];
    yield snap(L.qRet, `u = ${u} y v = ${v} son hijos distintos del mismo vértice: up[0][${u}] = ${l} es el LCA.`);
  }
  focus = [];
}

function upAt(up: (number | null)[][], k: number, v: number): number {
  return up[k][v]!;
}
