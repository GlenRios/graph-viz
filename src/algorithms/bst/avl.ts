import type { Graph, NodeState, Step } from '../../engine/types';
import type { BNode } from './treeCommon';
import { buildStep, opText, opsOf, parseCode, searchSteps } from './treeCommon';

const parsed = parseCode(String.raw`struct Node {§node
  int key, h = 1;
  Node *left = nullptr, *right = nullptr;
};

int height(Node* t) { return t ? t->h : 0; }
void upd(Node* t) { t->h = 1 + max(height(t->left), height(t->right)); }
int bal(Node* t) { return height(t->left) - height(t->right); }

Node* rotR(Node* y) {§rotRSig
  Node* x = y->left;§rotRx
  y->left = x->right; x->right = y;§rotRlink
  upd(y); upd(x);§rotRupd
  return x;
}

Node* rotL(Node* x) {§rotLSig
  Node* y = x->right;§rotLy
  x->right = y->left; y->left = x;§rotLlink
  upd(x); upd(y);§rotLupd
  return y;
}

Node* rebalance(Node* t) {§rebSig
  upd(t);§rebUpd
  if (bal(t) > 1) {§rebLeftHeavy
    if (bal(t->left) < 0) t->left = rotL(t->left);§rebLR
    return rotR(t);§rebRotR
  }
  if (bal(t) < -1) {§rebRightHeavy
    if (bal(t->right) > 0) t->right = rotR(t->right);§rebRL
    return rotL(t);§rebRotL
  }
  return t;§rebRet
}

Node* insert(Node* t, int k) {§insSig
  if (!t) return new Node{k};§insNew
  if (k < t->key) t->left = insert(t->left, k);§insLeft
  else if (k > t->key) t->right = insert(t->right, k);§insRight
  else return t;§insDup
  return rebalance(t);§insReb
}

Node* search(Node* t, int k) {§seaSig
  while (t && t->key != k)§seaWhile
    t = k < t->key ? t->left : t->right;§seaStep
  return t;§seaRet
}

Node* erase(Node* t, int k) {§delSig
  if (!t) return nullptr;§delNull
  if (k < t->key) t->left = erase(t->left, k);§delLeft
  else if (k > t->key) t->right = erase(t->right, k);§delRight
  else if (!t->left || !t->right) {§delOne
    Node* c = t->left ? t->left : t->right;§delChild
    delete t;
    return c;§delRetC
  } else {
    Node* s = t->right;§delSucc
    while (s->left) s = s->left;§delMin
    t->key = s->key;§delCopy
    t->right = erase(t->right, s->key);§delRec
  }
  return rebalance(t);§delReb
}`);

/** Código mostrado; los pasos de la animación se enlazan a él por etiqueta (ver parseCode). */
export const avlCode = parsed.code;
const L = parsed.L;

interface Node extends BNode {
  h: number;
  left: Node | null;
  right: Node | null;
}

type States = Record<number, NodeState>;

export function* avl(graph: Graph): Generator<Step, void, undefined> {
  const ops = opsOf(graph);
  let root: Node | null = null;
  let uid = 0;
  let rotations = 0;
  const stack: Node[] = [];
  let opLabel = '';
  let opName = '';

  const H = (t: Node | null): number => (t ? t.h : 0);
  const upd = (t: Node) => {
    t.h = 1 + Math.max(H(t.left), H(t.right));
  };
  const bal = (t: Node): number => H(t.left) - H(t.right);
  const mk = (key: number): Node => ({ uid: ++uid, key, h: 1, left: null, right: null });

  /** Altura almacenada de cada nodo, para escribirla sobre él. */
  const heights = (): Record<number, string> => {
    const out: Record<number, string> = {};
    const go = (n: Node | null) => {
      if (!n) return;
      out[n.uid] = String(n.h);
      go(n.left);
      go(n.right);
    };
    go(root);
    return out;
  };

  const snap = (line: number, note: string, states?: States): Step =>
    buildStep({
      root,
      line,
      note,
      op: opLabel,
      stack,
      ex: {
        states,
        labels: heights(),
        extra: [
          { name: 'Altura del árbol', items: [H(root)] },
          { name: 'Rotaciones hechas', items: [rotations] },
        ],
      },
    });

  /** Rotación a la derecha en y: su hijo izquierdo x sube. */
  function* rotR(y: Node, link: (n: Node) => void, also: States): Generator<Step, Node> {
    const x = y.left as Node;
    rotations++;
    yield snap(L.rotRx, `x = y->left: x = ${x.key} es el hijo que va a subir; y = ${y.key} bajará.`, {
      ...also,
      [y.uid]: 'discarded',
      [x.uid]: 'alt',
    });
    const moved = x.right;
    y.left = x.right;
    x.right = y;
    link(x);
    yield snap(
      L.rotRlink,
      `y->left = x->right; x->right = y: ${x.key} pasa a ser la raíz de este subárbol y ${y.key} su hijo derecho.${
        moved ? ` El subárbol que colgaba a la derecha de ${x.key} (con raíz ${moved.key}) pasa a colgar a la izquierda de ${y.key}.` : ''
      } El recorrido inorden no cambia.`,
      { ...also, [y.uid]: 'discarded', [x.uid]: 'alt' },
    );
    upd(y);
    upd(x);
    yield snap(
      L.rotRupd,
      `upd(y); upd(x): se recalculan primero la altura de ${y.key}, que ahora es hijo, y después la de ${x.key}: h(${y.key}) = ${y.h}, h(${x.key}) = ${x.h}.`,
      { ...also, [y.uid]: 'discarded', [x.uid]: 'alt' },
    );
    return x;
  }

  /** Rotación a la izquierda en x: su hijo derecho y sube. */
  function* rotL(x: Node, link: (n: Node) => void, also: States): Generator<Step, Node> {
    const y = x.right as Node;
    rotations++;
    yield snap(L.rotLy, `y = x->right: y = ${y.key} es el hijo que va a subir; x = ${x.key} bajará.`, {
      ...also,
      [x.uid]: 'discarded',
      [y.uid]: 'alt',
    });
    const moved = y.left;
    x.right = y.left;
    y.left = x;
    link(y);
    yield snap(
      L.rotLlink,
      `x->right = y->left; y->left = x: ${y.key} pasa a ser la raíz de este subárbol y ${x.key} su hijo izquierdo.${
        moved ? ` El subárbol que colgaba a la izquierda de ${y.key} (con raíz ${moved.key}) pasa a colgar a la derecha de ${x.key}.` : ''
      } El recorrido inorden no cambia.`,
      { ...also, [x.uid]: 'discarded', [y.uid]: 'alt' },
    );
    upd(x);
    upd(y);
    yield snap(
      L.rotLupd,
      `upd(x); upd(y): se recalculan primero la altura de ${x.key}, que ahora es hijo, y después la de ${y.key}: h(${x.key}) = ${x.h}, h(${y.key}) = ${y.h}.`,
      { ...also, [x.uid]: 'discarded', [y.uid]: 'alt' },
    );
    return y;
  }

  function* rebalance(t: Node, link: (n: Node) => void): Generator<Step, Node> {
    upd(t);
    const hl = H(t.left);
    const hr = H(t.right);
    const b = hl - hr;
    const calc = `upd(t): h(${t.key}) = 1 + max(${hl}, ${hr}) = ${t.h}; bal(${t.key}) = ${hl} − ${hr} = ${b}`;
    if (b >= -1 && b <= 1) {
      yield snap(L.rebRet, `${calc}. |bal| ≤ 1: ${t.key} está equilibrado y no hay que rotar. return t.`, { [t.uid]: 'current' });
      return t;
    }
    yield snap(L.rebUpd, `${calc}.`, { [t.uid]: 'current' });
    const heavyLeft = b > 1;
    const child = (heavyLeft ? t.left : t.right) as Node;
    yield snap(
      heavyLeft ? L.rebLeftHeavy : L.rebRightHeavy,
      `bal(${t.key}) = ${b} ${heavyLeft ? '> 1' : '< −1'}: el subárbol ${heavyLeft ? 'izquierdo' : 'derecho'} es 2 más alto que el otro. ${t.key} está desequilibrado.`,
      { [t.uid]: 'discarded' },
    );
    const bc = bal(child);
    // Caso "zigzag": el hijo pesado se inclina hacia el lado contrario.
    const zigzag = heavyLeft ? bc < 0 : bc > 0;
    const grand = (heavyLeft ? child.right : child.left) as Node | null;
    if (zigzag && grand) {
      yield snap(
        heavyLeft ? L.rebLR : L.rebRL,
        `bal(${child.key}) = ${bc}: el hijo ${heavyLeft ? 'izquierdo' : 'derecho'} se inclina hacia el lado contrario (caso ${heavyLeft ? 'izquierda-derecha' : 'derecha-izquierda'}). Una sola rotación no sirve; primero rotamos en ${child.key} para que ${grand.key} suba y el caso quede reducido al simple.`,
        { [t.uid]: 'discarded', [grand.uid]: 'alt' },
      );
      const keep: States = { [t.uid]: 'discarded' };
      if (heavyLeft) t.left = yield* rotL(child, (n) => (t.left = n), keep);
      else t.right = yield* rotR(child, (n) => (t.right = n), keep);
    } else {
      yield snap(
        heavyLeft ? L.rebLR : L.rebRL,
        `bal(${child.key}) = ${bc}: el hijo ${heavyLeft ? 'izquierdo' : 'derecho'} no se inclina hacia el lado contrario (caso ${heavyLeft ? 'izquierda-izquierda' : 'derecha-derecha'}): basta una rotación simple en ${t.key}.`,
        { [t.uid]: 'discarded', [child.uid]: 'alt' },
      );
    }
    const top = heavyLeft ? yield* rotR(t, link, {}) : yield* rotL(t, link, {});
    yield snap(
      heavyLeft ? L.rebRotR : L.rebRotL,
      `return: ${top.key} es ahora la raíz de este subárbol, con altura ${top.h}.`,
      { [top.uid]: 'alt' },
    );
    return top;
  }

  function* ins(t: Node | null, k: number, link: (n: Node) => void): Generator<Step, Node> {
    if (t === null) {
      const n = mk(k);
      link(n);
      yield snap(L.insNew, `t es nulo: aquí va ${k}. Se crea el nodo, con altura 1, y se devuelve.`, { [n.uid]: 'visited' });
      return n;
    }
    stack.push(t);
    if (k < t.key) {
      yield snap(L.insLeft, `${k} < ${t.key}: bajamos al subárbol izquierdo de ${t.key}.`);
      t.left = yield* ins(t.left, k, (n) => (t.left = n));
    } else if (k > t.key) {
      yield snap(L.insRight, `${k} > ${t.key}: bajamos al subárbol derecho de ${t.key}.`);
      t.right = yield* ins(t.right, k, (n) => (t.right = n));
    } else {
      yield snap(L.insDup, `${k} = ${t.key}: la clave ya está. No se inserta nada y no cambia ninguna altura.`, { [t.uid]: 'visited' });
      stack.pop();
      return t;
    }
    yield snap(L.insReb, `Volvemos a ${t.key} con el subárbol ya actualizado: rebalance(${t.key}) comprueba si sigue equilibrado.`);
    const top = yield* rebalance(t, link);
    stack.pop();
    return top;
  }

  function* del(t: Node | null, k: number, link: (n: Node | null) => void): Generator<Step, Node | null> {
    if (t === null) {
      yield snap(L.delNull, `t es nulo: ${k} no está en el árbol y no hay nada que borrar.`);
      return null;
    }
    stack.push(t);
    if (k < t.key) {
      yield snap(L.delLeft, `${k} < ${t.key}: ${k} estaría en el subárbol izquierdo.`);
      t.left = yield* del(t.left, k, (n) => (t.left = n));
    } else if (k > t.key) {
      yield snap(L.delRight, `${k} > ${t.key}: ${k} estaría en el subárbol derecho.`);
      t.right = yield* del(t.right, k, (n) => (t.right = n));
    } else {
      const atMostOne = t.left === null || t.right === null;
      yield snap(
        L.delOne,
        atMostOne
          ? `t->key = ${k}: es el nodo que se borra y le falta algún hijo: el padre se quedará con el hijo que tenga.`
          : `t->key = ${k}: es el nodo que se borra y tiene dos hijos: lo sustituiremos por su sucesor.`,
        { [t.uid]: 'discarded' },
      );
      if (atMostOne) {
        const c = t.left ?? t.right;
        yield snap(L.delChild, c ? `c = ${c.key}, el único hijo de ${t.key}.` : `c = nulo: ${t.key} es una hoja.`, {
          [t.uid]: 'discarded',
          ...(c ? { [c.uid]: 'alt' } : {}),
        });
        stack.pop();
        link(c);
        yield snap(
          L.delRetC,
          c ? `return c: el padre enlaza ahora a ${c.key} en lugar de ${t.key}. Sus alturas se corregirán al volver.` : `return c: el padre queda sin ese hijo. Sus alturas se corregirán al volver.`,
          c ? { [c.uid]: 'alt' } : {},
        );
        return c;
      }
      let s = t.right as Node;
      yield snap(L.delSucc, `s = t->right = ${s.key}. El sucesor de ${k} es el menor del subárbol derecho.`, {
        [t.uid]: 'discarded',
        [s.uid]: 'alt',
      });
      for (;;) {
        const l: Node | null = s.left;
        yield snap(
          L.delMin,
          l ? `s = ${s.key} tiene hijo izquierdo (${l.key}): s baja a ${l.key}.` : `s = ${s.key} no tiene hijo izquierdo: es el sucesor de ${k}.`,
          { [t.uid]: 'discarded', [s.uid]: 'alt' },
        );
        if (!l) break;
        s = l;
      }
      t.key = s.key;
      yield snap(L.delCopy, `t->key = s->key: el nodo que tenía ${k} guarda ahora ${s.key} (que aparece dos veces hasta borrar s).`, {
        [s.uid]: 'alt',
      });
      yield snap(L.delRec, `erase(t->right, ${s.key}): borramos s del subárbol derecho.`, { [s.uid]: 'alt' });
      t.right = yield* del(t.right, s.key, (n) => (t.right = n));
    }
    yield snap(L.delReb, `Volvemos a ${t.key} con el subárbol ya actualizado: rebalance(${t.key}).`);
    const top = yield* rebalance(t, link);
    stack.pop();
    return top;
  }

  opLabel = '–';
  yield snap(
    L.node,
    ops.length === 0
      ? 'Árbol vacío.'
      : `Empezamos con el árbol vacío y aplicamos ${ops.length} operaciones. Cada nodo lleva escrita su altura h; el invariante es que las alturas de los dos hijos de cualquier nodo difieren como mucho en 1.`,
  );
  for (let i = 0; i < ops.length; i++) {
    const op = ops[i];
    opName = opText(op);
    opLabel = `${opName} (${i + 1} de ${ops.length})`;
    stack.length = 0;
    if (op.kind === 'insert') {
      yield snap(L.insSig, `${opName}: llamamos a insert(root, ${op.key}).`);
      root = yield* ins(root, op.key, (n) => (root = n));
      stack.length = 0;
      yield snap(L.insReb, `${opName} terminada: todos los nodos están equilibrados.`);
    } else if (op.kind === 'search') {
      yield* searchSteps({
        root,
        k: op.key,
        stack,
        snap: (line, note, ex) => snap(line, note, ex?.states),
        lines: { sig: L.seaSig, loop: L.seaWhile, step: L.seaStep, ret: L.seaRet },
        opName,
      });
      stack.length = 0;
    } else {
      yield snap(L.delSig, `${opName}: llamamos a erase(root, ${op.key}).`);
      root = yield* del(root, op.key, (n) => (root = n));
      stack.length = 0;
      yield snap(L.delReb, `${opName} terminada: todos los nodos están equilibrados.`);
    }
  }
}
