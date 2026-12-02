import type { CellRole, EdgeState, Graph, NodeState, RangeOp, Step } from '../../engine/types';
import { parseCode } from '../bst/treeCommon';
import type { LNode } from '../strings/layout';
import { ek, layoutNary } from '../strings/layout';

const parsed = parseCode(String.raw`int n;
vector<long long> t;     // t[v] = suma del segmento que cubre el nodo v (la raíz es v = 1)

void build(int v, int l, int r, const vector<int>& a) {§bSig
  if (l == r) { t[v] = a[l]; return; }§bLeaf
  int m = (l + r) / 2;§bMid
  build(2 * v, l, m, a);§bLeft
  build(2 * v + 1, m + 1, r, a);§bRight
  t[v] = t[2 * v] + t[2 * v + 1];§bPull
}

void update(int v, int l, int r, int i, int d) {§uSig
  if (l == r) { t[v] += d; return; }§uLeaf
  int m = (l + r) / 2;§uMid
  if (i <= m) update(2 * v, l, m, i, d);§uLeft
  else update(2 * v + 1, m + 1, r, i, d);§uRight
  t[v] = t[2 * v] + t[2 * v + 1];§uPull
}

long long query(int v, int l, int r, int ql, int qr) {§qSig
  if (qr < l || r < ql) return 0;§qOut
  if (ql <= l && r <= qr) return t[v];§qIn
  int m = (l + r) / 2;§qMid
  return query(2 * v, l, m, ql, qr)§qLeft
       + query(2 * v + 1, m + 1, r, ql, qr);§qRight
}`);

/** Código mostrado; los pasos de la animación se enlazan a él por etiqueta (ver parseCode). */
export const segmentTreeCode = parsed.code;
const L = parsed.L;

const rangeText = (l: number, r: number) => (l === r ? String(l) : `${l}–${r}`);

export function* segmentTree(graph: Graph): Generator<Step, void, undefined> {
  const a = [...(graph.array ?? [])];
  const n = a.length;
  const ops: RangeOp[] = graph.rangeOps ?? [];
  const t = new Map<number, number>();
  /** Nodos de las llamadas recursivas en curso: (v, l, r). */
  let stack: { v: number; l: number; r: number }[] = [];
  let opLabel = '–';
  let extra: { name: string; items: (number | string)[] }[] = [];
  let hl: Record<string, CellRole> = {};

  const toL = (v: number, l: number, r: number): LNode => {
    if (l === r) return { uid: v, text: t.has(v) ? String(t.get(v)) : '·', kids: [] };
    const m = (l + r) >> 1;
    return {
      uid: v,
      text: t.has(v) ? String(t.get(v)) : '·',
      kids: [
        { label: '', node: toL(2 * v, l, m) },
        { label: '', node: toL(2 * v + 1, m + 1, r) },
      ],
    };
  };
  const ranges = new Map<number, string>();
  const fillRanges = (v: number, l: number, r: number) => {
    ranges.set(v, rangeText(l, r));
    if (l === r) return;
    const m = (l + r) >> 1;
    fillRanges(2 * v, l, m);
    fillRanges(2 * v + 1, m + 1, r);
  };
  if (n > 0) fillRanges(1, 0, n - 1);

  const snap = (line: number, note: string, ex: { states?: Record<number, NodeState>; edges?: Record<string, EdgeState> } = {}): Step => {
    const g = n > 0 ? layoutNary(toL(1, 0, n - 1)).graph : { directed: false, nodes: [], edges: [] };
    const nodeStates: Record<number, NodeState> = {};
    const edgeStates: Record<string, EdgeState> = {};
    stack.forEach((s, i) => {
      nodeStates[s.v] = i === stack.length - 1 ? 'current' : 'frontier';
      if (i > 0) edgeStates[ek(stack[i - 1].v, s.v)] = 'active';
    });
    Object.assign(nodeStates, ex.states ?? {});
    Object.assign(edgeStates, ex.edges ?? {});
    const nodeLabels: Record<number, string> = {};
    for (const [v, txt] of ranges) nodeLabels[v] = txt;
    return {
      line,
      note,
      graph: g,
      nodeStates,
      edgeStates,
      nodeLabels,
      structures: [{ name: 'Operación', items: [opLabel] }, ...extra],
      table: {
        title: 'Arreglo a (índices desde 0)',
        rowLabels: ['a'],
        colLabels: a.map((_, i) => String(i)),
        cells: [a.map(String)],
        highlights: hl,
      },
    };
  };

  function* build(v: number, l: number, r: number): Generator<Step, void> {
    stack.push({ v, l, r });
    yield snap(L.bSig, `build(v=${v}, [${l}, ${r}]): este nodo cubrirá el segmento ${rangeText(l, r)}.`);
    if (l === r) {
      t.set(v, a[l]);
      yield snap(L.bLeaf, `Segmento de un solo elemento: t[${v}] = a[${l}] = ${a[l]}.`, { states: { [v]: 'visited' } });
      stack.pop();
      return;
    }
    const m = (l + r) >> 1;
    yield snap(L.bMid, `Punto medio m = ⌊(${l} + ${r}) / 2⌋ = ${m}: hijo izquierdo [${l}, ${m}], hijo derecho [${m + 1}, ${r}].`);
    yield snap(L.bLeft, `Construimos el hijo izquierdo, nodo ${2 * v}.`);
    yield* build(2 * v, l, m);
    yield snap(L.bRight, `Construimos el hijo derecho, nodo ${2 * v + 1}.`);
    yield* build(2 * v + 1, m + 1, r);
    t.set(v, t.get(2 * v)! + t.get(2 * v + 1)!);
    yield snap(L.bPull, `t[${v}] = t[${2 * v}] + t[${2 * v + 1}] = ${t.get(2 * v)} + ${t.get(2 * v + 1)} = ${t.get(v)}.`, { states: { [v]: 'visited' } });
    stack.pop();
  }

  function* update(v: number, l: number, r: number, i: number, d: number): Generator<Step, void> {
    stack.push({ v, l, r });
    yield snap(L.uSig, `update(v=${v}, [${l}, ${r}], i=${i}, d=${d}): ¿en qué hijo está la posición ${i}?`);
    if (l === r) {
      t.set(v, t.get(v)! + d);
      a[l] += d;
      yield snap(L.uLeaf, `Hoja de la posición ${i}: t[${v}] += ${d}, ahora vale ${t.get(v)}.`, { states: { [v]: 'visited' } });
      stack.pop();
      return;
    }
    const m = (l + r) >> 1;
    yield snap(L.uMid, `m = ${m}.`);
    if (i <= m) {
      yield snap(L.uLeft, `${i} ≤ ${m}: la posición está en el hijo izquierdo [${l}, ${m}].`);
      yield* update(2 * v, l, m, i, d);
    } else {
      yield snap(L.uRight, `${i} > ${m}: la posición está en el hijo derecho [${m + 1}, ${r}].`);
      yield* update(2 * v + 1, m + 1, r, i, d);
    }
    const before = t.get(v)!;
    t.set(v, t.get(2 * v)! + t.get(2 * v + 1)!);
    yield snap(L.uPull, `Al volver recalculamos t[${v}] = t[${2 * v}] + t[${2 * v + 1}] = ${t.get(2 * v)} + ${t.get(2 * v + 1)} = ${t.get(v)} (antes ${before}).`, {
      states: { [v]: 'visited' },
    });
    stack.pop();
  }

  const used: number[] = [];
  function* query(v: number, l: number, r: number, ql: number, qr: number): Generator<Step, number> {
    stack.push({ v, l, r });
    yield snap(L.qSig, `query(v=${v}, [${l}, ${r}], ql=${ql}, qr=${qr}).`);
    if (qr < l || r < ql) {
      yield snap(L.qOut, `El segmento [${l}, ${r}] no toca [${ql}, ${qr}]: no aporta nada, devuelve 0.`, { states: { [v]: 'discarded' } });
      stack.pop();
      return 0;
    }
    if (ql <= l && r <= qr) {
      used.push(t.get(v)!);
      extra = [{ name: 'Nodos que aportan', items: [...used] }];
      yield snap(L.qIn, `El segmento [${l}, ${r}] está dentro de [${ql}, ${qr}]: devuelve t[${v}] = ${t.get(v)} sin bajar más.`, { states: { [v]: 'visited' } });
      stack.pop();
      return t.get(v)!;
    }
    const m = (l + r) >> 1;
    yield snap(L.qMid, `[${l}, ${r}] cruza el borde de [${ql}, ${qr}]: hay que bajar. m = ${m}.`);
    yield snap(L.qLeft, `Consultamos el hijo izquierdo [${l}, ${m}].`);
    const x = yield* query(2 * v, l, m, ql, qr);
    yield snap(L.qRight, `Consultamos el hijo derecho [${m + 1}, ${r}]. El izquierdo aportó ${x}.`);
    const y = yield* query(2 * v + 1, m + 1, r, ql, qr);
    yield snap(L.qRight, `Devuelve ${x} + ${y} = ${x + y}.`);
    stack.pop();
    return x + y;
  }

  yield snap(L.bSig, n === 0 ? 'Arreglo vacío.' : `Construimos el árbol de segmentos sobre a[0..${n - 1}], empezando por la raíz (nodo 1, segmento [0, ${n - 1}]).`);
  opLabel = 'build';
  if (n > 0) yield* build(1, 0, n - 1);
  stack = [];
  yield snap(L.bPull, `Árbol construido: cada nodo guarda la suma de su segmento (la raíz, la de todo el arreglo: ${t.get(1)}).`);
  for (let k = 0; k < ops.length; k++) {
    const op = ops[k];
    stack = [];
    extra = [];
    hl = {};
    if (op.kind === 'update') {
      opLabel = `update(${op.l}, ${op.value! >= 0 ? '+' : ''}${op.value}) (${k + 1} de ${ops.length})`;
      hl = { [`0,${op.l}`]: 'updated' };
      yield snap(L.uSig, `${opLabel}: sumamos ${op.value} a a[${op.l}] y actualizamos los nodos del camino de la raíz a su hoja.`);
      yield* update(1, 0, n - 1, op.l, op.value!);
      stack = [];
      yield snap(L.uPull, `Actualización terminada: a[${op.l}] = ${a[op.l]}. Solo cambiaron los nodos del camino (uno por nivel).`);
    } else {
      const r = op.r!;
      opLabel = `query(${op.l}, ${r}) (${k + 1} de ${ops.length})`;
      for (let i = op.l; i <= r; i++) hl[`0,${i}`] = 'active';
      used.length = 0;
      yield snap(L.qSig, `${opLabel}: suma de a[${op.l}..${r}].`);
      const res = yield* query(1, 0, n - 1, op.l, r);
      stack = [];
      extra = [{ name: 'Nodos que aportan', items: [...used] }, { name: 'Resultado', items: [res] }];
      yield snap(L.qRight, `Resultado: ${res}, la suma de los ${used.length} nodos que cubren [${op.l}, ${r}] sin solaparse.`);
    }
  }
}
