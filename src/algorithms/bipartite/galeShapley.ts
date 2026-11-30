import type { CellRole, EdgeState, Graph, NodeState, Step } from '../../engine/types';
import { edgeKey } from '../../engine/graphUtils';

/** Código mostrado; los números de línea de los yield corresponden a este texto. */
export const galeShapleyCode = `// prefP[p]: receptores de p, de más a menos preferido
// rank[r][p]: posición de p en la lista del receptor r
vector<int> nextP(n, 0), matchP(n, -1), matchR(n, -1);
queue<int> freeP;
for (int p = 0; p < n; p++) freeP.push(p);
while (!freeP.empty()) {
  int p = freeP.front(); freeP.pop();
  int r = prefP[p][nextP[p]++];
  if (matchR[r] == -1) {
    matchR[r] = p; matchP[p] = r;
  } else if (rank[r][p] < rank[r][matchR[r]]) {
    int old = matchR[r];
    matchP[old] = -1; freeP.push(old);
    matchR[r] = p; matchP[p] = r;
  } else {
    freeP.push(p);
  }
}`;

type Highlights = Record<string, CellRole>;

export function* galeShapley(graph: Graph): Generator<Step, void, undefined> {
  const n = graph.leftCount ?? graph.nodes.length / 2;
  const prefs = graph.prefs ?? {};
  const names = new Map(graph.nodes.map((nd) => [nd.id, nd.label ?? String(nd.id)] as const));
  const nm = (id: number) => names.get(id) ?? String(id);
  // Receptor r (id n + r) y proponente p (id p).
  const prefP: number[][] = Array.from({ length: n }, (_, p) => (prefs[p] ?? []).map((id) => id - n));
  const rank: number[][] = Array.from({ length: n }, (_, r) => {
    const out: number[] = Array(n).fill(n);
    (prefs[n + r] ?? []).forEach((p, pos) => {
      out[p] = pos;
    });
    return out;
  });

  const nextP: number[] = Array(n).fill(0);
  const matchP: number[] = Array(n).fill(-1);
  const matchR: number[] = Array(n).fill(-1);
  let freeP: number[] = [];
  const proposed = new Map<string, EdgeState>();
  let curP = -1;
  let proposals = 0;
  let activeKey: string | undefined;

  const key = (p: number, r: number) => edgeKey(p, n + r, false);
  const prefText = (r: number) => (prefs[n + r] ?? []).map(nm).join(' > ');

  const snap = (line: number, note: string, highlights: Highlights = {}): Step => {
    const edges: { from: number; to: number }[] = [];
    const edgeStates: Record<string, EdgeState> = {};
    for (const k of proposed.keys()) {
      const [a, c] = k.split('-').map(Number);
      edges.push({ from: a, to: c });
      edgeStates[k] = k === activeKey ? 'active' : (proposed.get(k) as EdgeState);
    }
    const nodeStates: Record<number, NodeState> = {};
    for (let p = 0; p < n; p++) nodeStates[p] = p === curP ? 'current' : matchP[p] === -1 ? 'frontier' : 'visited';
    for (let r = 0; r < n; r++) nodeStates[n + r] = matchR[r] === -1 ? 'default' : 'alt';
    return {
      line,
      note,
      graph: { directed: false, nodes: graph.nodes, edges, leftCount: n, prefs },
      nodeStates,
      edgeStates,
      structures: [
        { name: 'Cola de proponentes libres (frente → fondo)', items: freeP.map(nm) },
        { name: 'Compromisos', items: matchP.flatMap((r, p) => (r >= 0 ? [`${nm(p)}–${nm(n + r)}`] : [])) },
        { name: 'Propuestas hechas', items: [proposals] },
        ...Array.from({ length: n }, (_, r) => ({ name: `Preferencias de ${nm(n + r)}`, items: [prefText(r)] })),
      ],
      table: {
        title: 'Lista de cada proponente (columna k: su k-ésima opción)',
        rowLabels: Array.from({ length: n }, (_, p) => nm(p)),
        colLabels: Array.from({ length: n }, (_, k) => `${k + 1}ª`),
        cells: prefP.map((list) => list.map((r) => nm(n + r))),
        highlights,
      },
    };
  };

  const pointer = (p: number): Highlights => {
    const k = nextP[p] - 1;
    return k >= 0 ? { [`${p},${k}`]: 'active' } : {};
  };

  freeP = [...Array(n).keys()];
  yield snap(
    3,
    `Hay ${n} proponentes y ${n} receptores. Cada uno ordena a los del otro lado. Nadie tiene pareja. El dibujo muestra solo las propuestas ya hechas; un vértice relleno de morado es un receptor comprometido, y uno con borde discontinuo, un proponente libre.`,
  );
  yield snap(5, `Todos los proponentes están en la cola: [${freeP.map(nm).join(', ')}].`);

  while (freeP.length > 0) {
    const p = freeP.shift()!;
    curP = p;
    yield snap(7, `Sacamos a ${nm(p)} de la cola de libres.`);
    const r = prefP[p][nextP[p]++];
    proposals++;
    const k = key(p, r);
    proposed.set(k, 'default');
    activeKey = k;
    yield snap(8, `${nm(p)} propone a ${nm(n + r)}, el primero de su lista al que aún no se ha propuesto (su opción nº ${nextP[p]}).`, pointer(p));

    if (matchR[r] === -1) {
      matchR[r] = p;
      matchP[p] = r;
      proposed.set(k, 'tree');
      activeKey = undefined;
      yield snap(10, `${nm(n + r)} no tiene pareja: acepta a ${nm(p)}. Quedan comprometidos.`, pointer(p));
    } else {
      const old = matchR[r];
      const rp = rank[r][p];
      const ro = rank[r][old];
      yield snap(
        11,
        `${nm(n + r)} ya está con ${nm(old)}. Compara posiciones en su lista (${prefText(r)}): ${nm(p)} está en la posición ${rp + 1} y ${nm(old)} en la ${ro + 1}.`,
        pointer(p),
      );
      if (rp < ro) {
        yield snap(11, `${rp + 1} < ${ro + 1}: ${nm(n + r)} prefiere a ${nm(p)}.`, pointer(p));
        matchP[old] = -1;
        proposed.set(key(old, r), 'discarded');
        freeP.push(old);
        yield snap(13, `${nm(n + r)} deja a ${nm(old)}, que vuelve a la cola de libres y probará con su siguiente opción.`, pointer(p));
        matchR[r] = p;
        matchP[p] = r;
        proposed.set(k, 'tree');
        activeKey = undefined;
        yield snap(14, `${nm(n + r)} queda comprometido con ${nm(p)}.`, pointer(p));
      } else {
        yield snap(15, `${rp + 1} > ${ro + 1}: ${nm(n + r)} prefiere a ${nm(old)} y rechaza a ${nm(p)}.`, pointer(p));
        proposed.set(k, 'discarded');
        activeKey = undefined;
        freeP.push(p);
        yield snap(16, `${nm(p)} vuelve al final de la cola y probará con su siguiente opción.`, pointer(p));
      }
    }
    curP = -1;
  }

  // Comprobación (no forma parte del código): ningún par (p, r) prefiere estar junto antes que con su pareja actual.
  const blocking: string[] = [];
  for (let p = 0; p < n; p++) {
    for (let r = 0; r < n; r++) {
      const pPrefers = prefP[p].indexOf(r) < prefP[p].indexOf(matchP[p]);
      const rPrefers = rank[r][p] < rank[r][matchR[r]];
      if (pPrefers && rPrefers) blocking.push(`${nm(p)}–${nm(n + r)}`);
    }
  }
  yield snap(
    18,
    `La cola quedó vacía tras ${proposals} propuestas (como máximo ${n * n}). Emparejamiento: ${matchP.map((r, p) => `${nm(p)}–${nm(n + r)}`).join(', ')}. Es estable: ${blocking.length === 0 ? 'ningún par prefiere estar junto antes que con su pareja actual (pares bloqueantes: ninguno)' : `¡pares bloqueantes: ${blocking.join(', ')}!`}. Cada proponente obtiene la mejor pareja que puede tener en algún emparejamiento estable.`,
  );
}
