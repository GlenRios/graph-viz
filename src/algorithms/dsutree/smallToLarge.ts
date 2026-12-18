import { edgeKey } from '../../engine/graphUtils';
import type { CellRole, EdgeState, Graph, NodeState, Step } from '../../engine/types';
import { parseCode } from '../bst/treeCommon';
import { rootTree } from '../lca/lcaCommon';
import { colorsOf } from './dsuTreeCommon';

const parsed = parseCode(String.raw`int col[N];                  // color de cada vértice
map<int,int> *cnt[N];        // cnt[v]: color -> apariciones en el subárbol de v
int best[N];                 // mayor frecuencia que hay en cnt[v]
long long sum[N], res[N];    // sum[v]: suma de los colores con frecuencia best[v]

void add(int v, int x, int k) {
  int f = (*cnt[v])[x] += k;§addCnt
  if (f > best[v]) { best[v] = f; sum[v] = x; }§addNew
  else if (f == best[v]) sum[v] += x;§addTie
}

void dfs(int v, int p) {§dSig
  cnt[v] = nullptr;§dInit
  for (int u : adj[v]) if (u != p) {
    dfs(u, v);§dRec
    if (!cnt[v] || cnt[v]->size() < cnt[u]->size()) {§dCmp
      swap(cnt[v], cnt[u]);§dSwap
      swap(best[v], best[u]); swap(sum[v], sum[u]);
    }
    if (cnt[u]) for (auto [x, k] : *cnt[u])§dMerge
      add(v, x, k);
    delete cnt[u];§dDel
  }
  if (!cnt[v]) cnt[v] = new map<int,int>();§dLeaf
  add(v, col[v], 1);
  res[v] = sum[v];§dRes
}`);

/** Código mostrado; los pasos de la animación se enlazan a él por etiqueta (ver parseCode). */
export const smallToLargeCode = parsed.code;
const L = parsed.L;

type Cnt = Map<number, number>;

export function* smallToLarge(graph: Graph, start: number): Generator<Step, void, undefined> {
  const t = rootTree(graph, start);
  const n = t.n;
  const col = colorsOf(graph);

  const cnt: (Cnt | null)[] = new Array(n).fill(null);
  const best = new Array<number>(n).fill(0);
  const sum = new Array<number>(n).fill(0);
  const res: (number | null)[] = new Array(n).fill(null);
  const done = new Set<number>();
  const path: number[] = [];
  let merging = -1;
  let moved = 0;
  let adds = 0;
  let hl: Record<string, CellRole> = {};
  let focus: number[] = [];

  const entries = (m: Cnt | null): [number, number][] => (m === null ? [] : [...m.entries()].sort((a, b) => a[0] - b[0]));
  const fmt = (m: Cnt | null): (number | string)[] => (m === null ? ['(nullptr)'] : m.size === 0 ? ['(vacío)'] : entries(m).map(([x, k]) => `c${x}×${k}`));

  const snap = (line: number, note: string): Step => {
    const nodeStates: Record<number, NodeState> = {};
    const edgeStates: Record<string, EdgeState> = {};
    for (const v of done) nodeStates[v] = 'visited';
    for (let i = 0; i < path.length; i++) {
      nodeStates[path[i]] = i === path.length - 1 ? 'current' : 'frontier';
      if (i > 0) edgeStates[edgeKey(path[i - 1], path[i], false)] = 'active';
    }
    const v = path.length > 0 ? path[path.length - 1] : -1;
    const structures: Step['structures'] = [];
    if (v >= 0) {
      structures.push({ name: `cnt[${v}]  (best=${best[v]}, sum=${sum[v]})`, items: fmt(cnt[v]) });
      if (merging >= 0) {
        nodeStates[merging] = 'alt';
        edgeStates[edgeKey(v, merging, false)] = 'active';
        structures.push({ name: `cnt[${merging}]  (best=${best[merging]}, sum=${sum[merging]})`, items: fmt(cnt[merging]) });
      }
    }
    structures.push({ name: 'Entradas movidas / add totales', items: [`${moved} / ${adds}`] });
    return {
      line,
      note,
      nodeStates,
      edgeStates,
      nodeLabels: Object.fromEntries(col.map((c, i) => [i, `c${c}`])),
      focus: [...focus],
      structures,
      table: {
        title: 'Resultado: suma de los colores dominantes del subárbol',
        rowLabels: ['color', 'res'],
        colLabels: Array.from({ length: n }, (_, i) => String(i)),
        cells: [col.map(String), res.map((r) => (r === null ? '' : String(r)))],
        highlights: { ...hl },
      },
    };
  };

  /** add(v, x, k): sube en k la frecuencia de x en cnt[v] y actualiza best y sum. */
  function* add(v: number, x: number, k: number, why: string): Generator<Step, void, undefined> {
    const m = cnt[v]!;
    const f = (m.get(x) ?? 0) + k;
    m.set(x, f);
    adds++;
    yield snap(L.addCnt, `${why}: cnt[${v}][c${x}] += ${k} y queda en f = ${f}. Se compara con best[${v}] = ${best[v]}.`);
    if (f > best[v]) {
      best[v] = f;
      sum[v] = x;
      yield snap(L.addNew, `f = ${f} > best[${v}]: el color c${x} pasa a ser el único dominante, así que best[${v}] = ${f} y sum[${v}] = ${x}.`);
    } else if (f === best[v]) {
      sum[v] += x;
      yield snap(L.addTie, `f = ${f} = best[${v}]: c${x} empata con los dominantes (antes tenía menos apariciones, así que no estaba en la suma). sum[${v}] = ${sum[v]}.`);
    }
  }

  function* dfs(v: number, p: number): Generator<Step, void, undefined> {
    path.push(v);
    merging = -1;
    focus = [];
    hl = {};
    yield snap(L.dSig, v === t.root ? `Empezamos en la raíz ${v}.` : `Entramos en ${v} (padre ${p}), de color c${col[v]}.`);
    cnt[v] = null;
    yield snap(L.dInit, `cnt[${v}] = nullptr: de momento ${v} no tiene mapa; adoptará el de algún hijo o se creará uno nuevo.`);
    for (const u of t.kids[v]) {
      yield* dfs(u, v);
      merging = u;
      focus = [];
      hl = { [`1,${u}`]: 'source' };
      yield snap(L.dRec, `dfs(${u}) terminó: res[${u}] = ${res[u]} y cnt[${u}] resume el subárbol de ${u} (${entries(cnt[u]).length} colores distintos).`);
      hl = {};
      const small = cnt[v];
      const mustSwap = small === null || small.size < cnt[u]!.size;
      yield snap(
        L.dCmp,
        small === null
          ? `cnt[${v}] es nullptr, así que la condición se cumple y ${v} adoptará el mapa de ${u} sin copiar nada.`
          : mustSwap
            ? `|cnt[${v}]| = ${small.size} < |cnt[${u}]| = ${cnt[u]!.size}: el mapa de ${v} es el más pequeño, hay que intercambiar para recorrer siempre el pequeño.`
            : `|cnt[${v}]| = ${small.size} ≥ |cnt[${u}]| = ${cnt[u]!.size}: el mapa de ${v} ya es el grande, no se intercambia.`,
      );
      if (mustSwap) {
        [cnt[v], cnt[u]] = [cnt[u], cnt[v]];
        [best[v], best[u]] = [best[u], best[v]];
        [sum[v], sum[u]] = [sum[u], sum[v]];
        yield snap(
          L.dSwap,
          small === null
            ? `Se intercambian los punteros (junto con best y sum): ${v} se queda con el mapa de ${u} y cnt[${u}] queda en nullptr. Coste O(1).`
            : `Se intercambian los punteros (junto con best y sum): ahora cnt[${v}] es el mapa grande y cnt[${u}] el pequeño. Coste O(1).`,
        );
      }
      if (cnt[u] !== null) {
        const list = entries(cnt[u]);
        yield snap(L.dMerge, `Se recorren las ${list.length} entradas del mapa pequeño cnt[${u}] y se pasan una a una a cnt[${v}].`);
        for (const [x, k] of list) {
          moved++;
          yield* add(v, x, k, `Entrada c${x}×${k} de cnt[${u}]`);
        }
      }
      const hadMap = cnt[u] !== null;
      cnt[u] = null;
      yield snap(
        L.dDel,
        hadMap
          ? `delete cnt[${u}]: el mapa pequeño ya no hace falta; todo su contenido está en cnt[${v}].`
          : `delete cnt[${u}] sobre nullptr no hace nada: ${v} adoptó el mapa de ${u}.`,
      );
      merging = -1;
    }
    if (cnt[v] === null) {
      cnt[v] = new Map();
      yield snap(L.dLeaf, `${v} es una hoja: se crea un mapa vacío.`);
    }
    yield* add(v, col[v], 1, `Color propio de ${v}`);
    res[v] = sum[v];
    hl = { [`1,${v}`]: 'updated' };
    yield snap(L.dRes, `res[${v}] = sum[${v}] = ${res[v]}: suma de los colores más frecuentes del subárbol de ${v} (frecuencia ${best[v]}).`);
    path.pop();
    done.add(v);
  }

  yield* dfs(t.root, t.root);
  merging = -1;
  hl = {};
  path.length = 0;
  const last = snap(L.dRes, `Listo: ${moved} entradas movidas en total (el límite teórico es n·log2 n = ${(n * Math.log2(Math.max(2, n))).toFixed(1)}) y ${adds} operaciones add.`);
  last.structures = [{ name: 'Respuesta', items: res.map((r) => r!) }, ...last.structures];
  yield last;
}
