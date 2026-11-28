import type {
  Algorithm,
  CellRole,
  EdgeState,
  Graph,
  GraphNode,
  NodeState,
  Step,
  StructureSnapshot,
} from '../../engine/types';
import { edgeKey, neighbors } from '../../engine/graphUtils';

/** Código de los puentes; los números de línea de los yield corresponden a este texto. */
export const bridgesCode = `void dfs(int u, int p) {
  tin[u] = low[u] = timer++;
  for (int v : adj[u]) {
    if (v == p) continue;
    if (tin[v] != -1) {
      low[u] = min(low[u], tin[v]);
    } else {
      dfs(v, u);
      low[u] = min(low[u], low[v]);
      if (low[v] > tin[u])
        bridges.push_back({u, v});
    }
  }
}`;

/** Código de los puntos de articulación. */
export const articulationCode = `void dfs(int u, int p) {
  tin[u] = low[u] = timer++;
  int children = 0;
  for (int v : adj[u]) {
    if (v == p) continue;
    if (tin[v] != -1) {
      low[u] = min(low[u], tin[v]);
    } else {
      dfs(v, u);
      low[u] = min(low[u], low[v]);
      if (low[v] >= tin[u] && p != -1)
        isCut[u] = true;
      children++;
    }
  }
  if (p == -1 && children > 1)
    isCut[u] = true;
}`;

/** Código de las componentes 2-aristo-conexas y el árbol de puentes. */
export const bridgeTreeCode = `void dfs(int u, int p) {
  tin[u] = low[u] = timer++;
  st.push(u);
  for (int v : adj[u]) {
    if (v == p) continue;
    if (tin[v] != -1) {
      low[u] = min(low[u], tin[v]);
    } else {
      dfs(v, u);
      low[u] = min(low[u], low[v]);
      if (low[v] > tin[u])
        bridges.push_back({u, v});
    }
  }
  if (low[u] == tin[u]) {
    while (true) {
      int w = st.top(); st.pop();
      comp[w] = nComp;
      if (w == u) break;
    }
    nComp++;
  }
}

void bridgeTree() {
  dfs(0, -1);
  for (auto [u, v] : bridges) {
    tree[comp[u]].push_back(comp[v]);
    tree[comp[v]].push_back(comp[u]);
  }
}`;

export type LowMode = 'bridges' | 'cut' | 'twoEdge';

/** Número de línea de cada paso, según el código de cada modo. */
const LINES: Record<LowMode, Record<string, number>> = {
  bridges: {
    enter: 2, loop: 3, skip: 4, visited: 5, lowBack: 6, call: 8, lowChild: 9, check: 10,
    report: 11, end: 14,
  },
  cut: {
    enter: 2, children0: 3, loop: 4, skip: 5, visited: 6, lowBack: 7, call: 9, lowChild: 10,
    check: 11, report: 12, childInc: 13, rootCheck: 16, rootReport: 17, end: 18,
  },
  twoEdge: {
    enter: 2, push: 3, loop: 4, skip: 5, visited: 6, lowBack: 7, call: 9, lowChild: 10,
    check: 11, report: 12, closeCheck: 15, pop: 17, assign: 18, brk: 19, nComp: 21, end: 23,
    driver: 26, treeLoop: 27, treeA: 28, treeB: 29, treeEnd: 31,
  },
};

type Highlights = Record<string, CellRole>;

export function* lowlink(
  graph: Graph,
  start: number,
  mode: LowMode,
): Generator<Step, void, undefined> {
  const L = LINES[mode];
  const ids = graph.nodes.map((n) => n.id);
  const col = new Map(ids.map((id, i) => [id, i] as const));
  const cell = (row: number, id: number) => `${row},${col.get(id)}`;
  const nodeById = new Map(graph.nodes.map((n) => [n.id, n] as const));

  const tin: Record<number, number> = {};
  const low: Record<number, number> = {};
  const comp: Record<number, number> = {};
  for (const id of ids) {
    tin[id] = -1;
    low[id] = -1;
    comp[id] = -1;
  }
  const edgeStates: Record<string, EdgeState> = {};
  for (const e of graph.edges) edgeStates[edgeKey(e.from, e.to, graph.directed)] = 'default';

  const path: number[] = [];
  const stack: number[] = [];
  const done = new Set<number>();
  const cutSet: number[] = [];
  const bridges: [number, number][] = [];
  const compMembers: number[][] = [];
  let cur = -1;
  let timer = 0;
  let nComp = 0;

  const fmt = (x: number) => (x < 0 ? '–' : String(x));
  const bridgeList = () => bridges.map(([u, v]) => `${u}-${v}`);
  const compList = () => compMembers.map((m, i) => `C${i} = {${m.join(', ')}}`);

  const snap = (line: number, note: string, highlights: Highlights = {}): Step => {
    const nodeStates: Record<number, NodeState> = {};
    for (const id of ids) {
      nodeStates[id] =
        comp[id] >= 0
          ? 'visited'
          : id === cur
            ? 'current'
            : cutSet.includes(id)
              ? 'discarded'
              : path.includes(id) || stack.includes(id)
                ? 'frontier'
                : done.has(id)
                  ? 'visited'
                  : 'default';
    }
    const nodeLabels: Record<number, string> = {};
    for (const id of ids) {
      if (tin[id] < 0) continue;
      nodeLabels[id] = comp[id] >= 0 ? `C${comp[id]}` : `${tin[id]}/${low[id]}`;
    }

    const rowLabels = ['tin', 'low'];
    const cells = [ids.map((id) => fmt(tin[id])), ids.map((id) => fmt(low[id]))];
    if (mode === 'cut') {
      rowLabels.push('isCut');
      cells.push(ids.map((id) => (cutSet.includes(id) ? '✓' : '–')));
    }
    if (mode === 'twoEdge') {
      rowLabels.push('comp');
      cells.push(ids.map((id) => fmt(comp[id])));
    }

    const structures: StructureSnapshot[] = [{ name: 'Camino DFS (recursión)', items: [...path] }];
    if (mode === 'twoEdge') structures.push({ name: 'Pila st', items: [...stack] });
    if (mode === 'cut') structures.push({ name: 'Puntos de articulación', items: [...cutSet] });
    else structures.push({ name: 'Puentes', items: bridgeList() });
    if (mode === 'twoEdge') structures.push({ name: 'Componentes', items: compList() });

    return {
      line,
      note,
      nodeStates,
      edgeStates: { ...edgeStates },
      structures,
      nodeLabels,
      table: {
        title: mode === 'cut' ? 'Tiempos y puntos de articulación' : 'Tiempos de entrada y low-link',
        rowLabels,
        colLabels: ids.map(String),
        cells,
        highlights,
      },
    };
  };

  function* dfs(u: number, p: number): Generator<Step, void, undefined> {
    tin[u] = timer++;
    low[u] = tin[u];
    path.push(u);
    cur = u;
    yield snap(
      L.enter,
      `Entramos en dfs(${u}) ${p === -1 ? 'como raíz' : `desde ${p}`}: tin[${u}] = low[${u}] = ${tin[u]}.`,
      { [cell(0, u)]: 'updated', [cell(1, u)]: 'updated' },
    );

    if (mode === 'twoEdge') {
      stack.push(u);
      yield snap(L.push, `Apilamos ${u} en st.`);
    }

    let children = 0;
    if (mode === 'cut') {
      yield snap(L.children0, `children = 0: contaremos los hijos de ${u} en el árbol DFS.`);
    }

    for (const { to: v, key } of neighbors(graph, u)) {
      const previous = edgeStates[key];
      edgeStates[key] = 'active';
      yield snap(L.loop, `Miramos la arista ${u}-${v}.`, {
        [cell(0, u)]: 'source',
        [cell(0, v)]: 'active',
      });

      if (v === p) {
        yield snap(
          L.skip,
          `${v} es el padre de ${u}: ignoramos la arista por la que llegamos (no cuenta como arista de retroceso).`,
        );
        edgeStates[key] = previous;
        continue;
      }

      if (tin[v] !== -1) {
        yield snap(L.visited, `tin[${v}] = ${tin[v]} ≠ −1: ${v} ya fue visitado.`);
        const before = low[u];
        low[u] = Math.min(low[u], tin[v]);
        const kind =
          tin[v] < tin[u]
            ? `${v} es un ancestro de ${u}: es una arista de retroceso.`
            : `${v} es descendiente de ${u}: esta arista ya se examinó desde ${v} y no aporta nada.`;
        yield snap(
          L.lowBack,
          `low[${u}] = min(${before}, tin[${v}] = ${tin[v]}) = ${low[u]}. ${kind}`,
          { [cell(1, u)]: low[u] !== before ? 'updated' : 'active', [cell(0, v)]: 'source' },
        );
        edgeStates[key] = previous;
        continue;
      }

      yield snap(L.visited, `tin[${v}] = −1: ${v} todavía no se ha visitado.`);
      edgeStates[key] = 'tree';
      yield snap(L.call, `dfs(${v}, ${u}): la arista ${u}-${v} entra en el árbol DFS.`);
      yield* dfs(v, u);

      const before = low[u];
      low[u] = Math.min(low[u], low[v]);
      yield snap(
        L.lowChild,
        `Volvemos a ${u}: low[${u}] = min(${before}, low[${v}] = ${low[v]}) = ${low[u]}.`,
        { [cell(1, u)]: low[u] !== before ? 'updated' : 'active', [cell(1, v)]: 'source' },
      );

      if (mode === 'cut') {
        const ge = low[v] >= tin[u];
        let note: string;
        if (p === -1) {
          note = `${u} es la raíz (p = −1): esta condición no se aplica; la raíz se decide al final con children.`;
        } else if (ge) {
          note = `low[${v}] = ${low[v]} ≥ tin[${u}] = ${tin[u]}: desde el subárbol de ${v} no se llega más arriba de ${u}; sin ${u} quedaría separado.`;
        } else {
          note = `low[${v}] = ${low[v]} < tin[${u}] = ${tin[u]}: el subárbol de ${v} tiene una arista de retroceso que pasa por encima de ${u}.`;
        }
        yield snap(L.check, note);
        if (ge && p !== -1) {
          if (!cutSet.includes(u)) cutSet.push(u);
          yield snap(L.report, `isCut[${u}] = true: ${u} es punto de articulación.`, {
            [cell(2, u)]: 'updated',
          });
        }
        children++;
        yield snap(L.childInc, `children = ${children}.`);
      } else {
        const isBridge = low[v] > tin[u];
        yield snap(
          L.check,
          isBridge
            ? `low[${v}] = ${low[v]} > tin[${u}] = ${tin[u]}: ninguna arista de retroceso del subárbol de ${v} llega a ${u} o más arriba.`
            : `low[${v}] = ${low[v]} ≤ tin[${u}] = ${tin[u]}: alguna arista de retroceso del subárbol de ${v} llega a ${u} o más arriba, así que ${u}-${v} está en un ciclo.`,
        );
        if (isBridge) {
          bridges.push([u, v]);
          edgeStates[key] = 'discarded';
          yield snap(L.report, `${u}-${v} es un puente: añadimos {${u}, ${v}} a bridges.`);
        }
      }
    }

    if (mode === 'cut') {
      const isRoot = p === -1;
      yield snap(
        L.rootCheck,
        isRoot
          ? `${u} es la raíz y tiene children = ${children} ${children > 1 ? '> 1' : '≤ 1'}.`
          : `${u} no es la raíz: no hay nada más que comprobar.`,
      );
      if (isRoot && children > 1) {
        cutSet.push(u);
        yield snap(L.rootReport, `isCut[${u}] = true: la raíz con más de un hijo es punto de articulación.`, {
          [cell(2, u)]: 'updated',
        });
      }
    }

    if (mode === 'twoEdge') {
      const head = low[u] === tin[u];
      yield snap(
        L.closeCheck,
        head
          ? `low[${u}] = tin[${u}] = ${tin[u]}: ${u} es la cabeza de su componente (la raíz o el extremo inferior de un puente).`
          : `low[${u}] = ${low[u]} < tin[${u}] = ${tin[u]}: ${u} no cierra ninguna componente y sigue en la pila.`,
      );
      if (head) {
        const members: number[] = [];
        while (true) {
          const w = stack.pop()!;
          yield snap(L.pop, `Desapilamos ${w}.`);
          comp[w] = nComp;
          members.push(w);
          yield snap(L.assign, `comp[${w}] = ${nComp}.`, { [cell(2, w)]: 'updated' });
          const stop = w === u;
          yield snap(
            L.brk,
            stop ? `${w} = ${u}: la componente C${nComp} está completa.` : `${w} ≠ ${u}: seguimos desapilando.`,
          );
          if (stop) break;
        }
        compMembers.push([...members].sort((a, b) => a - b));
        nComp++;
        yield snap(L.nComp, `nComp = ${nComp}.`);
      }
    }

    path.pop();
    done.add(u);
    cur = p;
    let note: string;
    if (p === -1) {
      note =
        mode === 'cut'
          ? `Terminamos dfs(${u}). Puntos de articulación: {${cutSet.join(', ')}}.`
          : `Terminamos dfs(${u}). Puentes: {${bridgeList().join(', ')}}.`;
    } else {
      note = `Terminamos dfs(${u}): volvemos a ${p}.`;
    }
    yield snap(L.end, note);
  }

  if (mode === 'twoEdge') {
    yield snap(L.driver, `Llamamos dfs(${start}, −1) desde el origen.`);
  }
  yield* dfs(start, -1);

  if (mode !== 'twoEdge') return;

  // Fase 2: árbol de puentes (cada componente se contrae a un vértice).
  const cNodes: GraphNode[] = compMembers.map((members, c) => {
    const pts = members.map((id) => nodeById.get(id)!);
    return {
      id: c,
      x: pts.reduce((s, q) => s + q.x, 0) / pts.length,
      y: pts.reduce((s, q) => s + q.y, 0) / pts.length,
    };
  });
  const cLabels = Object.fromEntries(compMembers.map((m, c) => [c, `{${m.join(',')}}`]));
  const view = (
    line: number,
    note: string,
    edges: number,
    last: EdgeState,
    focus: number[] = [],
  ): Step => {
    const list = bridges.slice(0, edges).map(([u, v]) => ({ from: comp[u], to: comp[v] }));
    const edgeStates2: Record<string, EdgeState> = {};
    list.forEach((e, i) => {
      edgeStates2[edgeKey(e.from, e.to, false)] = i === list.length - 1 ? last : 'tree';
    });
    const nodeStates2: Record<number, NodeState> = {};
    for (const c of cNodes) nodeStates2[c.id] = focus.includes(c.id) ? 'frontier' : 'default';
    return {
      line,
      note,
      graph: { directed: false, nodes: cNodes, edges: list },
      nodeStates: nodeStates2,
      edgeStates: edgeStates2,
      nodeLabels: cLabels,
      structures: [
        { name: 'Componentes', items: compList() },
        { name: 'Puentes', items: bridgeList() },
      ],
    };
  };

  yield view(
    L.treeLoop,
    `El DFS terminó: hay ${nComp} componentes 2-aristo-conexas. Contraemos cada una a un vértice (su etiqueta es el conjunto de vértices originales); todavía no hay aristas.`,
    0,
    'tree',
  );
  for (let i = 0; i < bridges.length; i++) {
    const [u, v] = bridges[i];
    const a = comp[u];
    const b = comp[v];
    yield view(L.treeLoop, `Puente ${u}-${v}: comp[${u}] = ${a} y comp[${v}] = ${b}.`, i, 'tree', [a, b]);
    yield view(L.treeA, `tree[${a}].push_back(${b}): aparece la arista ${a}-${b} del árbol.`, i + 1, 'active', [a, b]);
    yield view(L.treeB, `tree[${b}].push_back(${a}): el árbol es no dirigido, la arista se guarda en ambos sentidos.`, i + 1, 'tree');
  }
  yield view(
    L.treeEnd,
    `Árbol de puentes terminado: ${nComp} vértices y ${bridges.length} aristas (un árbol, porque ${nComp} = ${bridges.length} + 1).`,
    bridges.length,
    'tree',
  );
}

export const bridgesAlg: Algorithm = (graph, start) => lowlink(graph, start, 'bridges');
export const articulationAlg: Algorithm = (graph, start) => lowlink(graph, start, 'cut');
export const bridgeTreeAlg: Algorithm = (graph, start) => lowlink(graph, start, 'twoEdge');