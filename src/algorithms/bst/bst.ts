import type { Graph, Step } from '../../engine/types';
import type { BNode, SnapEx } from './treeCommon';
import { buildStep, opText, opsOf, parseCode, searchSteps } from './treeCommon';

const parsed = parseCode(String.raw`struct Node {§node
  int key;
  Node *left = nullptr, *right = nullptr;
};

Node* insert(Node* t, int k) {§insSig
  if (!t) return new Node{k};§insNew
  if (k < t->key) t->left = insert(t->left, k);§insLeft
  else if (k > t->key) t->right = insert(t->right, k);§insRight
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
  return t;§delRet
}`);

/** Código mostrado; los pasos de la animación se enlazan a él por etiqueta (ver parseCode). */
export const bstCode = parsed.code;
const L = parsed.L;

interface Node extends BNode {
  left: Node | null;
  right: Node | null;
}

export function* bst(graph: Graph): Generator<Step, void, undefined> {
  const ops = opsOf(graph);
  let root: Node | null = null;
  let uid = 0;
  /** Nodos de las llamadas recursivas en curso (la raíz primero). */
  const stack: Node[] = [];
  let opLabel = '';
  let opName = '';

  const mk = (key: number): Node => ({ uid: ++uid, key, left: null, right: null });
  const snap = (line: number, note: string, ex?: SnapEx): Step =>
    buildStep({ root, line, note, op: opLabel, stack, ex });

  function* ins(t: Node | null, k: number, link: (n: Node) => void): Generator<Step, Node> {
    if (t === null) {
      const n = mk(k);
      link(n);
      yield snap(L.insNew, `t es nulo: aquí va ${k}. Se crea el nodo y se devuelve para que su padre lo enlace.`, {
        states: { [n.uid]: 'visited' },
      });
      return n;
    }
    stack.push(t);
    if (k < t.key) {
      yield snap(L.insLeft, `${k} < ${t.key}: ${k} debe ir en el subárbol izquierdo de ${t.key}. Llamamos a insert(t->left, ${k}).`);
      t.left = yield* ins(t.left, k, (n) => (t.left = n));
    } else if (k > t.key) {
      yield snap(L.insRight, `${k} > ${t.key}: ${k} debe ir en el subárbol derecho de ${t.key}. Llamamos a insert(t->right, ${k}).`);
      t.right = yield* ins(t.right, k, (n) => (t.right = n));
    } else {
      yield snap(L.insRet, `${k} = ${t.key}: la clave ya está en el árbol. No se inserta nada y se devuelve t.`, {
        states: { [t.uid]: 'visited' },
      });
    }
    stack.pop();
    return t;
  }

  function* del(t: Node | null, k: number, link: (n: Node | null) => void): Generator<Step, Node | null> {
    if (t === null) {
      yield snap(L.delNull, `t es nulo: ${k} no está en el árbol y no hay nada que borrar.`);
      return null;
    }
    stack.push(t);
    if (k < t.key) {
      yield snap(L.delLeft, `${k} < ${t.key}: ${k} estaría en el subárbol izquierdo. Llamamos a erase(t->left, ${k}).`);
      t.left = yield* del(t.left, k, (n) => (t.left = n));
    } else if (k > t.key) {
      yield snap(L.delRight, `${k} > ${t.key}: ${k} estaría en el subárbol derecho. Llamamos a erase(t->right, ${k}).`);
      t.right = yield* del(t.right, k, (n) => (t.right = n));
    } else {
      const atMostOne = t.left === null || t.right === null;
      yield snap(
        L.delOne,
        atMostOne
          ? `t->key = ${k}: es el nodo que se borra, y le falta algún hijo. Es el caso fácil: el padre se quedará con el hijo que tenga (o con nada).`
          : `t->key = ${k}: es el nodo que se borra, y tiene dos hijos. No se puede enlazar a ambos al padre: lo sustituiremos por su sucesor.`,
        { states: { [t.uid]: 'discarded' } },
      );
      if (atMostOne) {
        const c = t.left ?? t.right;
        yield snap(
          L.delChild,
          c ? `c = ${c.key}, el único hijo de ${t.key}.` : `c = nulo: ${t.key} es una hoja.`,
          { states: { [t.uid]: 'discarded', ...(c ? { [c.uid]: 'alt' } : {}) } },
        );
        stack.pop();
        link(c);
        yield snap(
          L.delRetC,
          c
            ? `return c: el padre de ${t.key} enlaza ahora a ${c.key} en su lugar; ${t.key} desaparece.`
            : `return c: el padre de ${t.key} queda sin ese hijo; ${t.key} desaparece.`,
          c ? { states: { [c.uid]: 'alt' } } : {},
        );
        return c;
      }
      let s = t.right as Node;
      yield snap(L.delSucc, `s = t->right = ${s.key}. El sucesor de ${k} es el menor del subárbol derecho: bajamos por la izquierda.`, {
        states: { [t.uid]: 'discarded', [s.uid]: 'alt' },
      });
      for (;;) {
        const l: Node | null = s.left;
        yield snap(
          L.delMin,
          l
            ? `s = ${s.key} tiene hijo izquierdo (${l.key}): s baja a ${l.key}.`
            : `s = ${s.key} no tiene hijo izquierdo: es el menor del subárbol derecho, o sea el sucesor de ${k}.`,
          { states: { [t.uid]: 'discarded', [s.uid]: 'alt' } },
        );
        if (!l) break;
        s = l;
      }
      t.key = s.key;
      yield snap(
        L.delCopy,
        `t->key = s->key: el nodo que ocupaba ${k} pasa a guardar ${s.key}. Ahora ${s.key} está dos veces (en t y en s), pero s va a desaparecer.`,
        { states: { [s.uid]: 'alt' } },
      );
      yield snap(L.delRec, `erase(t->right, ${s.key}): borramos s del subárbol derecho. Como s no tiene hijo izquierdo, será el caso fácil.`, {
        states: { [s.uid]: 'alt' },
      });
      t.right = yield* del(t.right, s.key, (n) => (t.right = n));
    }
    stack.pop();
    return t;
  }

  opLabel = '–';
  yield snap(
    L.node,
    ops.length === 0
      ? 'Árbol vacío.'
      : `Empezamos con el árbol vacío (root = nullptr) y aplicamos ${ops.length} operaciones, una tras otra.`,
  );
  for (let i = 0; i < ops.length; i++) {
    const op = ops[i];
    opName = opText(op);
    opLabel = `${opName} (${i + 1} de ${ops.length})`;
    stack.length = 0;
    if (op.kind === 'insert') {
      yield snap(L.insSig, `${opText(op)}: llamamos a insert(root, ${op.key}).`);
      root = yield* ins(root, op.key, (n) => (root = n));
      stack.length = 0;
      yield snap(L.insRet, `${opText(op)} terminada: el árbol sigue siendo de búsqueda (el recorrido inorden sale ordenado).`);
    } else if (op.kind === 'search') {
      yield* searchSteps({
        root,
        k: op.key,
        stack,
        snap,
        lines: { sig: L.seaSig, loop: L.seaWhile, step: L.seaStep, ret: L.seaRet },
        opName,
      });
      stack.length = 0;
    } else {
      yield snap(L.delSig, `${opText(op)}: llamamos a erase(root, ${op.key}).`);
      root = yield* del(root, op.key, (n) => (root = n));
      stack.length = 0;
      yield snap(L.delRet, `${opText(op)} terminada: el árbol sigue siendo de búsqueda.`);
    }
  }
}
