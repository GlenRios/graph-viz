import type { Graph, Step } from '../../engine/types';
import { parseCode } from '../bst/treeCommon';
import { DsuView, findIter, runDsu } from './dsuCommon';
import type { DsuImpl } from './dsuCommon';

const parsed = parseCode(String.raw`int parent[N], sz[N];

void make_set(int v) { parent[v] = v; sz[v] = 1; }§mk

int find(int x) {§fSig
  while (parent[x] != x)
    x = parent[x];§fStep
  return x;§fRet
}

void unite(int a, int b) {§uSig
  a = find(a);§uA
  b = find(b);§uB
  if (a == b) return;§uSame
  if (sz[a] < sz[b]) swap(a, b);§uSwap
  parent[b] = a;§uLink
  sz[a] += sz[b];§uSize
}

bool same(int a, int b) { return find(a) == find(b); }§sSame`);

/** Código mostrado; los pasos de la animación se enlazan a él por etiqueta (ver parseCode). */
export const dsuBySizeCode = parsed.code;
const L = parsed.L;

const impl: DsuImpl = {
  mk: L.mk,
  mkNote: 'make_set(v) para cada v: parent[v] = v y sz[v] = 1. Cada elemento es una raíz de un conjunto de tamaño 1.',
  *unite(view, a0, b0) {
    const sz = view.aux!;
    view.nodeSt = { [a0]: 'current', [b0]: 'alt' };
    yield view.snap(L.uSig, `unite(${a0}, ${b0}): hay que juntar el conjunto de ${a0} con el de ${b0}.`);
    let a = yield* findIter(view, a0, L);
    view.reset();
    view.nodeSt = { [a]: 'current', [b0]: 'alt' };
    view.extra = [{ name: 'a, b', items: [a, b0] }];
    yield view.snap(L.uA, `a = find(${a0}) = ${a}.`);
    let b = yield* findIter(view, b0, L);
    view.reset();
    view.nodeSt = { [a]: 'current', [b]: 'alt' };
    view.extra = [{ name: 'a, b', items: [a, b] }];
    yield view.snap(L.uB, `b = find(${b0}) = ${b}.`);
    if (a === b) {
      view.nodeSt = { [a]: 'visited' };
      view.focus = [a];
      yield view.snap(L.uSame, `a == b == ${a}: ya estaban en el mismo conjunto, se sale sin hacer nada.`);
      return;
    }
    view.hl = { [`1,${a}`]: 'source', [`1,${b}`]: 'source' };
    const swap = sz[a] < sz[b];
    if (swap) [a, b] = [b, a];
    view.nodeSt = { [a]: 'current', [b]: 'alt' };
    view.extra = [{ name: 'a (grande), b (pequeño)', items: [a, b] }];
    yield view.snap(
      L.uSwap,
      swap
        ? `sz[${b}] = ${sz[b]} < sz[${a}] = ${sz[a]}: se intercambian; a = ${a} es la raíz del conjunto más grande.`
        : `sz[${a}] = ${sz[a]} ≥ sz[${b}] = ${sz[b]}: no hace falta intercambiar; a = ${a} es la raíz del conjunto más grande.`,
    );
    view.parent[b] = a;
    view.hl = { [`0,${b}`]: 'updated' };
    view.edgeSt = { [`${b}-${a}`]: 'active' };
    yield view.snap(L.uLink, `parent[${b}] = ${a}: la raíz del conjunto pequeño se cuelga de la del grande, así que la profundidad de sus elementos crece en 1 y su conjunto se duplica o más.`);
    sz[a] += sz[b];
    view.hl = { [`1,${a}`]: 'updated' };
    yield view.snap(L.uSize, `sz[${a}] += sz[${b}]: ahora vale ${sz[a]}.`);
  },
  find: (view, x) => findIter(view, x, L),
  *same(view, a0, b0) {
    const a = yield* findIter(view, a0, L);
    view.reset();
    const b = yield* findIter(view, b0, L);
    view.reset();
    view.nodeSt = { [a]: a === b ? 'visited' : 'current', [b]: a === b ? 'visited' : 'alt' };
    view.focus = [a, b];
    view.extra = [{ name: 'Respuesta', items: [a === b ? 'true' : 'false'] }];
    yield view.snap(L.sSame, `find(${a0}) = ${a} y find(${b0}) = ${b}: ${a === b ? 'misma raíz, mismo conjunto' : 'raíces distintas, conjuntos distintos'}.`);
  },
};

export function* dsuBySize(graph: Graph, _start: number): Generator<Step, void, undefined> {
  yield* runDsu(new DsuView(graph.dsuSize ?? 0, 'size'), graph, impl);
}
