import type { CellRole, EdgeState, Graph, GraphEdge, GraphNode, NodeState, RangeOp, Step } from '../../engine/types';
import { parseCode } from '../bst/treeCommon';
import { ek } from '../strings/layout';

const parsed = parseCode(String.raw`int n;
vector<long long> bit;   // bit[i] = suma de a[i - lowbit(i) + 1 .. i], con índices desde 1

void build(const vector<int>& a) {§bSig
  for (int i = 1; i <= n; i++) {§bFor
    bit[i] += a[i];§bAdd
    int j = i + (i & -i);§bJ
    if (j <= n) bit[j] += bit[i];§bPush
  }
}

void update(int i, int d) {§uSig
  for (; i <= n; i += i & -i)§uFor
    bit[i] += d;§uAdd
}

long long prefix(int i) {§pSig
  long long s = 0;§pInit
  for (; i > 0; i -= i & -i)§pFor
    s += bit[i];§pAdd
  return s;§pRet
}

long long query(int l, int r) {  // suma de a[l..r]
  return prefix(r) - prefix(l - 1);§qRet
}`);

/** Código mostrado; los pasos de la animación se enlazan a él por etiqueta (ver parseCode). */
export const fenwickCode = parsed.code;
const L = parsed.L;

const low = (i: number) => i & -i;

export function* fenwick(graph: Graph): Generator<Step, void, undefined> {
  const a = [0, ...(graph.array ?? [])];
  const n = a.length - 1;
  const ops: RangeOp[] = graph.rangeOps ?? [];
  const bit: number[] = new Array(n + 1).fill(0);
  let opLabel = '–';
  let extra: { name: string; items: (number | string)[] }[] = [];
  let hl: Record<string, CellRole> = {};
  let nodeSt: Record<number, NodeState> = {};
  let edgeSt: Record<string, EdgeState> = {};

  // La forma del árbol es fija: el padre de i es i + lowbit(i).
  const parent = (i: number) => (i + low(i) <= n ? i + low(i) : 0);
  const depth: number[] = new Array(n + 1).fill(0);
  for (let i = n; i >= 1; i--) depth[i] = parent(i) === 0 ? 0 : depth[parent(i)] + 1;
  const maxDepth = Math.max(0, ...depth);
  const dx = n > 1 ? Math.min(64, 520 / (n - 1)) : 0;
  const x0 = 300 - (dx * (n - 1)) / 2;
  const dy = Math.min(75, 300 / Math.max(1, maxDepth));
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  for (let i = 1; i <= n; i++) {
    nodes.push({ id: i, x: x0 + (i - 1) * dx, y: 45 + depth[i] * dy });
    if (parent(i) !== 0) edges.push({ from: i, to: parent(i) });
  }

  const snap = (line: number, note: string, ex: { states?: Record<number, NodeState> } = {}): Step => ({
    line,
    note,
    graph: { directed: false, nodes: nodes.map((nd) => ({ ...nd, label: String(bit[nd.id]) })), edges },
    nodeStates: { ...nodeSt, ...(ex.states ?? {}) },
    edgeStates: edgeSt,
    nodeLabels: Object.fromEntries(
      nodes.map((nd) => [nd.id, low(nd.id) === 1 ? String(nd.id) : `${nd.id - low(nd.id) + 1}–${nd.id}`]),
    ),
    structures: [{ name: 'Operación', items: [opLabel] }, ...extra],
    table: {
      title: 'Arreglo a y árbol bit (índices desde 1)',
      rowLabels: ['a', 'bit'],
      colLabels: nodes.map((nd) => String(nd.id)),
      cells: [a.slice(1).map(String), bit.slice(1).map(String)],
      highlights: hl,
    },
  });
  const bin = (i: number) => `${i} = ${i.toString(2)}₂`;

  function* update(i0: number, d: number): Generator<Step, void> {
    let i = i0;
    nodeSt = {};
    edgeSt = {};
    yield snap(L.uSig, `update(${i0}, ${d}): hay que sumar ${d} a todos los bit[j] cuyo segmento contiene la posición ${i0}.`);
    while (i <= n) {
      extra = [{ name: 'i', items: [bin(i)] }, { name: 'lowbit(i)', items: [low(i)] }];
      nodeSt[i] = 'current';
      yield snap(L.uFor, `i = ${i} ≤ ${n}: bit[${i}] cubre la posición ${i0}.`);
      bit[i] += d;
      hl = { [`1,${i - 1}`]: 'updated', ...(i === i0 ? { [`0,${i - 1}`]: 'updated' } : {}) };
      nodeSt[i] = 'visited';
      yield snap(L.uAdd, `bit[${i}] += ${d} → ${bit[i]}.`, { states: { [i]: 'visited' } });
      const p = i + low(i);
      if (p <= n) edgeSt[ek(i, p)] = 'active';
      i = p;
      if (i <= n) nodeSt[i] = 'frontier';
    }
    extra = [{ name: 'i', items: [`${i} > ${n}: fin`] }];
    yield snap(L.uFor, `i = ${i} > ${n}: no quedan nodos que actualizar. Se tocaron solo los nodos del camino hacia la raíz.`);
  }

  function* prefix(i0: number, mark: NodeState, what: string): Generator<Step, number> {
    let i = i0;
    let s = 0;
    yield snap(L.pSig, `prefix(${i0}): suma de a[1..${i0}] ${what}.`);
    yield snap(L.pInit, 's = 0.');
    const parts: number[] = [];
    while (i > 0) {
      extra = [{ name: 'i', items: [bin(i)] }, { name: 'lowbit(i)', items: [low(i)] }, { name: 'Suma parcial', items: [s] }];
      nodeSt[i] = 'current';
      yield snap(L.pFor, `i = ${i} > 0: bit[${i}] cubre a[${i - low(i) + 1}..${i}].`);
      s += bit[i];
      parts.push(bit[i]);
      nodeSt[i] = mark;
      extra = [{ name: 'i', items: [bin(i)] }, { name: 'lowbit(i)', items: [low(i)] }, { name: 'Suma parcial', items: [s] }];
      yield snap(L.pAdd, `s += bit[${i}] = ${bit[i]} → s = ${s}. Quitando lowbit(${i}) = ${low(i)} saltamos a i = ${i - low(i)}.`);
      i -= low(i);
    }
    extra = [{ name: 'Suma parcial', items: [s] }];
    yield snap(L.pRet, `i = 0: devuelve s = ${s}${parts.length > 0 ? ` (${parts.join(' + ')})` : ''}.`);
    return s;
  }

  yield snap(L.bSig, n === 0 ? 'Arreglo vacío.' : `Construimos bit en O(n): cada posición i suma su valor y pasa su total a su padre i + lowbit(i).`);
  opLabel = 'build';
  for (let i = 1; i <= n; i++) {
    nodeSt = { [i]: 'current' };
    edgeSt = {};
    yield snap(L.bFor, `i = ${i}.`);
    bit[i] += a[i];
    hl = { [`0,${i - 1}`]: 'active', [`1,${i - 1}`]: 'updated' };
    yield snap(L.bAdd, `bit[${i}] += a[${i}] = ${a[i]} → ${bit[i]}.`);
    const j = i + low(i);
    yield snap(L.bJ, `j = ${i} + lowbit(${i}) = ${i} + ${low(i)} = ${j}: el padre de ${i}.`);
    if (j <= n) {
      bit[j] += bit[i];
      hl = { [`1,${i - 1}`]: 'source', [`1,${j - 1}`]: 'updated' };
      edgeSt = { [ek(i, j)]: 'active' };
      nodeSt = { [i]: 'visited', [j]: 'current' };
      yield snap(L.bPush, `j ≤ ${n}: bit[${j}] += bit[${i}] = ${bit[i]} → ${bit[j]}.`);
    } else {
      yield snap(L.bPush, `j = ${j} > ${n}: ${i} es una raíz, no hay padre.`);
    }
  }
  nodeSt = {};
  edgeSt = {};
  hl = {};
  yield snap(L.bPush, 'Construcción terminada: bit[i] guarda la suma de las lowbit(i) posiciones que terminan en i.');

  for (let k = 0; k < ops.length; k++) {
    const op = ops[k];
    nodeSt = {};
    edgeSt = {};
    hl = {};
    extra = [];
    if (op.kind === 'update') {
      opLabel = `update(${op.l}, ${op.value! >= 0 ? '+' : ''}${op.value}) (${k + 1} de ${ops.length})`;
      a[op.l] += op.value!;
      yield* update(op.l, op.value!);
      hl = {};
      nodeSt = {};
      edgeSt = {};
      extra = [];
      yield snap(L.uFor, `Actualización terminada: a[${op.l}] = ${a[op.l]}.`);
    } else {
      const r = op.r!;
      opLabel = `query(${op.l}, ${r}) (${k + 1} de ${ops.length})`;
      for (let i = op.l; i <= r; i++) hl[`0,${i - 1}`] = 'active';
      yield snap(L.qRet, `${opLabel}: suma de a[${op.l}..${r}] = prefix(${r}) − prefix(${op.l - 1}).`);
      const hi = yield* prefix(r, 'visited', 'y se SUMA');
      const keep = { ...nodeSt };
      nodeSt = { ...keep };
      const lo = yield* prefix(op.l - 1, 'discarded', 'y se RESTA');
      extra = [{ name: 'prefix(r) − prefix(l−1)', items: [`${hi} − ${lo}`] }, { name: 'Resultado', items: [hi - lo] }];
      nodeSt = { ...nodeSt };
      yield snap(L.qRet, `Resultado: ${hi} − ${lo} = ${hi - lo}.`);
    }
  }
}
