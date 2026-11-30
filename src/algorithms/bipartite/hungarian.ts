import type { CellRole, EdgeState, Graph, NodeState, Step } from '../../engine/types';
import { edgeKey } from '../../engine/graphUtils';

/** Código mostrado; los números de línea de los yield corresponden a este texto. */
export const hungarianCode = `vector<int> u(n + 1), v(m + 1), p(m + 1), way(m + 1);
for (int i = 1; i <= n; i++) {
  p[0] = i;
  int j0 = 0;
  vector<int> minv(m + 1, INF);
  vector<bool> used(m + 1, false);
  do {
    used[j0] = true;
    int i0 = p[j0], delta = INF, j1;
    for (int j = 1; j <= m; j++)
      if (!used[j]) {
        int cur = a[i0][j] - u[i0] - v[j];
        if (cur < minv[j]) minv[j] = cur, way[j] = j0;
        if (minv[j] < delta) delta = minv[j], j1 = j;
      }
    for (int j = 0; j <= m; j++)
      if (used[j]) u[p[j]] += delta, v[j] -= delta;
      else minv[j] -= delta;
    j0 = j1;
  } while (p[j0] != 0);
  do {
    int j1 = way[j0];
    p[j0] = p[j1];
    j0 = j1;
  } while (j0);
}
// costo mínimo = -v[0]; la fila p[j] se asigna a la columna j`;

type Highlights = Record<string, CellRole>;
const INF = Infinity;

export function* hungarian(graph: Graph): Generator<Step, void, undefined> {
  const n = graph.leftCount ?? graph.nodes.length / 2;
  const m = graph.nodes.length - n;
  const names = new Map(graph.nodes.map((nd) => [nd.id, nd.label ?? String(nd.id)] as const));
  const rowName = (i: number) => names.get(i - 1)!;
  const colName = (j: number) => names.get(n + j - 1)!;

  // a[i][j], 1-indexada, a partir de las aristas (todo par fila-columna tiene arista).
  const a: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(INF));
  for (const e of graph.edges) a[e.from + 1][e.to - n + 1] = e.weight ?? 0;

  const u: number[] = Array(n + 1).fill(0);
  const v: number[] = Array(m + 1).fill(0);
  const p: number[] = Array(m + 1).fill(0);
  const way: number[] = Array(m + 1).fill(0);
  let minv: number[] = Array(m + 1).fill(INF);
  let used: boolean[] = Array(m + 1).fill(false);

  let curRow = 0;
  let j1 = -1;
  let scanned = 0;
  let activeCell: [number, number] | undefined;
  let hl: Highlights = {};

  const snap = (line: number, note: string): Step => {
    // Aristas ajustadas (a - u - v = 0): el subgrafo de igualdad.
    const edges: { from: number; to: number; weight: number }[] = [];
    const edgeStates: Record<string, EdgeState> = {};
    const edgeLabels: Record<string, string> = {};
    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        if (a[i][j] - u[i] - v[j] !== 0) continue;
        const key = edgeKey(i - 1, n + j - 1, false);
        edges.push({ from: i - 1, to: n + j - 1, weight: a[i][j] });
        edgeLabels[key] = String(a[i][j]);
        edgeStates[key] = p[j] === i ? 'tree' : 'default';
      }
    }
    const inTreeRows = new Set<number>();
    for (let j = 0; j <= m; j++) if (used[j] && p[j] !== 0) inTreeRows.add(p[j]);
    const nodeStates: Record<number, NodeState> = {};
    const nodeLabels: Record<number, string> = {};
    for (let i = 1; i <= n; i++) {
      nodeStates[i - 1] = i === curRow ? 'current' : inTreeRows.has(i) ? 'visited' : 'default';
      nodeLabels[i - 1] = `u=${u[i]}`;
    }
    for (let j = 1; j <= m; j++) {
      nodeStates[n + j - 1] = used[j] ? 'visited' : j === j1 ? 'frontier' : 'default';
      nodeLabels[n + j - 1] = `v=${v[j]}`;
    }
    const highlights: Highlights = { ...hl };
    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        const k = `${i - 1},${j - 1}`;
        if (highlights[k]) continue;
        if (p[j] === i) highlights[k] = 'updated';
        else if (a[i][j] - u[i] - v[j] === 0) highlights[k] = 'source';
      }
    }
    if (activeCell) highlights[`${activeCell[0] - 1},${activeCell[1] - 1}`] = 'active';
    const pairs: string[] = [];
    for (let j = 1; j <= m; j++) if (p[j] !== 0 && (j !== 0)) pairs.push(`${rowName(p[j])}→${colName(j)}`);
    return {
      line,
      note,
      graph: { directed: false, nodes: graph.nodes, edges, leftCount: n },
      nodeStates,
      edgeStates,
      edgeLabels,
      nodeLabels,
      structures: [
        { name: 'Fila que se inserta (i)', items: curRow === 0 ? [] : [rowName(curRow)] },
        { name: 'Columnas usadas (en el árbol alternante)', items: Array.from({ length: m }, (_, k) => k + 1).filter((j) => used[j]).map(colName) },
        { name: 'Asignación parcial', items: pairs },
        { name: 'Potenciales u (filas)', items: Array.from({ length: n }, (_, k) => `${rowName(k + 1)}:${u[k + 1]}`) },
        { name: 'Potenciales v (columnas)', items: Array.from({ length: m }, (_, k) => `${colName(k + 1)}:${v[k + 1]}`) },
        { name: 'v[0]', items: [v[0]] },
      ],
      table: {
        title: 'Costo reducido a[i][j] − u[i] − v[j] (0 = arista ajustada)',
        rowLabels: Array.from({ length: n }, (_, k) => rowName(k + 1)),
        colLabels: Array.from({ length: m }, (_, k) => colName(k + 1)),
        cells: Array.from({ length: n }, (_, k) => Array.from({ length: m }, (_, l) => String(a[k + 1][l + 1] - u[k + 1] - v[l + 1]))),
        highlights,
      },
    };
  };

  hl = {};
  yield snap(
    1,
    `Matriz de costos ${n}×${m}. Potenciales u[i] = v[j] = 0: ninguna restricción u[i] + v[j] ≤ a[i][j] está violada. El dibujo muestra solo las aristas ajustadas (a[i][j] = u[i] + v[j]); su etiqueta es el costo. Las etiquetas de los vértices son sus potenciales.`,
  );

  for (let i = 1; i <= n; i++) {
    curRow = i;
    p[0] = i;
    let j0 = 0;
    hl = {};
    activeCell = undefined;
    yield snap(3, `Insertamos la fila ${rowName(i)}: p[0] = ${i}. Buscamos un camino de aumento que la empareje, con árbol alternante que empieza en ella.`);
    minv = Array(m + 1).fill(INF);
    used = Array(m + 1).fill(false);
    j1 = -1;
    yield snap(6, 'minv[j] = ∞ y used[j] = false para todo j: el árbol alternante solo contiene la columna virtual 0, que representa a la fila que se inserta.');

    do {
      used[j0] = true;
      const i0 = p[j0];
      let delta = INF;
      j1 = -1;
      hl = {};
      yield snap(
        8,
        j0 === 0
          ? `used[0] = true: el árbol parte de la fila ${rowName(i0)}.`
          : `used[${colName(j0)}] = true: la columna ${colName(j0)} entra en el árbol; su fila emparejada es ${rowName(i0)}, que entra también.`,
      );
      yield snap(9, `i0 = p[${j0}] = ${i0} (${rowName(i0)}): examinamos las aristas de esa fila hacia las columnas fuera del árbol.`);

      scanned = 0;
      for (let j = 1; j <= m; j++) {
        if (used[j]) continue;
        const cur = a[i0][j] - u[i0] - v[j];
        const oldMin = minv[j];
        activeCell = [i0, j];
        if (cur < minv[j]) {
          minv[j] = cur;
          way[j] = j0;
        }
        if (minv[j] < delta) {
          delta = minv[j];
          j1 = j;
        }
        scanned++;
        yield snap(
          12,
          `Columna ${colName(j)}: cur = a[${rowName(i0)}][${colName(j)}] − u − v = ${a[i0][j]} − ${u[i0]} − ${v[j]} = ${cur}. ${
            cur < oldMin ? `Mejora minv[${colName(j)}] (${oldMin === INF ? '∞' : oldMin} → ${minv[j]}) con way = ${j0 === 0 ? '0' : colName(j0)}.` : `No mejora minv[${colName(j)}] = ${minv[j]}.`
          } Mejor columna hasta ahora: ${colName(j1)} con delta = ${delta}.`,
        );
      }
      activeCell = undefined;
      yield snap(14, `delta = ${delta}: es la menor holgura de una arista que sale del árbol. La columna que la alcanza es ${colName(j1)}.`);

      for (let j = 0; j <= m; j++) {
        if (used[j]) {
          u[p[j]] += delta;
          v[j] -= delta;
        } else {
          minv[j] -= delta;
        }
      }
      hl = {};
      yield snap(
        17,
        delta === 0
          ? 'delta = 0: los potenciales no cambian; la arista hacia la mejor columna ya está ajustada.'
          : `Sumamos ${delta} a u de las filas del árbol y restamos ${delta} a v de sus columnas (incluida la virtual 0); minv de las demás columnas baja ${delta}. Las aristas dentro del árbol siguen ajustadas, y ahora lo está la arista hacia ${colName(j1)}.`,
      );
      j0 = j1;
      yield snap(19, `j0 = ${colName(j0)}. ${p[j0] !== 0 ? `p[${colName(j0)}] = ${rowName(p[j0])} ≠ 0: la columna está emparejada, así que su fila entra en el árbol y repetimos.` : `p[${colName(j0)}] = 0: la columna está libre. Hemos encontrado un camino de aumento.`}`);
    } while (p[j0] !== 0);

    do {
      const jp = way[j0];
      const before = p[j0];
      p[j0] = p[jp];
      hl = {};
      yield snap(
        23,
        `p[${colName(j0)}] = p[${jp === 0 ? '0' : colName(jp)}] = ${rowName(p[jp])}: ${rowName(p[j0])} se empareja con ${colName(j0)}${before === 0 ? '' : ` (${rowName(before)} deja esa columna y se reubica más arriba del camino)`}.`,
      );
      j0 = jp;
    } while (j0 !== 0);
    curRow = 0;
    used = Array(m + 1).fill(false);
    j1 = -1;
    yield snap(25, `Fila ${rowName(i)} emparejada. Asignación parcial con ${i} fila${i === 1 ? '' : 's'}.`);
  }

  let cost = 0;
  const pairs: string[] = [];
  for (let j = 1; j <= m; j++) {
    if (p[j] !== 0) {
      cost += a[p[j]][j];
      pairs.push(`${rowName(p[j])}→${colName(j)} (${a[p[j]][j]})`);
    }
  }
  let dual = v.slice(1).reduce((s, x) => s + x, 0);
  for (let i = 1; i <= n; i++) dual += u[i];
  yield snap(
    27,
    `Costo mínimo = −v[0] = ${-v[0]}. Asignación: ${pairs.join(', ')}; suma de costos ${cost}. Además Σu + Σv = ${dual} = ${cost}: los potenciales son factibles (u[i] + v[j] ≤ a[i][j]) y toda arista asignada está ajustada, lo que prueba la optimalidad.`,
  );
}
