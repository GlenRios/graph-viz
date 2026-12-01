import type { Graph, NodeState, Step } from '../../engine/types';
import type { BNode } from './treeCommon';
import { buildStep, opText, opsOf, parseCode, searchSteps } from './treeCommon';

const parsed = parseCode(String.raw`struct Node {§node
  int key, pri;
  Node *left = nullptr, *right = nullptr;
};

Node* rotR(Node* y) {§rotRSig
  Node* x = y->left;
  y->left = x->right; x->right = y;
  return x;
}

Node* rotL(Node* x) {§rotLSig
  Node* y = x->right;
  x->right = y->left; y->left = x;
  return y;
}

Node* insert(Node* t, int k, int p) {§insSig
  if (!t) return new Node{k, p};§insNew
  if (k < t->key) {§insLeft
    t->left = insert(t->left, k, p);§insLeftRec
    if (t->left->pri > t->pri) t = rotR(t);§insLeftRot
  } else if (k > t->key) {§insRight
    t->right = insert(t->right, k, p);§insRightRec
    if (t->right->pri > t->pri) t = rotL(t);§insRightRot
  }
  return t;§insRet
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
  else {
    if (!t->left || !t->right) {§delLeaf
      Node* c = t->left ? t->left : t->right;§delChild
      delete t;
      return c;§delRetC
    }
    if (t->left->pri > t->right->pri) {§delCmp
      t = rotR(t);§delRotR
      t->right = erase(t->right, k);§delRecR
    } else {
      t = rotL(t);§delRotL
      t->left = erase(t->left, k);§delRecL
    }
  }
  return t;§delRet
}`);

/** Código mostrado; los pasos de la animación se enlazan a él por etiqueta (ver parseCode). */
export const treapCode = parsed.code;
const L = parsed.L;

interface Node extends BNode {
  pri: number;
  left: Node | null;
  right: Node | null;
}

type States = Record<number, NodeState>;

export function* treap(graph: Graph): Generator<Step, void, undefined> {
  const ops = opsOf(graph);
  let root: Node | null = null;
  let uid = 0;
  let rotations = 0;
  const stack: Node[] = [];
  let opLabel = '';
  let opName = '';

  const mk = (key: number, pri: number): Node => ({ uid: ++uid, key, pri, left: null, right: null });

  const priorities = (): Record<number, string> => {
    const out: Record<number, string> = {};
    const go = (n: Node | null) => {
      if (!n) return;
      out[n.uid] = String(n.pri);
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
      ex: { states, labels: priorities(), extra: [{ name: 'Rotaciones en esta operación', items: [rotations] }] },
    });

  const rotR = (y: Node): Node => {
    const x = y.left as Node;
    y.left = x.right;
    x.right = y;
    rotations++;
    return x;
  };
  const rotL = (x: Node): Node => {
    const y = x.right as Node;
    x.right = y.left;
    y.left = x;
    rotations++;
    return y;
  };

  function* ins(t: Node | null, k: number, p: number, link: (n: Node) => void): Generator<Step, Node> {
    if (t === null) {
      const n = mk(k, p);
      link(n);
      yield snap(L.insNew, `t es nulo: aquí va ${k}, con prioridad ${p}. Se crea como hoja, sin mirar su prioridad todavía.`, { [n.uid]: 'visited' });
      return n;
    }
    stack.push(t);
    let top = t;
    if (k < t.key) {
      yield snap(L.insLeft, `${k} < ${t.key}: bajamos al subárbol izquierdo de ${t.key}.`);
      t.left = yield* ins(t.left, k, p, (n) => (t.left = n));
      const c = t.left as Node;
      if (c.pri > t.pri) {
        top = rotR(t);
        link(top);
        stack[stack.length - 1] = top;
        yield snap(
          L.insLeftRot,
          `Al volver: la prioridad de ${c.key} (${c.pri}) es mayor que la de ${t.key} (${t.pri}), y el hijo no puede tener más prioridad que el padre. rotR(t): ${c.key} sube sobre ${t.key}.`,
          { [c.uid]: 'alt', [t.uid]: 'discarded' },
        );
      } else {
        yield snap(L.insLeftRot, `Al volver: la prioridad de ${c.key} (${c.pri}) no supera la de ${t.key} (${t.pri}): se cumple el orden de montículo y no se rota.`, { [t.uid]: 'current' });
      }
    } else if (k > t.key) {
      yield snap(L.insRight, `${k} > ${t.key}: bajamos al subárbol derecho de ${t.key}.`);
      t.right = yield* ins(t.right, k, p, (n) => (t.right = n));
      const c = t.right as Node;
      if (c.pri > t.pri) {
        top = rotL(t);
        link(top);
        stack[stack.length - 1] = top;
        yield snap(
          L.insRightRot,
          `Al volver: la prioridad de ${c.key} (${c.pri}) es mayor que la de ${t.key} (${t.pri}), y el hijo no puede tener más prioridad que el padre. rotL(t): ${c.key} sube sobre ${t.key}.`,
          { [c.uid]: 'alt', [t.uid]: 'discarded' },
        );
      } else {
        yield snap(L.insRightRot, `Al volver: la prioridad de ${c.key} (${c.pri}) no supera la de ${t.key} (${t.pri}): se cumple el orden de montículo y no se rota.`, { [t.uid]: 'current' });
      }
    } else {
      yield snap(L.insRet, `${k} = ${t.key}: la clave ya está. No se inserta nada.`, { [t.uid]: 'visited' });
    }
    stack.pop();
    return top;
  }

  function* del(t: Node | null, k: number, link: (n: Node | null) => void): Generator<Step, Node | null> {
    if (t === null) {
      yield snap(L.delNull, `t es nulo: ${k} no está en el árbol y no hay nada que borrar.`);
      return null;
    }
    stack.push(t);
    let top = t;
    if (k < t.key) {
      yield snap(L.delLeft, `${k} < ${t.key}: ${k} estaría en el subárbol izquierdo.`);
      t.left = yield* del(t.left, k, (n) => (t.left = n));
    } else if (k > t.key) {
      yield snap(L.delRight, `${k} > ${t.key}: ${k} estaría en el subárbol derecho.`);
      t.right = yield* del(t.right, k, (n) => (t.right = n));
    } else {
      if (t.left === null || t.right === null) {
        yield snap(L.delLeaf, `t->key = ${k} y le falta algún hijo: se puede quitar enlazando a su padre con el hijo que tenga. Es el caso al que queremos llegar.`, {
          [t.uid]: 'discarded',
        });
        const c = t.left ?? t.right;
        yield snap(L.delChild, c ? `c = ${c.key}, el único hijo de ${t.key}.` : `c = nulo: ${t.key} es una hoja.`, {
          [t.uid]: 'discarded',
          ...(c ? { [c.uid]: 'alt' } : {}),
        });
        stack.pop();
        link(c);
        yield snap(L.delRetC, c ? `return c: el padre enlaza a ${c.key} en lugar de ${t.key}, que desaparece.` : `return c: el padre queda sin ese hijo; ${t.key} desaparece.`, c ? { [c.uid]: 'alt' } : {});
        return c;
      }
      const l = t.left;
      const r = t.right;
      const goRight = l.pri > r.pri;
      yield snap(
        L.delCmp,
        `t->key = ${k} tiene dos hijos. Prioridades: izquierdo ${l.key} → ${l.pri}, derecho ${r.key} → ${r.pri}. Hay que bajar ${k} rotando hacia el hijo de mayor prioridad (${goRight ? l.key : r.key}), para que siga cumpliéndose el orden de montículo.`,
        { [t.uid]: 'discarded', [l.uid]: goRight ? 'alt' : 'default', [r.uid]: goRight ? 'default' : 'alt' },
      );
      if (goRight) {
        top = rotR(t);
        link(top);
        stack[stack.length - 1] = top;
        yield snap(L.delRotR, `rotR(t): ${l.key} sube sobre ${k}; ${k} pasa a ser su hijo derecho, un nivel más abajo.`, { [t.uid]: 'discarded', [l.uid]: 'alt' });
        yield snap(L.delRecR, `erase(t->right, ${k}): seguimos borrando ${k}, ahora en el subárbol derecho de ${top.key}.`, { [t.uid]: 'discarded' });
        top.right = yield* del(top.right, k, (n) => ((top as Node).right = n));
      } else {
        top = rotL(t);
        link(top);
        stack[stack.length - 1] = top;
        yield snap(L.delRotL, `rotL(t): ${r.key} sube sobre ${k}; ${k} pasa a ser su hijo izquierdo, un nivel más abajo.`, { [t.uid]: 'discarded', [r.uid]: 'alt' });
        yield snap(L.delRecL, `erase(t->left, ${k}): seguimos borrando ${k}, ahora en el subárbol izquierdo de ${top.key}.`, { [t.uid]: 'discarded' });
        top.left = yield* del(top.left, k, (n) => ((top as Node).left = n));
      }
    }
    stack.pop();
    return top;
  }

  opLabel = '–';
  yield snap(
    L.node,
    ops.length === 0
      ? 'Árbol vacío.'
      : `Empezamos con el árbol vacío y aplicamos ${ops.length} operaciones. Cada nodo lleva una prioridad (el número sobre él): es un árbol de búsqueda por la clave y un montículo de máximos por la prioridad.`,
  );
  for (let i = 0; i < ops.length; i++) {
    const op = ops[i];
    opName = opText(op, true);
    opLabel = `${opName} (${i + 1} de ${ops.length})`;
    rotations = 0;
    stack.length = 0;
    if (op.kind === 'insert') {
      yield snap(L.insSig, `${opName}: llamamos a insert(root, ${op.key}, ${op.priority ?? 0}).`);
      root = yield* ins(root, op.key, op.priority ?? 0, (n) => (root = n));
      stack.length = 0;
      yield snap(L.insRet, `${opText(op)} terminada: el árbol es de búsqueda por la clave y de montículo por la prioridad.`);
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
      yield snap(L.delRet, `${opText(op)} terminada: el árbol sigue cumpliendo las dos propiedades.`);
    }
  }
}
