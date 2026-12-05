import { edgeKey } from '../../engine/graphUtils';
import type { CellRole, EdgeState, Graph, NodeState, Step } from '../../engine/types';
import { layoutForest } from '../strings/layout';
import type { LNode } from '../strings/layout';

/** Bosque de padres → grafo dibujado (flechas del hijo al padre). */
export function forestGraph(parent: number[]): Graph {
  const n = parent.length;
  const nodes: LNode[] = parent.map((_, i) => ({ uid: i, text: String(i), kids: [] }));
  const roots: LNode[] = [];
  for (let i = 0; i < n; i++) {
    if (parent[i] === i) roots.push(nodes[i]);
    else nodes[parent[i]].kids.push({ label: '', node: nodes[i] });
  }
  return layoutForest(roots);
}

/** Clave de la arista hijo → padre del grafo dibujado. */
export const pk = (child: number, par: number): string => edgeKey(child, par, true);

export type Aux = 'size' | 'rank' | null;

/** Estado visible de un DSU durante la animación y constructor de pasos. */
export class DsuView {
  parent: number[];
  aux: number[] | null;
  opLabel = '–';
  extra: { name: string; items: (number | string)[] }[] = [];
  hl: Record<string, CellRole> = {};
  nodeSt: Record<number, NodeState> = {};
  edgeSt: Record<string, EdgeState> = {};
  focus: number[] = [];

  readonly n: number;
  readonly auxName: Aux;

  constructor(n: number, auxName: Aux) {
    this.n = n;
    this.auxName = auxName;
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.aux = auxName === null ? null : new Array<number>(n).fill(auxName === 'size' ? 1 : 0);
  }

  reset() {
    this.hl = {};
    this.nodeSt = {};
    this.edgeSt = {};
    this.focus = [];
  }

  /** Pinta un camino de nodos (de abajo arriba): el último es el actual y el resto, la frontera. */
  paintPath(path: number[], doneFrom = path.length) {
    this.nodeSt = {};
    this.edgeSt = {};
    for (let i = 0; i < path.length; i++) {
      this.nodeSt[path[i]] = i >= doneFrom ? 'visited' : i === doneFrom - 1 ? 'current' : 'frontier';
      if (i > 0) this.edgeSt[pk(path[i - 1], path[i])] = 'active';
    }
  }

  snap(line: number, note: string): Step {
    const labels: Record<number, string> = {};
    if (this.aux !== null) {
      for (let i = 0; i < this.n; i++) {
        if (this.auxName === 'size') {
          if (this.parent[i] === i) labels[i] = `s=${this.aux[i]}`;
        } else labels[i] = `r=${this.aux[i]}`;
      }
    }
    return {
      line,
      note,
      nodeStates: { ...this.nodeSt },
      edgeStates: { ...this.edgeSt },
      nodeLabels: labels,
      focus: [...this.focus],
      structures: [{ name: 'Operación', items: [this.opLabel] }, ...this.extra],
      graph: forestGraph(this.parent),
      table: {
        title: this.auxName === null ? 'parent[v]' : this.auxName === 'size' ? 'parent[v] y sz[v] (el tamaño solo vale en las raíces)' : 'parent[v] y rnk[v]',
        rowLabels: this.aux === null ? ['parent'] : ['parent', this.auxName === 'size' ? 'sz' : 'rnk'],
        colLabels: Array.from({ length: this.n }, (_, i) => String(i)),
        cells: this.aux === null ? [this.parent.map(String)] : [this.parent.map(String), this.aux.map(String)],
        highlights: { ...this.hl },
      },
    };
  }
}

/** Raíz de x en un vector de padres (para comprobar). */
export function rootOf(parent: number[], x: number): number {
  while (parent[x] !== x) x = parent[x];
  return x;
}

/** `find` iterativo: sube de padre en padre hasta la raíz, un paso por salto. */
export function* findIter(view: DsuView, x0: number, L: Record<string, number>): Generator<Step, number, undefined> {
  let x = x0;
  const path = [x];
  view.hl = {};
  view.paintPath(path);
  view.extra = [{ name: 'camino', items: [...path] }];
  yield view.snap(L.fSig, `find(${x0}): empezamos en ${x0}${view.parent[x0] === x0 ? ', que ya es una raíz' : ''}.`);
  while (view.parent[x] !== x) {
    x = view.parent[x];
    path.push(x);
    view.paintPath(path);
    view.hl = { [`0,${path[path.length - 2]}`]: 'source' };
    view.extra = [{ name: 'camino', items: [...path] }];
    yield view.snap(L.fStep, `x = parent[${path[path.length - 2]}] = ${x}. Pasos hasta ahora: ${path.length - 1}.`);
  }
  view.paintPath(path);
  view.nodeSt[x] = 'visited';
  view.hl = {};
  view.focus = [x];
  view.extra = [{ name: 'camino', items: [...path] }, { name: 'raíz', items: [x] }];
  yield view.snap(L.fRet, `parent[${x}] == ${x}: ${x} es la raíz del conjunto de ${x0}, tras ${path.length - 1} paso${path.length - 1 === 1 ? '' : 's'}.`);
  return x;
}

/** Operaciones de una variante de DSU, cada una como generador de pasos. */
export interface DsuImpl {
  mk: number;
  mkNote: string;
  unite(view: DsuView, a: number, b: number): Generator<Step, void, undefined>;
  find(view: DsuView, x: number): Generator<Step, number, undefined>;
  same(view: DsuView, a: number, b: number): Generator<Step, void, undefined>;
}

/** Ejecuta las operaciones del grafo en orden sobre `view`. */
export function* runDsu(view: DsuView, graph: Graph, impl: DsuImpl): Generator<Step, void, undefined> {
  view.opLabel = 'make_set';
  yield view.snap(impl.mk, impl.mkNote);
  const ops = graph.dsuOps ?? [];
  for (let i = 0; i < ops.length; i++) {
    const op = ops[i];
    const name = op.kind === 'union' ? 'unite' : op.kind;
    view.opLabel = `${name}(${op.a}${op.b === undefined ? '' : `, ${op.b}`}) (${i + 1} de ${ops.length})`;
    view.reset();
    view.extra = [];
    if (op.kind === 'union') yield* impl.unite(view, op.a, op.b!);
    else if (op.kind === 'find') yield* impl.find(view, op.a);
    else yield* impl.same(view, op.a, op.b!);
  }
}
