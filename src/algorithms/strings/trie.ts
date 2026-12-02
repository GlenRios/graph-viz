import type { EdgeState, Graph, NodeState, Step, WordOp } from '../../engine/types';
import { parseCode } from '../bst/treeCommon';
import type { LNode } from './layout';
import { ek, layoutNary } from './layout';

const parsed = parseCode(String.raw`struct Node {§node
  Node* next[26] = {};
  bool end = false;
};

void insert(Node* root, const string& w) {§insSig
  Node* t = root;§insInit
  for (char c : w) {§insFor
    if (!t->next[c - 'a'])§insMiss
      t->next[c - 'a'] = new Node();§insNew
    t = t->next[c - 'a'];§insGo
  }
  t->end = true;§insEnd
}

Node* walk(Node* root, const string& s) {§walkSig
  Node* t = root;§walkInit
  for (char c : s) {§walkFor
    if (!t->next[c - 'a']) return nullptr;§walkMiss
    t = t->next[c - 'a'];§walkGo
  }
  return t;§walkRet
}

bool search(Node* root, const string& w) {
  Node* t = walk(root, w);§seaWalk
  return t && t->end;§seaRet
}

bool prefix(Node* root, const string& p) {
  return walk(root, p) != nullptr;§preRet
}

// Devuelve true si t se puede quitar de su padre.
bool erase(Node* t, const string& w, int i) {§delSig
  if (i == (int)w.size()) {§delEnd
    t->end = false;§delClear
  } else {
    Node* c = t->next[w[i] - 'a'];§delChild
    if (!c) return false;§delAbsent
    if (erase(c, w, i + 1)) {§delRec
      delete c;
      t->next[w[i] - 'a'] = nullptr;§delCut
    }
  }
  return !t->end && noChildren(t);§delRet
}`);

/** Código mostrado; los pasos de la animación se enlazan a él por etiqueta (ver parseCode). */
export const trieCode = parsed.code;
const L = parsed.L;

interface TNode {
  uid: number;
  ch: string;
  kids: Map<string, TNode>;
  end: boolean;
}

const ALPHA = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

function wordsOf(root: TNode): string[] {
  const out: string[] = [];
  const go = (n: TNode, pre: string) => {
    if (n.end) out.push(pre);
    for (const c of [...n.kids.keys()].sort(ALPHA)) go(n.kids.get(c)!, pre + c);
  };
  go(root, '');
  return out;
}

const opText = (op: WordOp): string =>
  `${{ insert: 'insert', search: 'search', prefix: 'prefix', delete: 'erase' }[op.kind]}("${op.word}")`;

export function* trie(graph: Graph): Generator<Step, void, undefined> {
  const ops = graph.wordOps ?? [];
  let uid = 0;
  const mk = (ch: string): TNode => ({ uid: ++uid, ch, kids: new Map(), end: false });
  const root = mk('');
  let opLabel = '–';
  /** Camino que sigue el algoritmo (de la raíz hacia abajo). */
  let path: TNode[] = [root];

  const snap = (
    line: number,
    note: string,
    ex: { states?: Record<number, NodeState>; edges?: Record<string, EdgeState>; word?: string; focus?: number[] } = {},
  ): Step => {
    const toL = (n: TNode): LNode => ({
      uid: n.uid,
      text: n === root ? 'ε' : '',
      kids: [...n.kids.keys()].sort(ALPHA).map((c) => ({ label: c, node: toL(n.kids.get(c)!) })),
    });
    const { graph: g, edgeLabels } = layoutNary(toL(root));
    const ids = new Set(g.nodes.map((n) => n.id));
    const nodeStates: Record<number, NodeState> = {};
    const edgeStates: Record<string, EdgeState> = {};
    path.forEach((n, i) => {
      if (ids.has(n.uid)) nodeStates[n.uid] = i === path.length - 1 ? 'current' : 'frontier';
      if (i > 0 && n.uid > 0) {
        const key = ek(path[i - 1].uid, n.uid);
        if (key in edgeLabels) edgeStates[key] = 'active';
      }
    });
    for (const [id, st] of Object.entries(ex.states ?? {})) if (ids.has(Number(id))) nodeStates[Number(id)] = st;
    for (const [k, st] of Object.entries(ex.edges ?? {})) if (k in edgeLabels) edgeStates[k] = st;
    const nodeLabels: Record<number, string> = {};
    const mark = (n: TNode) => {
      if (n.end) nodeLabels[n.uid] = 'fin';
      n.kids.forEach(mark);
    };
    mark(root);
    const words = wordsOf(root);
    return {
      line,
      note,
      graph: g,
      nodeStates,
      edgeStates,
      edgeLabels,
      nodeLabels,
      focus: ex.focus?.filter((id) => ids.has(id)),
      structures: [
        { name: 'Operación', items: [opLabel] },
        ...(ex.word !== undefined ? [{ name: 'Palabra', items: [ex.word] }] : []),
        { name: 'Palabras guardadas', items: words.length > 0 ? words : ['(ninguna)'] },
      ],
    };
  };

  /** Recorre w desde la raíz como `walk`; devuelve el nodo final o null. Deja en `path` lo recorrido. */
  function* walk(w: string, sigNote: string): Generator<Step, TNode | null> {
    yield snap(L.walkSig, sigNote, { word: w });
    let t = root;
    path = [root];
    yield snap(L.walkInit, 'Empezamos en la raíz, que representa la cadena vacía.', { word: w });
    for (let i = 0; i < w.length; i++) {
      const c = w[i];
      yield snap(L.walkFor, `Siguiente carácter: «${c}» (lleva leído «${w.slice(0, i)}»).`, { word: w });
      const nx = t.kids.get(c);
      if (!nx) {
        yield snap(L.walkMiss, `El nodo no tiene hijo por «${c}»: ninguna palabra guardada empieza por «${w.slice(0, i + 1)}». walk devuelve nullptr.`, {
          word: w,
          states: { [t.uid]: 'discarded' },
        });
        return null;
      }
      t = nx;
      path.push(t);
      yield snap(L.walkGo, `Hay hijo por «${c}»: bajamos a él. Llevamos «${w.slice(0, i + 1)}».`, { word: w });
    }
    yield snap(L.walkRet, `Se leyó toda la cadena «${w}» y el camino existe: walk devuelve ese nodo.`, {
      word: w,
      states: { [t.uid]: 'alt' },
    });
    return t;
  }

  function* erase(t: TNode, w: string, i: number): Generator<Step, boolean> {
    yield snap(L.delSig, `erase(t, «${w}», ${i}): ya consumimos «${w.slice(0, i)}».`, { word: w });
    if (i === w.length) {
      const was = t.end;
      t.end = false;
      yield snap(
        L.delClear,
        was
          ? `Llegamos al final de «${w}»: se quita la marca de fin de palabra.`
          : `Llegamos al final de «${w}», pero este nodo no marcaba fin de palabra: «${w}» no estaba guardada y no se cambia nada.`,
        { word: w, states: { [t.uid]: 'alt' } },
      );
    } else {
      const c = w[i];
      const ch = t.kids.get(c);
      yield snap(L.delChild, `Miramos el hijo por «${c}».`, { word: w });
      if (!ch) {
        yield snap(L.delAbsent, `No hay hijo por «${c}»: la palabra no estaba guardada. Se devuelve false y no se cambia nada.`, {
          word: w,
          states: { [t.uid]: 'discarded' },
        });
        return false;
      }
      path.push(ch);
      const cut = yield* erase(ch, w, i + 1);
      path.pop();
      if (cut) {
        yield snap(L.delRec, `La llamada sobre el hijo «${c}» devolvió true: ese nodo ya no sirve para ninguna palabra.`, {
          word: w,
          states: { [ch.uid]: 'discarded' },
          edges: { [ek(t.uid, ch.uid)]: 'discarded' },
        });
        t.kids.delete(c);
        yield snap(L.delCut, `Se borra el hijo y se desengancha de su padre.`, { word: w });
      } else {
        yield snap(L.delRec, `La llamada sobre el hijo «${c}» devolvió false: ese nodo sigue haciendo falta (marca el fin de otra palabra o tiene hijos).`, {
          word: w,
        });
      }
    }
    const res = !t.end && t.kids.size === 0;
    yield snap(
      L.delRet,
      res
        ? 'No marca fin de palabra y no tiene hijos: devuelve true (su padre lo borrará).'
        : t.end
          ? 'Marca el fin de otra palabra: devuelve false.'
          : 'Todavía tiene hijos: devuelve false.',
      { word: w },
    );
    return res;
  }

  yield snap(
    L.node,
    ops.length === 0
      ? 'Trie vacío: solo la raíz.'
      : `Empezamos con el trie vacío (solo la raíz) y aplicamos ${ops.length} operaciones, una tras otra.`,
  );
  for (let k = 0; k < ops.length; k++) {
    const op = ops[k];
    const w = op.word;
    opLabel = `${opText(op)} (${k + 1} de ${ops.length})`;
    path = [root];
    if (op.kind === 'insert') {
      yield snap(L.insSig, `${opText(op)}: recorremos la palabra y creamos los nodos que falten.`, { word: w });
      let t = root;
      yield snap(L.insInit, 'Empezamos en la raíz.', { word: w });
      for (let i = 0; i < w.length; i++) {
        const c = w[i];
        yield snap(L.insFor, `Siguiente carácter: «${c}».`, { word: w });
        const has = t.kids.has(c);
        yield snap(L.insMiss, has ? `Ya hay hijo por «${c}»: se reutiliza el prefijo «${w.slice(0, i + 1)}».` : `No hay hijo por «${c}»: hay que crearlo.`, {
          word: w,
        });
        if (!has) {
          const n = mk(c);
          t.kids.set(c, n);
          yield snap(L.insNew, `Se crea el nodo del prefijo «${w.slice(0, i + 1)}» y se cuelga con la arista «${c}».`, {
            word: w,
            states: { [n.uid]: 'visited' },
          });
        }
        t = t.kids.get(c)!;
        path.push(t);
        yield snap(L.insGo, `Bajamos al hijo por «${c}».`, { word: w });
      }
      const already = t.end;
      t.end = true;
      yield snap(
        L.insEnd,
        already
          ? `El nodo ya marcaba el fin de «${w}»: no cambia nada.`
          : `Se marca este nodo como fin de palabra: «${w}» queda guardada.`,
        { word: w, states: { [t.uid]: 'visited' } },
      );
    } else if (op.kind === 'search' || op.kind === 'prefix') {
      const isSearch = op.kind === 'search';
      const t = yield* walk(w, `${opText(op)}: seguimos los caracteres de «${w}» desde la raíz.`);
      if (isSearch) {
        yield snap(L.seaWalk, t ? 'walk encontró el nodo del texto; falta ver si marca el fin de una palabra.' : 'walk devolvió nullptr.', { word: w });
        const found = t !== null && t.end;
        yield snap(
          L.seaRet,
          found
            ? `El nodo marca fin de palabra: search devuelve true, «${w}» está guardada.`
            : t
              ? `El nodo existe pero no marca fin de palabra: search devuelve false («${w}» solo es prefijo de otras palabras).`
              : `search devuelve false: «${w}» no está guardada.`,
          { word: w, states: t ? { [t.uid]: found ? 'visited' : 'discarded' } : {} },
        );
      } else {
        yield snap(
          L.preRet,
          t
            ? `El camino existe: prefix devuelve true, alguna palabra guardada empieza por «${w}».`
            : `El camino no existe: prefix devuelve false.`,
          { word: w, states: t ? { [t.uid]: 'visited' } : {} },
        );
      }
    } else {
      const cut = yield* erase(root, w, 0);
      path = [root];
      yield snap(L.delRet, `${opText(op)} terminada${cut ? ' (el trie quedó vacío)' : ''}.`, { word: w });
    }
  }
}
