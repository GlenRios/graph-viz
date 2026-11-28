import type { CellRole, EdgeState, Graph, NodeState, Step, StructureSnapshot } from '../../engine/types';
import { edgeKey, formulaText, litName } from '../../engine/graphUtils';
import { tarjanCore, tarjanCode } from './tarjan';

/**
 * Código mostrado: addClause, el Tarjan de su página (líneas 7 a 32) y twoSat.
 * Los números de línea de los yield corresponden a este texto.
 */
export const twoSatCode = `// literal: 2*i = x_i, 2*i+1 = ¬x_i;  ¬l = l ^ 1
void addClause(int a, int b) {        // (a ∨ b)
  adj[a ^ 1].push_back(b);            // ¬a → b
  adj[b ^ 1].push_back(a);            // ¬b → a
}

${tarjanCode}

bool twoSat(int n) {                  // n variables, 2n vértices
  tarjan();
  for (int i = 0; i < n; i++)
    if (comp[2 * i] == comp[2 * i + 1])
      return false;
  for (int i = 0; i < n; i++)
    val[i] = comp[2 * i] < comp[2 * i + 1];
  return true;
}`;

/** Líneas donde empieza cada bloque de twoSatCode. */
const TARJAN_OFFSET = 6;

type Highlights = Record<string, CellRole>;

export function* twoSat(graph: Graph): Generator<Step, void, undefined> {
  const clauses = graph.clauses ?? [];
  const lits = graph.nodes.map((n) => n.id);
  const n = lits.length / 2;
  const clauseChips: StructureSnapshot = {
    name: 'Cláusulas',
    items: clauses.map(([a, b]) => `(${litName(a)} ∨ ${litName(b)})`),
  };

  // Fase 1: construir el grafo de implicaciones cláusula a cláusula.
  const built: { from: number; to: number }[] = [];
  const builtKeys = new Set<string>();
  const view = (
    line: number,
    note: string,
    focus: number[] = [],
    active: string | undefined = undefined,
  ): Step => {
    const edgeStates: Record<string, EdgeState> = {};
    for (const e of built) edgeStates[edgeKey(e.from, e.to, true)] = 'default';
    if (active) edgeStates[active] = 'active';
    const nodeStates: Record<number, NodeState> = {};
    for (const id of lits) nodeStates[id] = focus.includes(id) ? 'frontier' : 'default';
    return {
      line,
      note,
      graph: { directed: true, nodes: graph.nodes, edges: built.map((e) => ({ ...e })) },
      nodeStates,
      edgeStates,
      structures: [clauseChips, { name: 'Aristas del grafo', items: built.map((e) => `${litName(e.from)}→${litName(e.to)}`) }],
    };
  };

  yield view(
    1,
    `Fórmula: ${formulaText(clauses)}. Hay ${n} variables, así que el grafo de implicaciones tiene ${2 * n} vértices, uno por literal (x y ¬x). Todavía no tiene aristas.`,
  );

  for (const [k, [a, b]] of clauses.entries()) {
    yield view(2, `addClause(${litName(a)}, ${litName(b)}): cláusula ${k + 1}, (${litName(a)} ∨ ${litName(b)}). Si un literal es falso, el otro tiene que ser verdadero.`, [a, b]);
    for (const [line, from, to] of [
      [3, a ^ 1, b],
      [4, b ^ 1, a],
    ] as const) {
      const key = `${from}-${to}`;
      if (builtKeys.has(key)) {
        yield view(line, `${litName(from)} → ${litName(to)} ya estaba en el grafo; no se repite.`, [a, b]);
        continue;
      }
      builtKeys.add(key);
      built.push({ from, to });
      yield view(
        line,
        `Añadimos ${litName(from)} → ${litName(to)}: si ${litName(from ^ 1)} es falso, es decir ${litName(from)} es verdadero, entonces ${litName(to)} tiene que serlo.`,
        [a, b],
        edgeKey(from, to, true),
      );
    }
  }

  // Fase 2: componentes fuertemente conexas (Tarjan) sobre el grafo completo.
  const full: Graph = { directed: true, nodes: graph.nodes, edges: built };
  yield {
    ...view(
      35,
      `Grafo de implicaciones completo: ${2 * n} vértices y ${built.length} aristas. El grafo es simétrico: por cada arista u → v hay también una ¬v → ¬u. Ejecutamos Tarjan sobre él.`,
    ),
    graph: undefined,
  };
  const { comp, nComp } = yield* tarjanCore(full, TARJAN_OFFSET, [clauseChips]);

  // Fase 3: comprobar las parejas x, ¬x y construir la asignación.
  const val: (boolean | undefined)[] = Array(n).fill(undefined);
  let phase: 'check' | 'assign' = 'check';
  let focusVar = -1;
  let conflict = -1;

  const final = (line: number, note: string, highlights: Highlights = {}): Step => {
    const nodeStates: Record<number, NodeState> = {};
    const nodeLabels: Record<number, string> = {};
    for (const id of lits) {
      const i = id >> 1;
      const isTrue = val[i] === undefined ? undefined : (id % 2 === 0) === val[i];
      nodeStates[id] =
        conflict === i
          ? 'discarded'
          : focusVar === i
            ? 'current'
            : phase === 'assign' && isTrue === false
              ? 'default'
              : 'visited';
      nodeLabels[id] = `C${comp[id]}`;
    }
    const vars = Array.from({ length: n }, (_, i) => i);
    return {
      line,
      note,
      nodeStates,
      edgeStates: Object.fromEntries(built.map((e) => [edgeKey(e.from, e.to, true), 'default' as EdgeState])),
      nodeLabels,
      structures: [
        clauseChips,
        {
          name: 'Asignación',
          items: vars.filter((i) => val[i] !== undefined).map((i) => `x${i + 1} = ${val[i] ? 'V' : 'F'}`),
        },
      ],
      table: {
        title: 'Componentes de cada literal y valor de cada variable',
        rowLabels: ['comp[x]', 'comp[¬x]', 'valor'],
        colLabels: vars.map((i) => `x${i + 1}`),
        cells: [
          vars.map((i) => String(comp[2 * i])),
          vars.map((i) => String(comp[2 * i + 1])),
          vars.map((i) => (val[i] === undefined ? '–' : val[i] ? 'V' : 'F')),
        ],
        highlights,
      },
    };
  };

  focusVar = -1;
  yield final(
    35,
    `Tarjan terminó: ${nComp} componentes. Sus números son un orden topológico inverso del grafo de componentes: si hay un camino de C a C', entonces el número de C es mayor o igual que el de C'.`,
  );

  for (let i = 0; i < n; i++) {
    focusVar = i;
    const a = comp[2 * i];
    const b = comp[2 * i + 1];
    if (a === b) {
      yield final(
        37,
        `comp[${litName(2 * i)}] = comp[${litName(2 * i + 1)}] = ${a}: están en la misma componente.`,
        { [`0,${i}`]: 'active', [`1,${i}`]: 'active' },
      );
      conflict = i;
      focusVar = -1;
      yield final(
        38,
        `return false. Como ${litName(2 * i)} y ${litName(2 * i + 1)} se alcanzan mutuamente, ${litName(2 * i)} ⇒ ${litName(2 * i + 1)} y ${litName(2 * i + 1)} ⇒ ${litName(2 * i)}: ni verdadera ni falsa puede ser x${i + 1}. La fórmula no es satisfacible.`,
      );
      return;
    }
    yield final(
      37,
      `comp[${litName(2 * i)}] = ${a} ≠ comp[${litName(2 * i + 1)}] = ${b}: x${i + 1} y ¬x${i + 1} están en componentes distintas.`,
      { [`0,${i}`]: 'active', [`1,${i}`]: 'active' },
    );
  }

  phase = 'assign';
  for (let i = 0; i < n; i++) {
    focusVar = i;
    const a = comp[2 * i];
    const b = comp[2 * i + 1];
    val[i] = a < b;
    yield final(
      40,
      `val[${i}] = (comp[${litName(2 * i)}] = ${a}) < (comp[${litName(2 * i + 1)}] = ${b}) = ${val[i] ? 'verdadero' : 'falso'}. Con la numeración de Tarjan, el literal con número menor viene después en el orden topológico, y ese es el que se hace verdadero: x${i + 1} = ${val[i] ? 'V' : 'F'}.`,
      { [`2,${i}`]: 'updated' },
    );
  }

  focusVar = -1;
  const holds = (l: number) => val[l >> 1] === (l % 2 === 0);
  const ok = clauses.every(([a, b]) => holds(a) || holds(b));
  yield final(
    41,
    `return true. Asignación: ${Array.from({ length: n }, (_, i) => `x${i + 1} = ${val[i] ? 'V' : 'F'}`).join(', ')}.${
      ok ? ' Cada cláusula tiene al menos un literal verdadero.' : ''
    }`,
  );
}