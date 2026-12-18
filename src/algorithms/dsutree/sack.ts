import { edgeKey } from '../../engine/graphUtils';
import type { CellRole, EdgeState, Graph, NodeState, Step } from '../../engine/types';
import { parseCode } from '../bst/treeCommon';
import { rootTree } from '../lca/lcaCommon';
import { colorsOf } from './dsuTreeCommon';

const parsed = parseCode(String.raw`int col[N], sz[N], heavy[N], tin[N], tout[N], ver[N], timer;
int cnt[N];                  // cnt[c]: apariciones del color c dentro de la «bolsa»
int best; long long sum;     // frecuencia máxima en la bolsa y suma de los colores que la alcanzan
long long res[N];

void prep(int v, int p) {
  sz[v] = 1; heavy[v] = -1;
  tin[v] = timer; ver[timer++] = v;§pTin
  for (int u : adj[v]) if (u != p) {
    prep(u, v);
    sz[v] += sz[u];§pSz
    if (heavy[v] == -1 || sz[u] > sz[heavy[v]]) heavy[v] = u;§pHeavy
  }
  tout[v] = timer;§pTout
}

void add(int c) {
  int f = ++cnt[c];§addCnt
  if (f > best) { best = f; sum = c; }§addNew
  else if (f == best) sum += c;§addTie
}

void dfs(int v, int p, bool keep) {§dSig
  for (int u : adj[v]) if (u != p && u != heavy[v])
    dfs(u, v, false);§dLight
  if (heavy[v] != -1)
    dfs(heavy[v], v, true);§dHeavy
  for (int u : adj[v]) if (u != p && u != heavy[v])
    for (int i = tin[u]; i < tout[u]; i++)§dScan
      add(col[ver[i]]);
  add(col[v]);
  res[v] = sum;§dRes
  if (!keep) {§dKeep
    for (int i = tin[v]; i < tout[v]; i++)
      cnt[col[ver[i]]]--;§dClear
    best = 0; sum = 0;§dReset
  }
}`);

/** Código mostrado; los pasos de la animación se enlazan a él por etiqueta (ver parseCode). */
export const sackCode = parsed.code;
const L = parsed.L;

export function* sack(graph: Graph, start: number): Generator<Step, void, undefined> {
  const t = rootTree(graph, start);
  const n = t.n;
  const col = colorsOf(graph);
  const maxCol = Math.max(0, ...col);

  const sz: (number | null)[] = new Array(n).fill(null);
  const heavy: (number | null)[] = new Array(n).fill(null);
  const tin: (number | null)[] = new Array(n).fill(null);
  const tout: (number | null)[] = new Array(n).fill(null);
  const ver: number[] = [];
  const res: (number | null)[] = new Array(n).fill(null);
  const cnt = new Array<number>(maxCol + 1).fill(0);
  const counted = new Array<boolean>(n).fill(false);
  let best = 0;
  let sum = 0;
  let adds = 0;
  let dels = 0;

  const done = new Set<number>();
  const calls: { v: number; keep: boolean }[] = [];
  const path: number[] = [];
  let scanning: number[] = [];
  let heavyEdges: Record<string, EdgeState> = {};
  let hl: Record<string, CellRole> = {};
  let focus: number[] = [];

  const snap = (line: number, note: string): Step => {
    const nodeStates: Record<number, NodeState> = {};
    for (const v of done) nodeStates[v] = 'visited';
    for (let x = 0; x < n; x++) if (counted[x]) nodeStates[x] = 'alt';
    for (const x of scanning) if (!counted[x]) nodeStates[x] = 'discarded';
    const edgeStates: Record<string, EdgeState> = { ...heavyEdges };
    for (let i = 0; i < path.length; i++) {
      nodeStates[path[i]] = i === path.length - 1 ? 'current' : 'frontier';
      if (i > 0) edgeStates[edgeKey(path[i - 1], path[i], false)] = 'active';
    }
    const bag: (number | string)[] = [];
    for (let c = 0; c <= maxCol; c++) if (cnt[c] > 0) bag.push(`c${c}×${cnt[c]}`);
    const structures: Step['structures'] = [];
    if (calls.length > 0) structures.push({ name: 'Pila de llamadas', items: calls.map((c) => `dfs(${c.v}, keep=${c.keep ? 1 : 0})`) });
    structures.push({ name: `Bolsa cnt  (best=${best}, sum=${sum})`, items: bag.length === 0 ? ['(vacía)'] : bag });
    if (ver.length > 0) structures.push({ name: 'ver[] (orden de entrada)', items: [...ver] });
    structures.push({ name: 'add / borrados', items: [`${adds} / ${dels}`] });
    const s = (a: (number | null)[]) => a.map((x) => (x === null ? '' : String(x)));
    return {
      line,
      note,
      nodeStates,
      edgeStates,
      nodeLabels: Object.fromEntries(col.map((c, i) => [i, `c${c}`])),
      focus: [...focus],
      structures,
      table: {
        title: 'sz, hijo pesado, tin/tout y resultado',
        rowLabels: ['color', 'sz', 'heavy', 'tin', 'tout', 'res'],
        colLabels: Array.from({ length: n }, (_, i) => String(i)),
        cells: [col.map(String), s(sz), heavy.map((h) => (h === null ? '' : h < 0 ? '–' : String(h))), s(tin), s(tout), s(res)],
        highlights: { ...hl },
      },
    };
  };

  // ---- Preprocesamiento: tamaños, hijo pesado y recorrido de Euler ----
  let timer = 0;
  function* prep(v: number): Generator<Step, void, undefined> {
    path.push(v);
    sz[v] = 1;
    heavy[v] = -1;
    tin[v] = timer;
    ver[timer++] = v;
    hl = { [`1,${v}`]: 'updated', [`3,${v}`]: 'updated' };
    yield snap(L.pTin, `Entramos en ${v}: sz[${v}] = 1, aún sin hijo pesado, y tin[${v}] = ${tin[v]} (su posición en ver[]).`);
    for (const u of t.kids[v]) {
      yield* prep(u);
      sz[v]! += sz[u]!;
      hl = { [`1,${v}`]: 'updated', [`1,${u}`]: 'source' };
      yield snap(L.pSz, `sz[${v}] += sz[${u}] = ${sz[u]}: ahora sz[${v}] = ${sz[v]}.`);
      const cur = heavy[v]!;
      if (cur === -1 || sz[u]! > sz[cur]!) {
        if (cur !== -1) delete heavyEdges[edgeKey(v, cur, false)];
        heavy[v] = u;
        heavyEdges[edgeKey(v, u, false)] = 'tree';
        hl = { [`2,${v}`]: 'updated', [`1,${u}`]: 'source' };
        yield snap(L.pHeavy, cur === -1 ? `${v} aún no tenía hijo pesado: heavy[${v}] = ${u}.` : `sz[${u}] = ${sz[u]} > sz[${cur}] = ${sz[cur]}: ${u} pasa a ser el hijo pesado de ${v}.`);
      } else {
        hl = { [`2,${v}`]: 'source', [`1,${u}`]: 'source' };
        yield snap(L.pHeavy, `sz[${u}] = ${sz[u]} no supera a sz[${cur}] = ${sz[cur]}: ${u} es un hijo ligero y heavy[${v}] sigue siendo ${cur}.`);
      }
    }
    tout[v] = timer;
    hl = { [`4,${v}`]: 'updated' };
    yield snap(L.pTout, `tout[${v}] = ${timer}: el subárbol de ${v} ocupa las posiciones ${tin[v]}…${timer - 1} de ver[], ${sz[v]} vértices.`);
    path.pop();
  }
  yield* prep(t.root);
  hl = {};
  scanning = [];

  // ---- Cuerpo principal ----
  function* addColor(x: number, why: string): Generator<Step, void, undefined> {
    const c = col[x];
    cnt[c]++;
    counted[x] = true;
    adds++;
    const f = cnt[c];
    focus = [x];
    yield snap(L.addCnt, `${why}: cnt[c${c}] pasa a ${f}. Se compara con best = ${best}.`);
    if (f > best) {
      best = f;
      sum = c;
      yield snap(L.addNew, `f = ${f} > best: c${c} es el único dominante, best = ${f} y sum = ${c}.`);
    } else if (f === best) {
      sum += c;
      yield snap(L.addTie, `f = ${f} = best: c${c} empata con los dominantes (antes tenía menos apariciones). sum = ${sum}.`);
    }
  }

  const subtree = (v: number): number[] => ver.slice(tin[v]!, tout[v]!);

  function* dfs(v: number, p: number, keep: boolean): Generator<Step, void, undefined> {
    path.push(v);
    calls.push({ v, keep });
    focus = [];
    hl = {};
    const lights = t.kids[v].filter((u) => u !== heavy[v]);
    yield snap(L.dSig, `dfs(${v}, keep = ${keep ? 1 : 0})${p !== v ? `, padre ${p}` : ''}. Hijos ligeros: ${lights.length === 0 ? 'ninguno' : lights.join(', ')}; hijo pesado: ${heavy[v] === -1 ? 'ninguno' : heavy[v]}.`);
    for (const u of lights) {
      yield* dfs(u, v, false);
      hl = { [`5,${u}`]: 'source' };
      yield snap(L.dLight, `dfs(${u}, 0) terminó con res[${u}] = ${res[u]} y dejó la bolsa vacía, como la encontró.`);
    }
    if (heavy[v]! !== -1) {
      const h = heavy[v]!;
      yield* dfs(h, v, true);
      hl = { [`5,${h}`]: 'source' };
      yield snap(L.dHeavy, `dfs(${h}, 1) terminó con res[${h}] = ${res[h]} y dejó en la bolsa todo el subárbol de ${h} (${sz[h]} vértices) sin tocarlo.`);
    }
    for (const u of lights) {
      scanning = subtree(u).filter((x) => !counted[x]);
      hl = {};
      yield snap(L.dScan, `Se recorre ver[${tin[u]}…${tout[u]! - 1}] para sumar a la bolsa los ${sz[u]} vértices del subárbol ligero de ${u}.`);
      for (const x of subtree(u)) {
        yield* addColor(x, `Vértice ${x} del subárbol de ${u}`);
        scanning = scanning.filter((y) => y !== x);
      }
      scanning = [];
    }
    yield* addColor(v, `Color propio de ${v}`);
    res[v] = sum;
    focus = [];
    hl = { [`5,${v}`]: 'updated' };
    yield snap(L.dRes, `res[${v}] = sum = ${sum}: la bolsa contiene exactamente el subárbol de ${v} (${sz[v]} vértices), con frecuencia máxima ${best}.`);
    hl = {};
    if (!keep) {
      yield snap(L.dKeep, `keep = 0: ${v} es un hijo ligero, así que hay que vaciar la bolsa antes de volver.`);
      for (const x of subtree(v)) {
        cnt[col[x]]--;
        counted[x] = false;
        dels++;
        focus = [x];
        yield snap(L.dClear, `cnt[c${col[x]}]-- para el vértice ${x}.`);
      }
      best = 0;
      sum = 0;
      focus = [];
      yield snap(L.dReset, `best = 0, sum = 0: la bolsa vuelve a estar vacía.`);
    } else {
      yield snap(L.dKeep, `keep = 1: no se borra nada, el padre aprovechará lo que hay en la bolsa.`);
    }
    calls.pop();
    path.pop();
    done.add(v);
  }

  yield* dfs(t.root, t.root, true);
  focus = [];
  hl = {};
  const last = snap(L.dRes, `Listo: ${adds} operaciones add y ${dels} borrados (cada vértice se suma una vez por cada arista ligera de su camino a la raíz, más una vez por su propio color).`);
  last.structures = [{ name: 'Respuesta', items: res.map((r) => r!) }, ...last.structures];
  yield last;
}
