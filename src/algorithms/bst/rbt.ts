import type { Graph, NodeState, Step } from '../../engine/types';
import type { BNode, Ghost } from './treeCommon';
import { GHOST_UID, buildStep, opText, opsOf, parseCode, searchSteps } from './treeCommon';

const parsed = parseCode(String.raw`enum Color { RED, BLACK };
struct Node {§node
  int key;
  Color c;
  Node *p, *left, *right;
};
Node* NIL;   // centinela negro: ocupa el lugar de todo puntero nulo
Node* root;

void rotL(Node* x) {§rotLSig
  Node* y = x->right;
  x->right = y->left;
  if (y->left != NIL) y->left->p = x;
  y->p = x->p;
  if (x->p == NIL) root = y;
  else if (x == x->p->left) x->p->left = y;
  else x->p->right = y;
  y->left = x;
  x->p = y;
}

void rotR(Node* y) {§rotRSig
  Node* x = y->left;
  y->left = x->right;
  if (x->right != NIL) x->right->p = y;
  x->p = y->p;
  if (y->p == NIL) root = x;
  else if (y == y->p->left) y->p->left = x;
  else y->p->right = x;
  x->right = y;
  y->p = x;
}

void insertFix(Node* z) {§fixSig
  while (z->p->c == RED) {§fixLoop
    if (z->p == z->p->p->left) {
      Node* u = z->p->p->right;§fixUncleL
      if (u->c == RED) {
        z->p->c = BLACK; u->c = BLACK; z->p->p->c = RED;§fixRecolorL
        z = z->p->p;§fixMoveL
      } else {
        if (z == z->p->right) { z = z->p; rotL(z); }§fixCase2L
        z->p->c = BLACK; z->p->p->c = RED;§fixCase3ColorL
        rotR(z->p->p);§fixCase3RotL
      }
    } else {
      Node* u = z->p->p->left;§fixUncleR
      if (u->c == RED) {
        z->p->c = BLACK; u->c = BLACK; z->p->p->c = RED;§fixRecolorR
        z = z->p->p;§fixMoveR
      } else {
        if (z == z->p->left) { z = z->p; rotR(z); }§fixCase2R
        z->p->c = BLACK; z->p->p->c = RED;§fixCase3ColorR
        rotL(z->p->p);§fixCase3RotR
      }
    }
  }
  root->c = BLACK;§fixRoot
}

void insert(int k) {§insSig
  Node *y = NIL, *x = root;§insInit
  while (x != NIL) {
    y = x;
    if (k == x->key) return;§insDup
    x = k < x->key ? x->left : x->right;§insStep
  }
  Node* z = new Node{k, RED, y, NIL, NIL};§insNew
  if (y == NIL) root = z;§insRoot
  else if (k < y->key) y->left = z;§insLeft
  else y->right = z;§insRight
  insertFix(z);§insFix
}

Node* find(int k) {§findSig
  Node* t = root;
  while (t != NIL && t->key != k)§findLoop
    t = k < t->key ? t->left : t->right;§findStep
  return t;§findRet
}

void transplant(Node* u, Node* v) {
  if (u->p == NIL) root = v;
  else if (u == u->p->left) u->p->left = v;
  else u->p->right = v;
  v->p = u->p;
}

Node* minimum(Node* x) {
  while (x->left != NIL) x = x->left;
  return x;
}

void eraseFix(Node* x) {§efSig
  while (x != root && x->c == BLACK) {§efLoop
    if (x == x->p->left) {
      Node* w = x->p->right;§efSibL
      if (w->c == RED) {§efC1L
        w->c = BLACK; x->p->c = RED;§efC1ColorL
        rotL(x->p);§efC1RotL
        w = x->p->right;§efC1SibL
      }
      if (w->left->c == BLACK && w->right->c == BLACK) {§efC2L
        w->c = RED;§efC2ColorL
        x = x->p;§efC2MoveL
      } else {
        if (w->right->c == BLACK) {§efC3L
          w->left->c = BLACK; w->c = RED;§efC3ColorL
          rotR(w);§efC3RotL
          w = x->p->right;§efC3SibL
        }
        w->c = x->p->c; x->p->c = BLACK; w->right->c = BLACK;§efC4ColorL
        rotL(x->p);§efC4RotL
        x = root;§efC4DoneL
      }
    } else {
      Node* w = x->p->left;§efSibR
      if (w->c == RED) {§efC1R
        w->c = BLACK; x->p->c = RED;§efC1ColorR
        rotR(x->p);§efC1RotR
        w = x->p->left;§efC1SibR
      }
      if (w->right->c == BLACK && w->left->c == BLACK) {§efC2R
        w->c = RED;§efC2ColorR
        x = x->p;§efC2MoveR
      } else {
        if (w->left->c == BLACK) {§efC3R
          w->right->c = BLACK; w->c = RED;§efC3ColorR
          rotL(w);§efC3RotR
          w = x->p->left;§efC3SibR
        }
        w->c = x->p->c; x->p->c = BLACK; w->left->c = BLACK;§efC4ColorR
        rotR(x->p);§efC4RotR
        x = root;§efC4DoneR
      }
    }
  }
  x->c = BLACK;§efEnd
}

void erase(int k) {§delSig
  Node* z = find(k);§delFind
  if (z == NIL) return;§delNone
  Node *y = z, *x;
  Color yc = y->c;§delYc
  if (z->left == NIL) {§delC1
    x = z->right;
    transplant(z, z->right);§delC1Tr
  } else if (z->right == NIL) {§delC2
    x = z->left;
    transplant(z, z->left);§delC2Tr
  } else {
    y = minimum(z->right);§delMin
    yc = y->c; x = y->right;§delYc2
    if (y->p == z) x->p = y;
    else { transplant(y, y->right); y->right = z->right; y->right->p = y; }
    transplant(z, y);
    y->left = z->left; y->left->p = y;
    y->c = z->c;§delColor
  }
  delete z;
  if (yc == BLACK) eraseFix(x);§delFix
}`);

/** Código mostrado; los pasos de la animación se enlazan a él por etiqueta (ver parseCode). */
export const rbtCode = parsed.code;
const L = parsed.L;

type Color = 'R' | 'B';

interface Node extends BNode {
  c: Color;
  p: Node;
  left: Node;
  right: Node;
}

export function* rbt(graph: Graph): Generator<Step, void, undefined> {
  const ops = opsOf(graph);
  let uid = 0;
  // Centinela: un nodo negro que hace de hoja y de padre de la raíz. Como en el código, su p se modifica.
  const NIL = { uid: 0, key: 0, c: 'B' } as Node;
  NIL.p = NIL;
  NIL.left = NIL;
  NIL.right = NIL;
  let root: Node = NIL;
  /** De qué lado de x->p está la ranura de x cuando x es NIL (los dos hijos pueden ser NIL). */
  let nilSide: 'left' | 'right' = 'left';
  let rotations = 0;
  const walk: Node[] = [];
  let opLabel = '';
  let opName = '';

  const name = (n: Node): string => (n === NIL ? 'NIL' : String(n.key));
  const colorName = (n: Node): string => (n.c === 'R' ? 'rojo' : 'negro');
  const mk = (key: number, p: Node): Node => {
    const n = { uid: ++uid, key, c: 'R', p, left: NIL, right: NIL } as Node;
    return n;
  };

  const rotL = (x: Node) => {
    const y = x.right;
    x.right = y.left;
    if (y.left !== NIL) y.left.p = x;
    y.p = x.p;
    if (x.p === NIL) root = y;
    else if (x === x.p.left) x.p.left = y;
    else x.p.right = y;
    y.left = x;
    x.p = y;
    rotations++;
  };
  const rotR = (y: Node) => {
    const x = y.left;
    y.left = x.right;
    if (x.right !== NIL) x.right.p = y;
    x.p = y.p;
    if (y.p === NIL) root = x;
    else if (y === y.p.left) y.p.left = x;
    else y.p.right = x;
    x.right = y;
    y.p = x;
    rotations++;
  };
  const transplant = (u: Node, v: Node) => {
    if (u.p === NIL) root = v;
    else if (u === u.p.left) {
      u.p.left = v;
      nilSide = 'left';
    } else {
      u.p.right = v;
      nilSide = 'right';
    }
    v.p = u.p;
  };

  /** Colores de todos los nodos del árbol (rojo o negro). */
  const colors = (): Record<number, NodeState> => {
    const out: Record<number, NodeState> = {};
    const go = (n: Node) => {
      if (n === NIL) return;
      out[n.uid] = n.c === 'R' ? 'red' : 'black';
      go(n.left);
      go(n.right);
    };
    go(root);
    return out;
  };

  /** Si x es NIL, el hueco donde está se dibuja como un nodo "NIL" para poder señalarlo. */
  const ghostOf = (x: Node): Ghost | undefined => {
    if (x !== NIL || x.p === NIL) return undefined;
    const p = x.p;
    let side: 'left' | 'right' = nilSide;
    if (p.left === NIL && p.right !== NIL) side = 'left';
    else if (p.right === NIL && p.left !== NIL) side = 'right';
    return { parent: p, side, label: 'NIL' };
  };

  const snap = (
    line: number,
    note: string,
    o: { focus?: Node[]; ghost?: Ghost; x?: Node } = {},
  ): Step => {
    const ghost = o.ghost ?? (o.x ? ghostOf(o.x) : undefined);
    const states: Record<number, NodeState> = colors();
    if (ghost) states[GHOST_UID] = 'frontier';
    // Señalar a NIL es señalar su hueco dibujado, si lo hay.
    const focus = (o.focus ?? [])
      .map((n) => (n === NIL ? (ghost ? GHOST_UID : -2) : n.uid))
      .filter((id) => id !== -2);
    return buildStep({
      root,
      nil: NIL,
      line,
      note,
      op: opLabel,
      ex: {
        states,
        focus,
        ghost,
        extra: [{ name: 'Rotaciones en esta operación', items: [rotations] }],
      },
    });
  };

  /** Paso de la búsqueda: señala el último nodo recorrido. */
  const walkSnap = (line: number, note: string): Step =>
    snap(line, note, { focus: walk.length ? [walk[walk.length - 1]] : [] });

  /** Etiqueta de código con sufijo L o R según el lado. */
  const T = (base: string, left: boolean): number => L[base + (left ? 'L' : 'R')];

  function* insertFix(z0: Node): Generator<Step, void, undefined> {
    let z = z0;
    while (z.p.c === 'R') {
      const p = z.p;
      const g = p.p;
      const left = p === g.left;
      yield snap(
        L.fixLoop,
        `z = ${z.key} y su padre ${p.key} son rojos: se viola la propiedad "un nodo rojo no tiene hijos rojos". Como el padre es rojo no puede ser la raíz, así que existe el abuelo ${g.key} (negro).`,
        { focus: [z, p] },
      );
      const u = left ? g.right : g.left;
      yield snap(
        T('fixUncle', left),
        `${p.key} es el hijo ${left ? 'izquierdo' : 'derecho'} de ${g.key}, así que el tío es u = ${name(u)} (${colorName(u)}).`,
        { focus: [z, p, g, u], ghost: u === NIL ? { parent: g, side: left ? 'right' : 'left', label: 'NIL' } : undefined },
      );
      if (u.c === 'R') {
        p.c = 'B';
        u.c = 'B';
        g.c = 'R';
        yield snap(
          T('fixRecolor', left),
          `Caso 1 (tío rojo): el padre ${p.key} y el tío ${u.key} pasan a negro y el abuelo ${g.key} a rojo. Cada camino que pasa por ${g.key} cuenta los mismos nodos negros que antes, y el problema, si sigue, está ahora dos niveles más arriba.`,
          { focus: [z, p, u, g] },
        );
        z = g;
        yield snap(T('fixMove', left), `z = z->p->p: ahora z = ${z.key}, que es rojo; si su padre también es rojo habrá que repetir.`, { focus: [z] });
      } else {
        const inner = left ? z === p.right : z === p.left;
        if (inner) {
          z = p;
          if (left) rotL(z);
          else rotR(z);
          yield snap(
            T('fixCase2', left),
            `Caso 2 (tío negro, z es hijo ${left ? 'derecho' : 'izquierdo'} de un padre ${left ? 'izquierdo' : 'derecho'}, o sea "interior"): z = ${z.key} y rotación ${left ? 'a la izquierda' : 'a la derecha'} en él. No cambia ningún color; el caso queda reducido al 3, con z = ${z.key} ahora exterior.`,
            { focus: [z] },
          );
        }
        const p2 = z.p;
        const g2 = p2.p;
        p2.c = 'B';
        g2.c = 'R';
        yield snap(
          T('fixCase3Color', left),
          `Caso 3 (tío negro, z exterior${inner ? '' : ': ya lo era'}): el padre ${p2.key} pasa a negro y el abuelo ${g2.key} a rojo.`,
          { focus: [z, p2, g2] },
        );
        if (left) rotR(g2);
        else rotL(g2);
        yield snap(
          T('fixCase3Rot', left),
          `Rotación ${left ? 'a la derecha' : 'a la izquierda'} en el abuelo ${g2.key}: ${p2.key}, negro, queda como raíz de este subárbol con dos hijos rojos (${z.key} y ${g2.key}). Ya no hay dos rojos seguidos y el bucle termina.`,
          { focus: [p2, z, g2] },
        );
      }
    }
    const wasRed = root.c === 'R';
    root.c = 'B';
    yield snap(
      L.fixRoot,
      wasRed
        ? `root->c = BLACK: la raíz ${root.key} era roja y se pinta de negro. Como la raíz está en todos los caminos, todos ganan un nodo negro y siguen igualados.`
        : `root->c = BLACK: la raíz ${root.key} ya era negra.`,
      { focus: [root] },
    );
  }

  function* insert(k: number): Generator<Step, void, undefined> {
    let y = NIL;
    let x = root;
    walk.length = 0;
    yield snap(L.insInit, `y = NIL, x = root${x === NIL ? ': el árbol está vacío' : ` = ${x.key}`}. Bajamos buscando el sitio de ${k}, igual que en un árbol de búsqueda.`, {
      focus: x === NIL ? [] : [x],
    });
    while (x !== NIL) {
      y = x;
      if (k === x.key) {
        yield snap(L.insDup, `k = ${x.key}: la clave ya está en el árbol; return sin insertar.`, { focus: [x] });
        return;
      }
      const goLeft = k < x.key;
      x = goLeft ? x.left : x.right;
      yield snap(
        L.insStep,
        `${k} ${goLeft ? '<' : '>'} ${y.key}: x pasa al hijo ${goLeft ? 'izquierdo' : 'derecho'} de ${y.key}${x === NIL ? ', que es NIL: aquí va el nuevo nodo' : `, que es ${x.key}`}.`,
        x === NIL
          ? { focus: [y], ghost: { parent: y, side: goLeft ? 'left' : 'right', label: 'NIL' } }
          : { focus: [x] },
      );
    }
    const side: 'left' | 'right' = y !== NIL && k < y.key ? 'left' : 'right';
    yield snap(
      L.insNew,
      `z = new Node{${k}, RED, y, NIL, NIL}: el nodo nuevo se crea siempre rojo, con hijos NIL. (Se dibuja punteado: todavía no está enlazado.)`,
      y === NIL ? {} : { ghost: { parent: y, side, label: String(k) } },
    );
    const z = mk(k, y);
    if (y === NIL) {
      root = z;
      yield snap(L.insRoot, `y = NIL: el árbol estaba vacío, así que z = ${k} es la raíz.`, { focus: [z] });
    } else if (k < y.key) {
      y.left = z;
      yield snap(L.insLeft, `${k} < ${y.key}: z se cuelga como hijo izquierdo de ${y.key}.`, { focus: [z] });
    } else {
      y.right = z;
      yield snap(L.insRight, `${k} > ${y.key}: z se cuelga como hijo derecho de ${y.key}.`, { focus: [z] });
    }
    yield snap(
      L.insFix,
      z.p.c === 'R'
        ? `insertFix(z): el padre ${z.p.key} es rojo y z es rojo, así que hay que arreglar el árbol.`
        : y === NIL
          ? `insertFix(z): z es la raíz; solo falta pintarla de negro.`
          : `insertFix(z): el padre ${z.p.key} es negro: no hay dos rojos seguidos y las alturas negras no han cambiado. No hay nada que arreglar.`,
      { focus: [z] },
    );
    yield* insertFix(z);
  }

  function* eraseFix(x0: Node): Generator<Step, void, undefined> {
    let x = x0;
    while (x !== root && x.c === 'B') {
      const left = x === x.p.left;
      yield snap(
        L.efLoop,
        `x = ${name(x)} es negro y no es la raíz: lleva un "negro extra" (doblemente negro), porque el camino que pasa por x ha perdido un nodo negro. Intentaremos trasladar o absorber ese negro.`,
        { focus: [x], x },
      );
      let w = left ? x.p.right : x.p.left;
      yield snap(T('efSib', left), `w = x->p->${left ? 'right' : 'left'} = ${w.key}: el hermano de x es ${colorName(w)}.`, { focus: [x, w, x.p], x });
      if (w.c === 'R') {
        yield snap(T('efC1', left), `w es rojo: caso 1. Como w es rojo, su padre ${x.p.key} y sus dos hijos son negros.`, { focus: [x, w], x });
        w.c = 'B';
        x.p.c = 'R';
        yield snap(T('efC1Color', left), `w = ${w.key} pasa a negro y el padre ${x.p.key} a rojo.`, { focus: [x, w, x.p], x });
        if (left) rotL(x.p);
        else rotR(x.p);
        yield snap(T('efC1Rot', left), `Rotación ${left ? 'a la izquierda' : 'a la derecha'} en ${x.p.key}: x tiene ahora un hermano que antes era su sobrino, y que es negro.`, { focus: [x, x.p], x });
        w = left ? x.p.right : x.p.left;
        yield snap(T('efC1Sib', left), `w = x->p->${left ? 'right' : 'left'} = ${w.key}: el nuevo hermano es negro. Seguimos con los casos 2, 3 o 4.`, { focus: [x, w], x });
      }
      const near = left ? w.left : w.right;
      const far = left ? w.right : w.left;
      const bothBlack = near.c === 'B' && far.c === 'B';
      yield snap(
        T('efC2', left),
        bothBlack
          ? `Los dos hijos de w = ${w.key} son negros (${name(near)} y ${name(far)}): caso 2.`
          : `Algún hijo de w = ${w.key} es rojo (${name(near)} es ${colorName(near)}, ${name(far)} es ${colorName(far)}): se aplicarán los casos 3 o 4, que terminan.`,
        { focus: [x, w, near, far].filter((n) => n !== NIL), x },
      );
      if (bothBlack) {
        w.c = 'R';
        yield snap(T('efC2Color', left), `w = ${w.key} pasa a rojo: se le quita un negro al lado de w, igualando las alturas negras de ambos lados de ${x.p.key}.`, { focus: [x, w], x });
        x = x.p;
        yield snap(
          T('efC2Move', left),
          `x = x->p = ${x.key}: el negro extra sube un nivel y ahora lo lleva ${x.key}${x.c === 'R' ? ', que es rojo: el bucle termina y se pintará de negro, con lo que absorbe el negro extra' : ', que es negro: el bucle sigue (a menos que sea la raíz)'}.`,
          { focus: [x], x },
        );
      } else {
        if (far.c === 'B') {
          yield snap(T('efC3', left), `El hijo ${left ? 'derecho' : 'izquierdo'} de w (${name(far)}) es negro, luego el rojo es el ${left ? 'izquierdo' : 'derecho'} (${near.key}): caso 3.`, { focus: [x, w, near], x });
          near.c = 'B';
          w.c = 'R';
          yield snap(T('efC3Color', left), `${near.key} pasa a negro y w = ${w.key} a rojo.`, { focus: [near, w], x });
          if (left) rotR(w);
          else rotL(w);
          yield snap(T('efC3Rot', left), `Rotación ${left ? 'a la derecha' : 'a la izquierda'} en w: ${near.key} sube y w baja. Ahora el hermano de x tiene un hijo ${left ? 'derecho' : 'izquierdo'} rojo.`, { focus: [x, near, w], x });
          w = left ? x.p.right : x.p.left;
          yield snap(T('efC3Sib', left), `w = x->p->${left ? 'right' : 'left'} = ${w.key}: el nuevo hermano es negro y su hijo ${left ? 'derecho' : 'izquierdo'} es rojo. Pasamos al caso 4.`, { focus: [x, w], x });
        }
        const wFar = left ? w.right : w.left;
        w.c = x.p.c;
        x.p.c = 'B';
        wFar.c = 'B';
        yield snap(
          T('efC4Color', left),
          `Caso 4 (hijo ${left ? 'derecho' : 'izquierdo'} de w rojo): w toma el color del padre, y el padre ${x.p.key} y ${wFar.key} pasan a negro.`,
          { focus: [x, w, x.p, wFar], x },
        );
        if (left) rotL(x.p);
        else rotR(x.p);
        yield snap(
          T('efC4Rot', left),
          `Rotación ${left ? 'a la izquierda' : 'a la derecha'} en ${x.p.key}: x gana un nodo negro (el padre) en su camino, lo que compensa el negro que le faltaba.`,
          { focus: [x, w], x },
        );
        x = root;
        yield snap(T('efC4Done', left), `x = root: ya no queda negro extra por colocar y el bucle termina.`, { focus: [x] });
      }
    }
    const wasRed = x.c === 'R';
    x.c = 'B';
    yield snap(
      L.efEnd,
      x === NIL
        ? `x->c = BLACK: NIL ya es negro.`
        : wasRed
          ? `x->c = BLACK: x = ${x.key} era rojo y, al pasar a negro, absorbe el negro extra.`
          : `x->c = BLACK: x = ${x.key} es la raíz y ya es negro: el negro extra desaparece.`,
      { focus: x === NIL ? [] : [x] },
    );
  }

  function* erase(k: number): Generator<Step, void, undefined> {
    const z = (yield* searchSteps({
      root,
      nil: NIL,
      k,
      stack: walk,
      snap: walkSnap,
      lines: { sig: L.findSig, loop: L.findLoop, step: L.findStep, ret: L.findRet },
      opName,
      nullName: 'NIL',
    })) as Node | null;
    walk.length = 0;
    yield snap(L.delFind, z ? `z = find(${k}) = ${z.key}.` : `z = find(${k}) = NIL.`, z ? { focus: [z] } : {});
    if (!z) {
      yield snap(L.delNone, `z = NIL: ${k} no está en el árbol; no hay nada que borrar.`);
      return;
    }
    let y = z;
    let x: Node;
    let yc: Color = y.c;
    yield snap(L.delYc, `y = z; yc = color de y = ${yc === 'R' ? 'RED' : 'BLACK'}. Recordamos el color del nodo que va a salir de su sitio: si es negro, algún camino perderá un nodo negro.`, { focus: [z] });
    if (z.left === NIL) {
      yield snap(L.delC1, `z->left = NIL: z tiene a lo sumo un hijo (el derecho). Lo sustituirá.`, { focus: [z] });
      x = z.right;
      transplant(z, z.right);
      yield snap(L.delC1Tr, `x = z->right = ${name(x)}; transplant(z, z->right): el padre de z se queda con ${name(x)} en lugar de z.`, { focus: [x], x });
    } else if (z.right === NIL) {
      yield snap(L.delC2, `z->right = NIL: z tiene solo hijo izquierdo. Lo sustituirá.`, { focus: [z] });
      x = z.left;
      transplant(z, z.left);
      yield snap(L.delC2Tr, `x = z->left = ${name(x)}; transplant(z, z->left): el padre de z se queda con ${name(x)} en lugar de z.`, { focus: [x], x });
    } else {
      y = minimum(z.right);
      yield snap(L.delMin, `z tiene dos hijos: y = minimum(z->right) = ${y.key}, el sucesor de ${k}. Es el nodo que va a ocupar el lugar de z.`, { focus: [z, y] });
      yc = y.c;
      x = y.right;
      yield snap(L.delYc2, `yc = color de y = ${yc === 'R' ? 'RED' : 'BLACK'}; x = y->right = ${name(x)}. Lo que cambia de sitio es y, así que el color que se "pierde" es el de y.`, {
        focus: [y, x],
        ghost: x === NIL ? { parent: y, side: 'right', label: 'NIL' } : undefined,
      });
      const yWasChild = y.p === z;
      if (yWasChild) {
        x.p = y;
        nilSide = 'right';
      } else {
        transplant(y, y.right);
        y.right = z.right;
        y.right.p = y;
      }
      transplant(z, y);
      y.left = z.left;
      y.left.p = y;
      y.c = z.c;
      yield snap(
        L.delColor,
        `${yWasChild ? 'y ya era hijo de z' : `y se saca de su sitio (x = ${name(x)} ocupa su lugar)`}, y ocupa el lugar de z con los hijos de z, y toma el color de z (${z.c === 'R' ? 'rojo' : 'negro'}). El árbol de arriba de y queda como estaba; el cambio de altura negra, si lo hay, está en el sitio que dejó y.`,
        { focus: [y, ...(x === NIL ? [] : [x])], x },
      );
    }
    yield snap(
      L.delFix,
      yc === 'B'
        ? `yc = BLACK: el camino que pasaba por el nodo que salió ha perdido un negro. Llamamos a eraseFix(x), con x = ${name(x)} (doblemente negro).`
        : `yc = RED: se quitó (o se movió) un nodo rojo, y eso no cambia ninguna altura negra ni crea dos rojos seguidos. No hay que arreglar nada.`,
      { focus: x === NIL ? [] : [x], x },
    );
    if (yc === 'B') yield* eraseFix(x);
  }

  function minimum(x0: Node): Node {
    let x = x0;
    while (x.left !== NIL) x = x.left;
    return x;
  }

  opLabel = '–';
  yield snap(
    L.node,
    ops.length === 0
      ? 'Árbol vacío.'
      : `Empezamos con el árbol vacío (root = NIL) y aplicamos ${ops.length} operaciones. Los nodos son rojos o negros y se mantienen cinco propiedades: la raíz es negra, los NIL son negros, un nodo rojo no tiene hijos rojos y todos los caminos de un nodo a sus hojas NIL tienen los mismos nodos negros.`,
  );
  for (let i = 0; i < ops.length; i++) {
    const op = ops[i];
    opName = opText(op);
    opLabel = `${opName} (${i + 1} de ${ops.length})`;
    rotations = 0;
    walk.length = 0;
    if (op.kind === 'insert') {
      yield snap(L.insSig, `${opName}.`);
      yield* insert(op.key);
    } else if (op.kind === 'search') {
      yield* searchSteps({
        root,
        nil: NIL,
        k: op.key,
        stack: walk,
        snap: walkSnap,
        lines: { sig: L.findSig, loop: L.findLoop, step: L.findStep, ret: L.findRet },
        opName,
        nullName: 'NIL',
      });
    } else {
      yield snap(L.delSig, `${opName}.`);
      yield* erase(op.key);
    }
    walk.length = 0;
  }
}
