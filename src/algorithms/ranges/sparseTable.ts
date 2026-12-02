import type { CellRole, Graph, GraphEdge, GraphNode, NodeState, RangeOp, Step } from '../../engine/types';
import { parseCode } from '../bst/treeCommon';

const parsed = parseCode(String.raw`int n;
int sp[K][N];            // sp[k][i] = mínimo de a[i .. i + 2^k - 1]
int lg[N + 1];           // lg[x] = ⌊log2 x⌋

void build(const vector<int>& a) {§bSig
  for (int i = 0; i < n; i++) sp[0][i] = a[i];§bBase
  for (int k = 1; (1 << k) <= n; k++)§bK
    for (int i = 0; i + (1 << k) <= n; i++)§bI
      sp[k][i] = min(sp[k - 1][i], sp[k - 1][i + (1 << (k - 1))]);§bCell
}

int query(int l, int r) {  // mínimo de a[l..r]
  int k = lg[r - l + 1];§qK
  return min(sp[k][l], sp[k][r - (1 << k) + 1]);§qRet
}`);

/** Código mostrado; los pasos de la animación se enlazan a él por etiqueta (ver parseCode). */
export const sparseTableCode = parsed.code;
const L = parsed.L;

export function* sparseTable(graph: Graph): Generator<Step, void, undefined> {
  const a = [...(graph.array ?? [])];
  const n = a.length;
  const ops: RangeOp[] = graph.rangeOps ?? [];
  const K = n > 0 ? Math.floor(Math.log2(n)) + 1 : 0;
  const sp: (number | null)[][] = Array.from({ length: K }, () => new Array(n).fill(null));
  let opLabel = '–';
  let extra: { name: string; items: (number | string)[] }[] = [];
  let hl: Record<string, CellRole> = {};
  let nodeSt: Record<number, NodeState> = {};

  const dx = n > 1 ? Math.min(64, 520 / (n - 1)) : 0;
  const x0 = 300 - (dx * (n - 1)) / 2;
  const nodes: GraphNode[] = a.map((v, i) => ({ id: i, x: x0 + i * dx, y: 180, label: String(v) }));
  const edges: GraphEdge[] = [];
  for (let i = 0; i + 1 < n; i++) edges.push({ from: i, to: i + 1 });

  const snap = (line: number, note: string): Step => ({
    line,
    note,
    graph: { directed: false, nodes, edges },
    nodeStates: nodeSt,
    edgeStates: {},
    nodeLabels: Object.fromEntries(a.map((_, i) => [i, String(i)])),
    structures: [{ name: 'Operación', items: [opLabel] }, ...extra],
    table: {
      title: 'sp[k][i] = mínimo de a[i .. i + 2^k − 1]',
      rowLabels: Array.from({ length: K }, (_, k) => `k=${k} (long. ${1 << k})`),
      colLabels: a.map((_, i) => String(i)),
      cells: sp.map((row) => row.map((v) => (v === null ? '' : String(v)))),
      highlights: hl,
    },
  });

  yield snap(L.bSig, n === 0 ? 'Arreglo vacío.' : `Construimos la tabla: la fila k guarda el mínimo de cada bloque de ${'2^k'} elementos. Hay ⌊log₂ ${n}⌋ + 1 = ${K} filas.`);
  opLabel = 'build';
  for (let i = 0; i < n; i++) sp[0][i] = a[i];
  hl = {};
  for (let i = 0; i < n; i++) hl[`0,${i}`] = 'updated';
  yield snap(L.bBase, 'Fila 0: bloques de un elemento, el mínimo de cada uno es el propio a[i].');
  hl = {};
  for (let k = 1; (1 << k) <= n; k++) {
    extra = [{ name: 'k', items: [`${k} (bloques de ${1 << k})`] }];
    yield snap(L.bK, `k = ${k}: bloques de ${1 << k} elementos, cada uno es la unión de dos bloques consecutivos de ${1 << (k - 1)} de la fila ${k - 1}.`);
    for (let i = 0; i + (1 << k) <= n; i++) {
      yield snap(L.bI, `i = ${i}: el bloque [${i}, ${i + (1 << k) - 1}] cabe en el arreglo.`);
      const x = sp[k - 1][i]!;
      const y = sp[k - 1][i + (1 << (k - 1))]!;
      sp[k][i] = Math.min(x, y);
      hl = { [`${k - 1},${i}`]: 'source', [`${k - 1},${i + (1 << (k - 1))}`]: 'source', [`${k},${i}`]: 'updated' };
      nodeSt = {};
      for (let j = i; j < i + (1 << (k - 1)); j++) nodeSt[j] = 'current';
      for (let j = i + (1 << (k - 1)); j < i + (1 << k); j++) nodeSt[j] = 'alt';
      yield snap(L.bCell, `sp[${k}][${i}] = min(sp[${k - 1}][${i}], sp[${k - 1}][${i + (1 << (k - 1))}]) = min(${x}, ${y}) = ${sp[k][i]}.`);
    }
    hl = {};
    nodeSt = {};
  }
  hl = {};
  nodeSt = {};
  extra = [];
  yield snap(L.bCell, `Tabla construida: ${K} filas por ≤ ${n} columnas, O(n log n) celdas. Cada una se calculó en O(1) a partir de dos de la fila anterior.`);

  for (let t = 0; t < ops.length; t++) {
    const op = ops[t];
    const l = op.l;
    const r = op.r!;
    opLabel = `query(${l}, ${r}) (${t + 1} de ${ops.length})`;
    hl = {};
    nodeSt = {};
    extra = [];
    const len = r - l + 1;
    const k = Math.floor(Math.log2(len));
    for (let j = l; j <= r; j++) nodeSt[j] = 'discarded';
    yield snap(L.qK, `${opLabel}: la longitud es ${len}; sea k = lg[${len}] = ${k}, la mayor potencia 2^${k} = ${1 << k} que no pasa de ${len}.`);
    const left = sp[k][l]!;
    const rs = r - (1 << k) + 1;
    const right = sp[k][rs]!;
    hl = { [`${k},${l}`]: 'source', [`${k},${rs}`]: 'source' };
    nodeSt = {};
    for (let j = l; j < l + (1 << k); j++) nodeSt[j] = 'current';
    for (let j = rs; j <= r; j++) nodeSt[j] = nodeSt[j] === 'current' ? 'visited' : 'alt';
    const res = Math.min(left, right);
    extra = [{ name: 'Resultado', items: [res] }];
    yield snap(
      L.qRet,
      `Dos bloques de ${1 << k}: [${l}, ${l + (1 << k) - 1}] con mínimo ${left} y [${rs}, ${r}] con mínimo ${right}. ${len === 1 << k ? 'Coinciden (la longitud es justo una potencia de 2)' : 'Se solapan'}, pero para el mínimo no importa contar dos veces un elemento. Resultado: min(${left}, ${right}) = ${res}.`,
    );
  }
}
