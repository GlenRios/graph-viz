import type { Graph, NodeState, Step } from '../../engine/types';
import type { BNode, SnapEx } from './treeCommon';
import { buildStep, opText, opsOf, parseCode } from './treeCommon';

const parsed = parseCode(String.raw`struct Node {§node
  int key;
  Node *left = nullptr, *right = nullptr, *p = nullptr;
};
Node* root = nullptr;

void rotate(Node* x) {§rotSig
  Node* y = x->p;
  Node* z = y->p;
  if (x == y->left) {
    y->left = x->right;
    if (x->right) x->right->p = y;
    x->right = y;
  } else {
    y->right = x->left;
    if (x->left) x->left->p = y;
    x->left = y;
  }
  y->p = x;
  x->p = z;
  if (!z) root = x;
  else if (z->left == y) z->left = x;
  else z->right = x;
}

void splay(Node* x) {§splaySig
  while (x->p) {§splayLoop
    Node* y = x->p;
    Node* z = y->p;§splayYZ
    if (z) rotate((x == y->left) == (y == z->left) ? y : x);§splayFirst
    rotate(x);§splayRot
  }
}

Node* find(int k) {§findSig
  Node *t = root, *last = nullptr;
  while (t && t->key != k) {§findLoop
    last = t;
    t = k < t->key ? t->left : t->right;§findStep
  }
  if (t) splay(t);§findSplayT
  else if (last) splay(last);§findSplayLast
  return t;§findRet
}

void insert(int k) {§insSig
  Node *t = root, *last = nullptr;
  while (t) {§insLoop
    last = t;
    if (k == t->key) { splay(t); return; }§insDup
    t = k < t->key ? t->left : t->right;§insStep
  }
  Node* x = new Node{k};§insNew
  x->p = last;
  if (!last) root = x;§insRoot
  else if (k < last->key) last->left = x;§insLeft
  else last->right = x;§insRight
  splay(x);§insSplay
}

void erase(int k) {§delSig
  find(k);§delFind
  if (!root || root->key != k) return;§delNone
  Node *l = root->left, *r = root->right;§delSplit
  delete root;
  if (l) l->p = nullptr;
  if (r) r->p = nullptr;
  root = l;§delRoot
  if (!l) { root = r; return; }§delNoL
  Node* m = root;
  while (m->right) m = m->right;§delMax
  splay(m);§delSplayM
  root->right = r;§delJoin
  if (r) r->p = root;
}`);

/** Código mostrado; los pasos de la animación se enlazan a él por etiqueta (ver parseCode). */
export const splayCode = parsed.code;
const L = parsed.L;

interface Node extends BNode {
  left: Node | null;
  right: Node | null;
  p: Node | null;
}

type States = Record<number, NodeState>;

export function* splayTree(graph: Graph): Generator<Step, void, undefined> {
  const ops = opsOf(graph);
  let root: Node | null = null;
  let uid = 0;
  let rotations = 0;
  /** Camino recorrido por una búsqueda, de la raíz hacia abajo. */
  const path: Node[] = [];
  /** Segundo árbol cuando el borrado parte el árbol en dos. */
  let more: Node[] = [];
  let opLabel = '';
  let opName = '';

  const mk = (key: number): Node => ({ uid: ++uid, key, left: null, right: null, p: null });
  const depthOf = (n: Node): number => (n.p ? 1 + depthOf(n.p) : 0);

  const snap = (line: number, note: string, states?: States, extra: SnapEx['extra'] = []): Step =>
    buildStep({
      root,
      line,
      note,
      op: opLabel,
      stack: path,
      ex: {
        states,
        more,
        extra: [...extra, { name: 'Rotaciones en esta operación', items: [rotations] }],
      },
    });

  /** Sube x sobre su padre (una rotación simple). */
  const rotate = (x: Node) => {
    const y = x.p as Node;
    const z = y.p;
    if (x === y.left) {
      y.left = x.right;
      if (x.right) x.right.p = y;
      x.right = y;
    } else {
      y.right = x.left;
      if (x.left) x.left.p = y;
      x.left = y;
    }
    y.p = x;
    x.p = z;
    if (!z) root = x;
    else if (z.left === y) z.left = x;
    else z.right = x;
    rotations++;
  };

  function* splay(x: Node): Generator<Step, void, undefined> {
    path.length = 0;
    while (x.p) {
      const y: Node = x.p;
      const z: Node | null = y.p;
      const sameSide = z ? (x === y.left) === (y === z.left) : false;
      const kind = !z ? 'zig' : sameSide ? 'zig-zig' : 'zig-zag';
      const depth = { name: 'Profundidad de x', items: [depthOf(x)] };
      yield snap(
        L.splayYZ,
        !z
          ? `y = x->p = ${y.key}, y z = y->p es nulo: y es la raíz. Paso "zig": una sola rotación de x sobre y.`
          : sameSide
            ? `y = x->p = ${y.key}, z = y->p = ${z.key}. x e y son hijos del mismo lado: paso "zig-zig". Se rota primero y sobre z y después x sobre y.`
            : `y = x->p = ${y.key}, z = y->p = ${z.key}. x e y son hijos de lados distintos: paso "zig-zag". Se rota x sobre y y después x sobre z, para que x suba dos niveles.`,
        { [x.uid]: 'current', [y.uid]: 'frontier', ...(z ? { [z.uid]: 'alt' } : {}) },
        [depth],
      );
      if (z) {
        const first = sameSide ? y : x;
        rotate(first);
        yield snap(
          L.splayFirst,
          kind === 'zig-zig'
            ? `rotate(y): ${y.key} sube sobre ${z.key}. Todavía x = ${x.key} cuelga de ${y.key}.`
            : `rotate(x): ${x.key} sube sobre ${y.key}; ahora x es hijo de ${z.key}.`,
          { [x.uid]: 'current', [y.uid]: 'frontier', [z.uid]: 'alt' },
          [{ name: 'Profundidad de x', items: [depthOf(x)] }],
        );
      }
      rotate(x);
      yield snap(
        L.splayRot,
        !z
          ? `rotate(x): ${x.key} sube sobre ${y.key} y queda en la raíz.`
          : kind === 'zig-zig'
            ? `rotate(x): ${x.key} sube sobre ${y.key}. En total ha subido dos niveles.`
            : `rotate(x): ${x.key} sube sobre ${z.key}. En total ha subido dos niveles.`,
        { [x.uid]: 'current' },
        [{ name: 'Profundidad de x', items: [depthOf(x)] }],
      );
    }
    yield snap(
      L.splayLoop,
      `x->p es nulo: x = ${x.key} es la raíz y el bucle termina.`,
      { [x.uid]: 'current' },
      [{ name: 'Profundidad de x', items: [0] }],
    );
  }

  /** Bajada de una búsqueda; deja el camino en `path` y devuelve el nodo hallado y el último visitado. */
  function* descend(k: number, lines: { loop: number; step: number }): Generator<Step, { t: Node | null; last: Node | null }> {
    let t = root;
    let last: Node | null = null;
    path.length = 0;
    if (t) path.push(t);
    while (t && t.key !== k) {
      yield snap(lines.loop, `t = ${t.key} ≠ ${k}: seguimos bajando. last = ${t.key}.`);
      last = t;
      const goLeft = k < t.key;
      t = goLeft ? t.left : t.right;
      if (t) path.push(t);
      yield snap(
        lines.step,
        `${k} ${goLeft ? '<' : '>'} ${last.key}: t pasa al hijo ${goLeft ? 'izquierdo' : 'derecho'} de ${last.key}${t ? `, que es ${t.key}` : ', que es nulo'}.`,
      );
    }
    return { t, last };
  }

  function* find(k: number): Generator<Step, Node | null> {
    yield snap(L.findSig, `${opName}: empezamos con t = root${root ? ` = ${root.key}` : ', pero el árbol está vacío'}.`);
    const { t, last } = yield* descend(k, { loop: L.findLoop, step: L.findStep });
    if (t) {
      yield snap(L.findSplayT, `t->key = ${k}: lo hemos encontrado. splay(t) lo sube hasta la raíz.`, { [t.uid]: 'visited' });
      yield* splay(t);
    } else if (last) {
      yield snap(
        L.findSplayLast,
        `t es nulo: ${k} no está. Aun así se hace splay(last) con el último nodo visitado, ${last.key}: así el coste de la búsqueda fallida también se compensa.`,
        { [last.uid]: 'visited' },
      );
      yield* splay(last);
    }
    path.length = 0;
    yield snap(L.findRet, t ? `return t: ${k} está en la raíz.` : `return nullptr: ${k} no está en el árbol.`, t ? { [t.uid]: 'visited' } : {});
    return t;
  }

  function* insert(k: number): Generator<Step, void, undefined> {
    let t = root;
    let last: Node | null = null;
    path.length = 0;
    if (t) path.push(t);
    yield snap(L.insSig, `${opName}: empezamos con t = root${t ? ` = ${t.key}` : ', pero el árbol está vacío'}.`);
    while (t) {
      yield snap(L.insLoop, `t = ${t.key} no es nulo: seguimos. last = ${t.key}.`);
      last = t;
      if (k === t.key) {
        yield snap(L.insDup, `${k} = ${t.key}: la clave ya está. No se inserta otra, pero splay(t) la sube a la raíz.`, { [t.uid]: 'visited' });
        yield* splay(t);
        return;
      }
      const goLeft = k < t.key;
      t = goLeft ? t.left : t.right;
      if (t) path.push(t);
      yield snap(
        L.insStep,
        `${k} ${goLeft ? '<' : '>'} ${last.key}: t pasa al hijo ${goLeft ? 'izquierdo' : 'derecho'} de ${last.key}${t ? `, que es ${t.key}` : ', que es nulo: aquí va el nodo nuevo'}.`,
      );
    }
    const x = mk(k);
    yield snap(L.insNew, `x = new Node{${k}}: se crea el nodo nuevo (todavía sin enlazar al árbol).`);
    x.p = last;
    if (!last) {
      root = x;
      yield snap(L.insRoot, `last es nulo: el árbol estaba vacío y x = ${k} es la raíz.`, { [x.uid]: 'visited' });
    } else if (k < last.key) {
      last.left = x;
      yield snap(L.insLeft, `${k} < ${last.key}: x se cuelga como hijo izquierdo de ${last.key}.`, { [x.uid]: 'visited' });
    } else {
      last.right = x;
      yield snap(L.insRight, `${k} > ${last.key}: x se cuelga como hijo derecho de ${last.key}.`, { [x.uid]: 'visited' });
    }
    yield snap(L.insSplay, `splay(x): subimos el nodo recién insertado hasta la raíz.`, { [x.uid]: 'visited' });
    yield* splay(x);
  }

  function* erase(k: number): Generator<Step, void, undefined> {
    yield snap(L.delSig, `${opName}: primero find(${k}) deja ${k} en la raíz si está.`);
    yield* find(k);
    const found = root !== null && root.key === k;
    yield snap(
      L.delNone,
      found ? `root->key = ${k}: ${k} está en la raíz y se puede borrar.` : `${k} no está en el árbol (la raíz es ${root?.key ?? 'nula'}): return, no hay nada que borrar.`,
      found && root ? { [root.uid]: 'discarded' } : {},
    );
    if (!found || !root) return;
    const l = root.left;
    const r = root.right;
    yield snap(
      L.delSplit,
      `l = root->left${l ? ` (raíz ${l.key})` : ' (vacío)'}, r = root->right${r ? ` (raíz ${r.key})` : ' (vacío)'}. Quitando la raíz quedan dos árboles de búsqueda, con todas las claves de l menores que las de r.`,
      { [root.uid]: 'discarded', ...(l ? { [l.uid]: 'alt' } : {}), ...(r ? { [r.uid]: 'frontier' } : {}) },
    );
    if (l) l.p = null;
    if (r) r.p = null;
    root = l;
    more = r ? [r] : [];
    if (!l) {
      root = r;
      more = [];
      yield snap(L.delNoL, `root = l es nulo: no hay subárbol izquierdo y la raíz nueva es r${r ? ` = ${r.key}` : ', o sea, el árbol queda vacío'}.`, r ? { [r.uid]: 'alt' } : {});
      return;
    }
    yield snap(L.delRoot, `Se borra la raíz y root = l: se dibujan los dos árboles, l a la izquierda y r a la derecha.`, {
      [l.uid]: 'alt',
      ...(r ? { [r.uid]: 'frontier' } : {}),
    });
    let m: Node = l;
    path.length = 0;
    path.push(m);
    for (;;) {
      const next: Node | null = m.right;
      yield snap(
        L.delMax,
        next ? `m = ${m.key} tiene hijo derecho (${next.key}): m baja a ${next.key}.` : `m = ${m.key} no tiene hijo derecho: es el máximo de l, y es menor que todas las claves de r.`,
      );
      if (!next) break;
      m = next;
      path.push(m);
    }
    path.length = 0;
    yield snap(L.delSplayM, `splay(m): sube el máximo de l hasta la raíz de su árbol. Al ser el máximo, se queda sin hijo derecho.`, { [m.uid]: 'current' });
    yield* splay(m);
    path.length = 0;
    const root2: Node = root as Node;
    root2.right = r;
    if (r) r.p = root2;
    more = [];
    yield snap(L.delJoin, `root->right = r: el árbol r cuelga a la derecha de la nueva raíz ${root2.key}. Terminamos con un único árbol.`, {
      [root2.uid]: 'alt',
    });
  }

  opLabel = '–';
  yield snap(
    L.node,
    ops.length === 0
      ? 'Árbol vacío.'
      : `Empezamos con el árbol vacío y aplicamos ${ops.length} operaciones. Un árbol splay no guarda ninguna información de equilibrio: después de cada acceso, el nodo tocado se sube a la raíz mediante rotaciones.`,
  );
  for (let i = 0; i < ops.length; i++) {
    const op = ops[i];
    opName = opText(op);
    opLabel = `${opName} (${i + 1} de ${ops.length})`;
    rotations = 0;
    path.length = 0;
    more = [];
    if (op.kind === 'insert') yield* insert(op.key);
    else if (op.kind === 'search') yield* find(op.key);
    else yield* erase(op.key);
    path.length = 0;
  }
}
