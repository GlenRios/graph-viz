import type { CellRole, EdgeState, Graph, NodeState, Step } from '../../engine/types';
import { edgeKey, neighbors } from '../../engine/graphUtils';

/** Código mostrado; los números de línea de los yield corresponden a este texto. */
export const bipartiteCheckCode = `bool isBipartite() {
  vector<int> color(n, -1);
  for (int s = 0; s < n; s++) {
    if (color[s] != -1) continue;
    color[s] = 0;
    queue<int> q; q.push(s);
    while (!q.empty()) {
      int u = q.front(); q.pop();
      for (int v : adj[u]) {
        if (color[v] == -1) {
          color[v] = color[u] ^ 1;
          q.push(v);
        } else if (color[v] == color[u]) {
          return false;
        }
      }
    }
  }
  return true;
}`;

type Highlights = Record<string, CellRole>;

export function* bipartiteCheck(graph: Graph): Generator<Step, void, undefined> {
  const ids = graph.nodes.map((n) => n.id);
  const names = new Map(graph.nodes.map((n) => [n.id, n.label ?? String(n.id)] as const));
  const nm = (id: number) => names.get(id) ?? String(id);
  const col = new Map(ids.map((id, i) => [id, i] as const));
  const cell = (row: number, id: number) => `${row},${col.get(id)}`;

  const color: Record<number, number> = {};
  const par: Record<number, number> = {};
  const depth: Record<number, number> = {};
  for (const id of ids) {
    color[id] = -1;
    par[id] = -1;
  }
  const edgeStates: Record<string, EdgeState> = {};
  for (const e of graph.edges) edgeStates[edgeKey(e.from, e.to, false)] = 'default';

  let queue: number[] = [];
  let cur = -1;
  const conflict = new Set<number>();
  let cycle: number[] = [];

  const snap = (line: number, note: string, highlights: Highlights = {}): Step => {
    const nodeStates: Record<number, NodeState> = {};
    const nodeLabels: Record<number, string> = {};
    for (const id of ids) {
      nodeStates[id] = conflict.has(id)
        ? 'discarded'
        : id === cur
          ? 'current'
          : color[id] === 0
            ? 'visited'
            : color[id] === 1
              ? 'alt'
              : 'default';
      if (color[id] >= 0) nodeLabels[id] = String(color[id]);
    }
    return {
      line,
      note,
      nodeStates,
      edgeStates: { ...edgeStates },
      nodeLabels,
      structures: [
        { name: 'Cola q (frente → fondo)', items: queue.map(nm) },
        ...(cycle.length > 0 ? [{ name: 'Ciclo impar', items: cycle.map(nm) }] : []),
      ],
      table: {
        title: 'Color y padre en el árbol BFS',
        rowLabels: ['color', 'padre'],
        colLabels: ids.map(nm),
        cells: [
          ids.map((id) => (color[id] < 0 ? '–' : String(color[id]))),
          ids.map((id) => (par[id] < 0 ? '–' : nm(par[id]))),
        ],
        highlights,
      },
    };
  };

  yield snap(2, 'color[v] = −1 para todo v: ningún vértice tiene lado todavía. Las etiquetas de los vértices serán su color, 0 o 1.');

  for (const s of ids) {
    if (color[s] !== -1) continue;
    color[s] = 0;
    depth[s] = 0;
    yield snap(5, `${nm(s)} no tiene color: empieza una BFS en una componente nueva. color[${nm(s)}] = 0.`, { [cell(0, s)]: 'updated' });
    queue = [s];
    yield snap(6, `Encolamos ${nm(s)}.`);

    while (queue.length > 0) {
      const u = queue.shift()!;
      cur = u;
      yield snap(8, `Sacamos ${nm(u)} de la cola (color ${color[u]}).`);

      for (const { to: v, key } of neighbors(graph, u)) {
        const previous = edgeStates[key];
        edgeStates[key] = 'active';
        yield snap(9, `Miramos la arista ${nm(u)}–${nm(v)}.`, { [cell(0, u)]: 'source', [cell(0, v)]: 'active' });

        if (color[v] === -1) {
          yield snap(10, `color[${nm(v)}] = −1: ${nm(v)} no tiene lado todavía.`);
          color[v] = color[u] ^ 1;
          par[v] = u;
          depth[v] = depth[u] + 1;
          edgeStates[key] = 'tree';
          yield snap(11, `color[${nm(v)}] = color[${nm(u)}] ^ 1 = ${color[v]}: un vecino va en el lado contrario. La arista entra en el árbol BFS.`, {
            [cell(0, v)]: 'updated',
            [cell(1, v)]: 'updated',
          });
          queue.push(v);
          yield snap(12, `Encolamos ${nm(v)}.`);
        } else if (color[v] === color[u]) {
          yield snap(13, `color[${nm(v)}] = color[${nm(u)}] = ${color[u]}: los dos extremos de la arista están del mismo lado.`, {
            [cell(0, u)]: 'active',
            [cell(0, v)]: 'active',
          });
          // Ciclo impar: subir por los padres hasta el ancestro común (no forma parte del código).
          let a = u;
          let b = v;
          const pa = [a];
          const pb = [b];
          while (depth[a] > depth[b]) pa.push((a = par[a]));
          while (depth[b] > depth[a]) pb.push((b = par[b]));
          while (a !== b) {
            pa.push((a = par[a]));
            pb.push((b = par[b]));
          }
          cycle = [...pa, ...pb.slice(0, -1).reverse()];
          for (const x of cycle) conflict.add(x);
          for (let i = 0; i < cycle.length; i++) {
            edgeStates[edgeKey(cycle[i], cycle[(i + 1) % cycle.length], false)] = 'discarded';
          }
          cur = -1;
          queue = [];
          yield snap(
            14,
            `return false: el grafo no es bipartito. Subiendo por los padres desde ${nm(u)} y ${nm(v)} hasta su ancestro común ${nm(a)} y cerrando con la arista ${nm(u)}–${nm(v)} se obtiene el ciclo ${cycle.map(nm).join(' → ')} → ${nm(cycle[0])}, de longitud ${cycle.length}, que es impar. (Guardar el padre de cada vértice no está en el código, pero permite mostrar el ciclo.)`,
          );
          return;
        } else {
          yield snap(13, `color[${nm(v)}] = ${color[v]} ≠ color[${nm(u)}] = ${color[u]}: la arista une lados distintos, como debe ser.`);
          edgeStates[key] = previous;
        }
      }
      cur = -1;
    }
  }

  const left = ids.filter((id) => color[id] === 0);
  const right = ids.filter((id) => color[id] === 1);
  yield snap(
    19,
    `return true: el grafo es bipartito. Lados: X = {${left.map(nm).join(', ')}} (color 0) e Y = {${right.map(nm).join(', ')}} (color 1). Toda arista une un vértice de X con uno de Y.`,
  );
}
