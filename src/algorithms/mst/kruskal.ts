import type { CellRole, EdgeState, Graph, NodeState, Step } from '../../engine/types';
import { edgeKey } from '../../engine/graphUtils';

/** Código mostrado; los números de línea de los yield corresponden a este texto. */
export const kruskalCode = `int find(int x) {
  return p[x] == x ? x : p[x] = find(p[x]);
}

bool unite(int a, int b) {
  a = find(a); b = find(b);
  if (a == b) return false;
  if (sz[a] < sz[b]) swap(a, b);
  p[b] = a;
  sz[a] += sz[b];
  return true;
}

int kruskal() {
  sort(edges.begin(), edges.end());
  iota(p, p + n, 0);
  fill(sz, sz + n, 1);
  int total = 0, taken = 0;
  for (auto [w, u, v] : edges) {
    if (unite(u, v)) {
      total += w;
      if (++taken == n - 1) break;
    }
  }
  return total;
}`;

type Highlights = Record<string, CellRole>;

interface Item {
  u: number;
  v: number;
  w: number;
  key: string;
}

export function* kruskal(graph: Graph): Generator<Step, void, undefined> {
  const ids = graph.nodes.map((n) => n.id);
  const n = ids.length;
  const col = new Map(ids.map((id, i) => [id, i] as const));
  const cell = (row: number, id: number) => `${row},${col.get(id)}`;

  // Aristas ordenadas por peso (los empates se rompen por extremos: es determinista).
  const sorted: Item[] = graph.edges
    .map((e) => ({
      u: Math.min(e.from, e.to),
      v: Math.max(e.from, e.to),
      w: e.weight ?? 1,
      key: edgeKey(e.from, e.to, graph.directed),
    }))
    .sort((a, b) => a.w - b.w || a.u - b.u || a.v - b.v);

  const edgeStates: Record<string, EdgeState> = {};
  for (const e of graph.edges) edgeStates[edgeKey(e.from, e.to, graph.directed)] = 'default';

  // Estado de la estructura unión-búsqueda (DSU).
  const p: Record<number, number> = {};
  const sz: Record<number, number> = {};
  for (const id of ids) {
    p[id] = id;
    sz[id] = 1;
  }
  let pReady = false;
  let szReady = false;

  const touched = new Set<number>();
  let pending: Item[] = [];
  let total = 0;

  /** Raíz sin modificar nada (solo para mostrar). */
  const rootOf = (x: number) => {
    let r = x;
    while (p[r] !== r) r = p[r];
    return r;
  };

  /** find con compresión de caminos; devuelve la raíz y los vértices cuyo padre cambió. */
  const find = (x: number): { root: number; changed: number[] } => {
    const root = rootOf(x);
    const changed: number[] = [];
    let y = x;
    while (y !== root && p[y] !== root) {
      const next = p[y];
      p[y] = root;
      changed.push(y);
      y = next;
    }
    return { root, changed };
  };

  const snap = (
    line: number,
    note: string,
    highlights: Highlights = {},
    focus: number[] = [],
  ): Step => {
    const nodeStates: Record<number, NodeState> = {};
    for (const id of ids) nodeStates[id] = touched.has(id) ? 'visited' : 'default';
    for (const id of focus) nodeStates[id] = 'frontier';
    return {
      line,
      note,
      nodeStates,
      edgeStates: { ...edgeStates },
      structures: [
        { name: 'Aristas pendientes (por peso)', items: pending.map((e) => `${e.u}-${e.v} (${e.w})`) },
        { name: 'Peso del árbol', items: [total] },
      ],
      nodeLabels: pReady
        ? Object.fromEntries(ids.map((id) => [id, `C${rootOf(id)}`]))
        : undefined,
      table: {
        title: 'Unión-búsqueda (DSU)',
        rowLabels: ['p', 'sz'],
        colLabels: ids.map(String),
        cells: [
          ids.map((id) => (pReady ? String(p[id]) : '–')),
          ids.map((id) => (szReady ? String(sz[id]) : '–')),
        ],
        highlights,
      },
    };
  };

  yield snap(14, 'Kruskal: tomamos las aristas de menor a mayor peso y aceptamos las que no cierran un ciclo.');

  pending = [...sorted];
  yield snap(15, 'Ordenamos las aristas por peso creciente.');

  pReady = true;
  yield snap(16, 'p[v] = v: cada vértice es su propio conjunto (la etiqueta Cr indica la raíz r de su componente).');

  szReady = true;
  yield snap(17, 'sz[v] = 1: tamaño de cada conjunto.');

  yield snap(18, 'total = 0 (peso del árbol) y taken = 0 (aristas aceptadas).');

  let taken = 0;
  for (const item of sorted) {
    const { u, v, w, key } = item;
    pending.shift();
    edgeStates[key] = 'active';
    yield snap(19, `Examinamos la arista ${u}-${v} (peso ${w}).`, {}, [u, v]);

    const fu = find(u);
    const fv = find(v);
    const ra = fu.root;
    const rb = fv.root;
    const found: Highlights = { [cell(0, ra)]: 'source', [cell(0, rb)]: 'source' };
    for (const x of [...fu.changed, ...fv.changed]) found[cell(0, x)] = 'updated';
    const compression =
      fu.changed.length + fv.changed.length > 0 ? ' (con compresión de caminos)' : '';
    yield snap(6, `find(${u}) = ${ra} y find(${v}) = ${rb}${compression}.`, found, [u, v]);

    if (ra === rb) {
      edgeStates[key] = 'discarded';
      yield snap(
        7,
        `Las raíces coinciden (${ra}): ${u} y ${v} ya están conectados, la arista cerraría un ciclo y se descarta.`,
        found,
        [u, v],
      );
      continue;
    }

    yield snap(7, `Raíces distintas (${ra} y ${rb}): ${u} y ${v} están en componentes diferentes.`, found, [u, v]);

    // El conjunto menor se cuelga del mayor.
    let a = ra;
    let b = rb;
    const swapped = sz[a] < sz[b];
    if (swapped) [a, b] = [b, a];
    yield snap(
      8,
      swapped
        ? `sz[${ra}] = ${sz[ra]} < sz[${rb}] = ${sz[rb]}: intercambiamos, ahora a = ${a} y b = ${b}.`
        : `sz[${ra}] = ${sz[ra]} ≥ sz[${rb}] = ${sz[rb]}: no se intercambia, a = ${a} y b = ${b}.`,
      { [cell(0, a)]: 'source', [cell(0, b)]: 'active' },
      [u, v],
    );

    p[b] = a;
    edgeStates[key] = 'tree';
    touched.add(u);
    touched.add(v);
    yield snap(9, `p[${b}] = ${a}: el componente de ${b} se une al de ${a}.`, { [cell(0, b)]: 'updated' }, [u, v]);

    sz[a] += sz[b];
    yield snap(10, `sz[${a}] = ${sz[a]}.`, { [cell(1, a)]: 'updated' });

    yield snap(20, `unite devolvió true: la arista ${u}-${v} entra en el árbol.`);

    const before = total;
    total += w;
    yield snap(21, `total = ${before} + ${w} = ${total}.`);

    taken++;
    if (taken === n - 1) {
      yield snap(22, `taken = ${taken} = n − 1: el árbol está completo, salimos del bucle.`);
      break;
    }
    yield snap(22, `taken = ${taken} < n − 1 = ${n - 1}: seguimos.`);
  }

  yield snap(25, `return ${total}: peso del árbol de expansión mínima.`);
}