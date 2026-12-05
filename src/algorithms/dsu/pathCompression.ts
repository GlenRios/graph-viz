import type { Graph, Step } from '../../engine/types';
import { parseCode } from '../bst/treeCommon';
import { DsuView, runDsu } from './dsuCommon';
import type { DsuImpl } from './dsuCommon';

const parsed = parseCode(String.raw`int parent[N], rnk[N];

void make_set(int v) { parent[v] = v; rnk[v] = 0; }§mk

int find(int x) {§fSig
  if (parent[x] != x)
    parent[x] = find(parent[x]);§fComp
  return parent[x];§fRet
}

void unite(int a, int b) {§uSig
  a = find(a);§uA
  b = find(b);§uB
  if (a == b) return;§uSame
  if (rnk[a] < rnk[b]) swap(a, b);§uSwap
  parent[b] = a;§uLink
  if (rnk[a] == rnk[b]) rnk[a]++;§uRank
}

bool same(int a, int b) { return find(a) == find(b); }§sSame`);

/** Código mostrado; los pasos de la animación se enlazan a él por etiqueta (ver parseCode). */
export const dsuPathCompressionCode = parsed.code;
const L = parsed.L;

/** `find` recursivo con compresión: baja hasta la raíz y, al volver, cuelga cada nodo directamente de ella. */
function* findRec(view: DsuView, x0: number): Generator<Step, number, undefined> {
  const stack: number[] = [];
  const paint = (cur: number) => {
    // stack[0..cur-1] siguen esperando (frontera), stack[cur] es el actual y stack[cur+1..] ya se han comprimido.
    view.nodeSt = {};
    view.edgeSt = {};
    for (let i = 0; i < stack.length; i++) {
      view.nodeSt[stack[i]] = i > cur ? 'visited' : i === cur ? 'current' : 'frontier';
      if (i > 0) view.edgeSt[`${stack[i - 1]}-${stack[i]}`] = 'active';
    }
  };
  function* go(x: number): Generator<Step, number, undefined> {
    stack.push(x);
    const idx = stack.length - 1;
    paint(idx);
    view.hl = {};
    view.extra = [{ name: 'llamadas', items: [...stack] }];
    yield view.snap(L.fSig, idx === 0 ? `find(${x}): se llama a find sobre ${x}.` : `find(${x}): llamada recursiva sobre el padre.`);
    if (view.parent[x] === x) {
      view.nodeSt[x] = 'current';
      view.focus = [x];
      yield view.snap(L.fRet, `parent[${x}] == ${x}: ${x} es la raíz, y find devuelve ${x}.`);
      return x;
    }
    const r = yield* go(view.parent[x]);
    const old = view.parent[x];
    view.parent[x] = r;
    paint(idx);
    view.hl = { [`0,${x}`]: 'updated' };
    view.focus = [r];
    view.edgeSt = {};
    if (old !== r) view.edgeSt[`${x}-${r}`] = 'active';
    yield view.snap(
      L.fComp,
      old === r
        ? `parent[${x}] = find(${old}) = ${r}: ${x} ya colgaba de la raíz, no cambia nada.`
        : `parent[${x}] = find(${old}) = ${r}: ${x} se cuelga directamente de la raíz ${r} (antes colgaba de ${old}).`,
    );
    stack.pop();
    return r;
  }
  return yield* go(x0);
}

const impl: DsuImpl = {
  mk: L.mk,
  mkNote: 'make_set(v) para cada v: parent[v] = v y rnk[v] = 0. Cada elemento es una raíz de rango 0.',
  *unite(view, a0, b0) {
    const rnk = view.aux!;
    view.nodeSt = { [a0]: 'current', [b0]: 'alt' };
    yield view.snap(L.uSig, `unite(${a0}, ${b0}): hay que juntar el conjunto de ${a0} con el de ${b0}.`);
    let a = yield* findRec(view, a0);
    view.reset();
    view.nodeSt = { [a]: 'current', [b0]: 'alt' };
    view.extra = [{ name: 'a, b', items: [a, b0] }];
    yield view.snap(L.uA, `a = find(${a0}) = ${a}.`);
    let b = yield* findRec(view, b0);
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
    const swap = rnk[a] < rnk[b];
    if (swap) [a, b] = [b, a];
    view.nodeSt = { [a]: 'current', [b]: 'alt' };
    view.extra = [{ name: 'a (mayor rango), b', items: [a, b] }];
    yield view.snap(
      L.uSwap,
      swap
        ? `rnk[${b}] = ${rnk[b]} < rnk[${a}] = ${rnk[a]}: se intercambian; a = ${a} es la raíz de mayor rango.`
        : `rnk[${a}] = ${rnk[a]} ≥ rnk[${b}] = ${rnk[b]}: no hace falta intercambiar; a = ${a} es la raíz de mayor rango.`,
    );
    view.parent[b] = a;
    view.hl = { [`0,${b}`]: 'updated' };
    view.edgeSt = { [`${b}-${a}`]: 'active' };
    yield view.snap(L.uLink, `parent[${b}] = ${a}: la raíz de menor rango se cuelga de la de mayor rango.`);
    if (rnk[a] === rnk[b]) {
      rnk[a]++;
      view.hl = { [`1,${a}`]: 'updated' };
      yield view.snap(L.uRank, `rnk[${a}] == rnk[${b}] (= ${rnk[b]}): el rango de la nueva raíz sube a ${rnk[a]}. El rango solo sube cuando se unen dos árboles de rango igual.`);
    } else {
      view.hl = { [`1,${a}`]: 'source', [`1,${b}`]: 'source' };
      yield view.snap(L.uRank, `rnk[${a}] = ${rnk[a]} ≠ rnk[${b}] = ${rnk[b]}: el rango de ${a} no cambia, porque el árbol de ${b} es de menor rango.`);
    }
  },
  *find(view, x) {
    const r = yield* findRec(view, x);
    view.focus = [r];
    view.hl = {};
    view.nodeSt = { [r]: 'visited' };
    view.edgeSt = {};
    view.extra = [{ name: 'raíz', items: [r] }];
    yield view.snap(L.fRet, `find(${x}) devuelve ${r}. Todos los nodos del camino cuelgan ahora de ${r}, así que la próxima búsqueda sobre cualquiera de ellos hará un solo paso.`);
    return r;
  },
  *same(view, a0, b0) {
    const a = yield* findRec(view, a0);
    view.reset();
    const b = yield* findRec(view, b0);
    view.reset();
    view.nodeSt = { [a]: a === b ? 'visited' : 'current', [b]: a === b ? 'visited' : 'alt' };
    view.focus = [a, b];
    view.extra = [{ name: 'Respuesta', items: [a === b ? 'true' : 'false'] }];
    yield view.snap(L.sSame, `find(${a0}) = ${a} y find(${b0}) = ${b}: ${a === b ? 'misma raíz, mismo conjunto' : 'raíces distintas, conjuntos distintos'}.`);
  },
};

export function* dsuPathCompression(graph: Graph, _start: number): Generator<Step, void, undefined> {
  yield* runDsu(new DsuView(graph.dsuSize ?? 0, 'rank'), graph, impl);
}
