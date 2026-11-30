import type { CellRole, EdgeState, Graph, NodeState, Step } from '../../engine/types';
import { bipOf, konigSteps } from './matchingCommon';

/** Código mostrado; los números de línea de los yield corresponden a este texto. */
export const kuhnCode = `bool tryKuhn(int u) {
  for (int v : adj[u]) {
    if (used[v]) continue;
    used[v] = true;
    if (mt[v] == -1 || tryKuhn(mt[v])) {
      mt[v] = u;
      return true;
    }
  }
  return false;
}

int kuhn() {
  fill(mt.begin(), mt.end(), -1);
  int res = 0;
  for (int u = 0; u < nL; u++) {
    fill(used.begin(), used.end(), false);
    if (tryKuhn(u)) res++;
  }
  return res;
}`;

type Highlights = Record<string, CellRole>;

export function* kuhn(graph: Graph): Generator<Step, void, undefined> {
  const b = bipOf(graph);
  const { nL, nR, adj, nm, rid, key } = b;

  /** mt[v] = vértice izquierdo emparejado con el derecho v (−1 si está libre). */
  const mt: number[] = Array(nR).fill(-1);
  const used: boolean[] = Array(nR).fill(false);
  const stack: number[] = [];
  const pathKeys: string[] = [];
  let cur = -1;
  let res = 0;
  let active: string | undefined;

  const snap = (line: number, note: string, highlights: Highlights = {}): Step => {
    const nodeStates: Record<number, NodeState> = {};
    for (let u = 0; u < nL; u++) nodeStates[u] = u === cur ? 'current' : stack.includes(u) ? 'frontier' : 'default';
    for (let j = 0; j < nR; j++) nodeStates[rid(j)] = used[j] ? 'visited' : 'default';
    const edgeStates: Record<string, EdgeState> = {};
    for (const e of graph.edges) {
      const u = e.from;
      const j = e.to - nL;
      const k = key(u, j);
      edgeStates[k] = k === active || pathKeys.includes(k) ? 'active' : mt[j] === u ? 'tree' : 'default';
    }
    const pairs = mt.flatMap((u, j) => (u >= 0 ? [`${nm(u)}–${nm(rid(j))}`] : []));
    return {
      line,
      note,
      nodeStates,
      edgeStates,
      structures: [
        { name: 'Pila de la recursión (izquierdos)', items: stack.map(nm) },
        { name: 'Emparejamiento M', items: pairs },
        { name: 'res', items: [res] },
      ],
      table: {
        title: 'Pareja y marca de cada vértice derecho',
        rowLabels: ['mt[v]', 'used[v]'],
        colLabels: Array.from({ length: nR }, (_, j) => nm(rid(j))),
        cells: [
          mt.map((u) => (u < 0 ? '–' : nm(u))),
          used.map((x) => (x ? '✓' : '–')),
        ],
        highlights,
      },
    };
  };

  const leave = () => {
    stack.pop();
    cur = stack.length > 0 ? stack[stack.length - 1] : -1;
  };

  function* tryKuhn(x: number): Generator<Step, boolean, undefined> {
    stack.push(x);
    cur = x;
    for (const j of adj[x]) {
      const k = key(x, j);
      const v = nm(rid(j));
      active = k;
      yield snap(2, `Miramos la arista ${nm(x)}–${v}.`, { [`0,${j}`]: 'active' });

      if (used[j]) {
        yield snap(3, `used[${v}] = true: ya probamos con ${v} en esta búsqueda, lo saltamos.`, { [`1,${j}`]: 'active' });
        active = undefined;
        continue;
      }
      used[j] = true;
      yield snap(4, `used[${v}] = true.`, { [`1,${j}`]: 'updated' });

      let ok = mt[j] === -1;
      if (ok) {
        yield snap(5, `mt[${v}] = −1: ${v} está libre. Hemos encontrado un camino de aumento.`, { [`0,${j}`]: 'active' });
      } else {
        const w = mt[j];
        yield snap(
          5,
          `mt[${v}] = ${nm(w)}: ${v} ya está emparejado con ${nm(w)}. Intentamos que ${nm(w)} use otro vecino con tryKuhn(${nm(w)}); si lo consigue, ${v} queda libre para ${nm(x)}.`,
          { [`0,${j}`]: 'active' },
        );
        pathKeys.push(k);
        active = undefined;
        ok = yield* tryKuhn(w);
        pathKeys.pop();
        cur = x;
        if (!ok) {
          yield snap(5, `tryKuhn(${nm(w)}) devolvió false: ${nm(w)} no puede cambiar de pareja. Probamos con el siguiente vecino de ${nm(x)}.`);
        }
      }
      if (ok) {
        const before = mt[j];
        active = k;
        mt[j] = x;
        yield snap(
          6,
          before === -1
            ? `mt[${v}] = ${nm(x)}: ${nm(x)} y ${v} quedan emparejados.`
            : `mt[${v}] = ${nm(x)}: ${nm(x)} se queda con ${v}; ${nm(before)} ya se había reubicado en la llamada anterior.`,
          { [`0,${j}`]: 'updated' },
        );
        yield snap(7, `return true: se encontró un camino de aumento.`);
        active = undefined;
        leave();
        return true;
      }
      active = undefined;
    }
    yield snap(10, `${nm(x)} no tiene más vecinos útiles: return false.`);
    leave();
    return false;
  }

  yield snap(14, 'mt[v] = −1 para todo v: empezamos con el emparejamiento vacío.');
  for (let u = 0; u < nL; u++) {
    used.fill(false);
    yield snap(17, `Vértice ${nm(u)}: desmarcamos todos los vértices derechos (used = false) y buscamos un camino de aumento desde ${nm(u)}.`);
    yield snap(18, `tryKuhn(${nm(u)}).`);
    const ok = yield* tryKuhn(u);
    if (ok) {
      res++;
      yield snap(18, `tryKuhn(${nm(u)}) devolvió true: el emparejamiento crece, res = ${res}.`);
    } else {
      yield snap(
        18,
        `tryKuhn(${nm(u)}) devolvió false: no hay camino de aumento desde ${nm(u)}. Seguirá sin pareja: si no hay camino ahora, tampoco lo habrá después de aumentar por otros caminos.`,
      );
    }
  }

  used.fill(false);
  const mL: number[] = Array(nL).fill(-1);
  mt.forEach((u, j) => {
    if (u >= 0) mL[u] = j;
  });
  const closing = { name: 'res', items: [res] };
  yield snap(20, `return ${res}: emparejamiento máximo, de tamaño ${res}. No queda ningún camino de aumento desde un vértice izquierdo libre.`);
  for (const s of konigSteps(graph, b, mL, 20, [closing])) yield s;
}
