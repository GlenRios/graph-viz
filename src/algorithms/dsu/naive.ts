import type { Graph, Step } from '../../engine/types';
import { parseCode } from '../bst/treeCommon';
import { DsuView, findIter, runDsu } from './dsuCommon';
import type { DsuImpl } from './dsuCommon';

const parsed = parseCode(String.raw`int parent[N];

void make_set(int v) { parent[v] = v; }§mk

int find(int x) {§fSig
  while (parent[x] != x)
    x = parent[x];§fStep
  return x;§fRet
}

void unite(int a, int b) {§uSig
  a = find(a);§uA
  b = find(b);§uB
  if (a != b)§uCmp
    parent[a] = b;§uLink
}

bool same(int a, int b) { return find(a) == find(b); }§sSame`);

/** Código mostrado; los pasos de la animación se enlazan a él por etiqueta (ver parseCode). */
export const dsuNaiveCode = parsed.code;
const L = parsed.L;

const impl: DsuImpl = {
  mk: L.mk,
  mkNote: 'make_set(v) para cada v: parent[v] = v. Cada elemento es una raíz, es decir, su propio conjunto.',
  *unite(view, a0, b0) {
    view.nodeSt = { [a0]: 'current', [b0]: 'alt' };
    yield view.snap(L.uSig, `unite(${a0}, ${b0}): hay que juntar el conjunto de ${a0} con el de ${b0}.`);
    const a = yield* findIter(view, a0, L);
    view.reset();
    view.nodeSt = { [a]: 'current', [b0]: 'alt' };
    view.extra = [{ name: 'a, b', items: [a, b0] }];
    yield view.snap(L.uA, `a = find(${a0}) = ${a}.`);
    const b = yield* findIter(view, b0, L);
    view.reset();
    view.nodeSt = { [a]: 'current', [b]: 'alt' };
    view.extra = [{ name: 'a, b', items: [a, b] }];
    yield view.snap(L.uB, `b = find(${b0}) = ${b}.`);
    if (a === b) {
      view.nodeSt = { [a]: 'visited' };
      view.focus = [a];
      yield view.snap(L.uCmp, `a == b == ${a}: ya estaban en el mismo conjunto, no se hace nada.`);
      return;
    }
    view.parent[a] = b;
    view.hl = { [`0,${a}`]: 'updated' };
    view.nodeSt = { [a]: 'current', [b]: 'alt' };
    view.edgeSt = { [`${a}-${b}`]: 'active' };
    view.extra = [];
    yield view.snap(L.uLink, `parent[${a}] = ${b}: la raíz ${a} se cuelga de ${b}. Ahora los dos conjuntos tienen la raíz ${b}.`);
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

export function* dsuNaive(graph: Graph, _start: number): Generator<Step, void, undefined> {
  yield* runDsu(new DsuView(graph.dsuSize ?? 0, null), graph, impl);
}
