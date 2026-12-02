import type { EdgeState, Graph, NodeState, Step } from '../../engine/types';
import { parseCode } from '../bst/treeCommon';
import type { LNode } from './layout';
import { ek, layoutNary } from './layout';

const parsed = parseCode(String.raw`const int INF = 1e9;
struct Node {§node
  int start, end;        // arista entrante: s[start, end); en una hoja, end = INF
  Node* link = nullptr;  // enlace de sufijo
  map<char, Node*> next;
};

string s;                // el texto, terminado en '$'
Node* root = new Node{-1, -1};
Node* actNode = root;    // punto activo: nodo, carácter de la arista y longitud
int actEdge = 0, actLen = 0;
int pending = 0;       // sufijos que faltan por insertar explícitamente

int edgeLen(Node* n, int pos) { return min(n->end, pos + 1) - n->start; }

void extend(int pos) {§extSig
  Node* last = nullptr;§lastNull
  pending++;§remInc
  while (pending > 0) {§loop
    if (actLen == 0) actEdge = pos;§edgeSet
    char c = s[actEdge];§getC
    if (!actNode->next.count(c)) {§noEdge
      actNode->next[c] = new Node{pos, INF};§leaf1
      if (last) { last->link = actNode; last = nullptr; }§link1
    } else {
      Node* nx = actNode->next[c];§getNx
      int len = edgeLen(nx, pos);§getLen
      if (actLen >= len) {§walkTest
        actEdge += len; actLen -= len; actNode = nx;§walk
        continue;
      }
      if (s[nx->start + actLen] == s[pos]) {§rule3
        if (last) { last->link = actNode; last = nullptr; }§link3
        actLen++;§inc
        break;
      }
      Node* sp = new Node{nx->start, nx->start + actLen};§splitMk
      actNode->next[c] = sp;§splitHook
      sp->next[s[nx->start + actLen]] = nx;§splitNx
      nx->start += actLen;§splitNxStart
      sp->next[s[pos]] = new Node{pos, INF};§splitLeaf
      if (last) last->link = sp;§splitSL
      last = sp;§splitLast
    }
    pending--;§remDec
    if (actNode == root && actLen > 0) {§rootTest
      actLen--; actEdge = pos - pending + 1;§rootAdj
    } else if (actNode != root) {
      actNode = actNode->link ? actNode->link : root;§follow
    }
  }
}

void build() {
  for (int i = 0; i < (int)s.size(); i++) extend(i);§build
}`);

/** Código mostrado; los pasos de la animación se enlazan a él por etiqueta (ver parseCode). */
export const suffixTreeCode = parsed.code;
const L = parsed.L;

const INF = 1e9;

interface SNode {
  id: number;
  name: string;
  start: number;
  end: number;
  link: SNode | null;
  next: Map<string, SNode>;
}

const nodeName = (k: number): string => String.fromCharCode(65 + (k % 26)) + (k >= 26 ? String(Math.floor(k / 26)) : '');

export function* suffixTree(graph: Graph): Generator<Step, void, undefined> {
  const s = (graph.text ?? '') + '$';
  const quote = (c: string) => `«${c}»`;
  let uid = 0;
  let internal = 0;
  const mk = (start: number, end: number, leaf: boolean): SNode => ({
    id: ++uid,
    name: leaf ? '' : nodeName(internal++),
    start,
    end,
    link: null,
    next: new Map(),
  });
  const root: SNode = { id: ++uid, name: 'ε', start: -1, end: -1, link: null, next: new Map() };
  let actNode = root;
  let actEdge = 0;
  let actLen = 0;
  let pending = 0;
  let pos = -1;
  let last: SNode | null = null;
  const all = new Set<SNode>([root]);
  const nl = (start: number, end: number, leaf: boolean): SNode => {
    const n = mk(start, end, leaf);
    all.add(n);
    return n;
  };
  const edgeLen = (n: SNode, p: number) => Math.min(n.end, p + 1) - n.start;
  const edgeText = (n: SNode) => s.slice(n.start, Math.min(n.end, pos + 1));

  const snap = (
    line: number,
    note: string,
    ex: { states?: Record<number, NodeState>; edges?: Record<string, EdgeState> } = {},
  ): Step => {
    const leafIndex = new Map<number, number>();
    const toL = (n: SNode, plen: number): LNode => ({
      uid: n.id,
      text: n.name,
      kids: [...n.next.keys()]
        .sort()
        .map((c) => {
          const ch = n.next.get(c)!;
          const lab = edgeText(ch);
          if (ch.next.size === 0) leafIndex.set(ch.id, pos + 1 - (plen + lab.length));
          return { label: lab, node: toL(ch, plen + lab.length) };
        }),
    });
    const { graph: g, edgeLabels } = layoutNary(toL(root, 0));
    const ids = new Set(g.nodes.map((n) => n.id));
    const nodeStates: Record<number, NodeState> = {};
    const edgeStates: Record<string, EdgeState> = {};
    if (last && ids.has(last.id)) nodeStates[last.id] = 'frontier';
    nodeStates[actNode.id] = 'current';
    if (actLen > 0) {
      const e = actNode.next.get(s[actEdge]);
      if (e) edgeStates[ek(actNode.id, e.id)] = 'active';
    }
    for (const [id, st] of Object.entries(ex.states ?? {})) if (ids.has(Number(id))) nodeStates[Number(id)] = st;
    for (const [k, st] of Object.entries(ex.edges ?? {})) if (k in edgeLabels) edgeStates[k] = st;
    const nodeLabels: Record<number, string> = {};
    for (const [id, idx] of leafIndex) nodeLabels[id] = String(idx);
    const links = [...all]
      .filter((n) => n.link && ids.has(n.id))
      .map((n) => `${n.name} → ${n.link!.name}`);
    return {
      line,
      note,
      graph: g,
      nodeStates,
      edgeStates,
      edgeLabels,
      nodeLabels,
      focus: [actNode.id],
      structures: [
        { name: 'Texto (fase actual entre corchetes)', items: s.split('').map((c, i) => (i === pos ? `[${c}]` : c)) },
        {
          name: 'Punto activo (nodo, arista, longitud)',
          items: [actNode.name, actLen > 0 ? quote(s[actEdge]) : '–', actLen],
        },
        { name: 'Sufijos pendientes (pending)', items: [pending] },
        { name: 'Enlaces de sufijo', items: links.length > 0 ? links : ['(ninguno)'] },
      ],
    };
  };

  yield snap(L.node, `Texto «${s.slice(0, -1)}» con el terminador «$» al final (así ningún sufijo es prefijo de otro y todos acaban en una hoja). Empezamos con solo la raíz.`);
  for (let i = 0; i < s.length; i++) {
    pos = i;
    yield snap(L.build, `Fase ${i}: añadimos el carácter ${quote(s[i])}. Todas las hojas existentes crecen solas con él (su extremo es INF), y hay que insertar explícitamente los sufijos que acaban en él y todavía no están.`);
    yield snap(L.extSig, `extend(${i}).`);
    last = null;
    yield snap(L.lastNull, 'Aún no hemos creado ningún nodo interno en esta fase: last es nulo.');
    pending++;
    yield snap(L.remInc, `pending = ${pending}: ${pending === 1 ? 'un sufijo' : `${pending} sufijos`} por insertar (el de ${quote(s[i])}${pending > 1 ? ' y los que quedaron pendientes' : ''}).`);
    while (pending > 0) {
      yield snap(L.loop, `pending = ${pending} > 0: seguimos insertando.`);
      if (actLen === 0) {
        actEdge = pos;
        yield snap(L.edgeSet, `actLen = 0: el siguiente carácter que buscamos es el actual, s[${pos}] = ${quote(s[pos])}. actEdge = ${pos}.`);
      } else {
        yield snap(L.edgeSet, `actLen = ${actLen} > 0: seguimos sobre la arista que empieza por ${quote(s[actEdge])}; actEdge no cambia.`);
      }
      const c = s[actEdge];
      yield snap(L.getC, `c = s[${actEdge}] = ${quote(c)}: la arista por la que sale el punto activo.`);
      if (!actNode.next.has(c)) {
        yield snap(L.noEdge, `El nodo ${actNode.name} no tiene arista por ${quote(c)}: hay que crear una hoja aquí (regla 2).`);
        const leaf = nl(pos, INF, true);
        actNode.next.set(c, leaf);
        yield snap(L.leaf1, `Nueva hoja colgada de ${actNode.name} con la arista que empieza en s[${pos}] = ${quote(s[pos])}.`, { states: { [leaf.id]: 'visited' } });
        if (last) {
          last.link = actNode;
          const lname = last.name;
          last = null;
          yield snap(L.link1, `Había un nodo interno pendiente (${lname}): su enlace de sufijo apunta a ${actNode.name}, y last vuelve a ser nulo.`);
        } else {
          yield snap(L.link1, 'No hay nodo interno pendiente de enlace.');
        }
      } else {
        const nx = actNode.next.get(c)!;
        yield snap(L.getNx, `Existe la arista por ${quote(c)}: llega al nodo ${nx.name || 'hoja'} con etiqueta «${edgeText(nx)}».`, { edges: { [ek(actNode.id, nx.id)]: 'active' } });
        const len = edgeLen(nx, pos);
        yield snap(L.getLen, `Longitud de la arista hasta la posición ${pos}: ${len}.`);
        if (actLen >= len) {
          yield snap(L.walkTest, `actLen = ${actLen} ≥ ${len}: el punto activo ya sobrepasa toda la arista, hay que bajar al nodo de su final.`);
          actEdge += len;
          actLen -= len;
          actNode = nx;
          yield snap(L.walk, `Bajamos a ${nx.name}: actEdge = ${actEdge}, actLen = ${actLen}. Volvemos a empezar la iteración.`);
          continue;
        }
        yield snap(L.walkTest, `actLen = ${actLen} < ${len}: el punto activo está dentro de la arista (o justo al empezarla).`);
        const along = s[nx.start + actLen];
        if (along === s[pos]) {
          yield snap(L.rule3, `El siguiente carácter de la arista, s[${nx.start + actLen}] = ${quote(along)}, es igual a s[${pos}] = ${quote(s[pos])}: el sufijo ya está en el árbol (regla 3).`);
          if (last) {
            last.link = actNode;
            const lname = last.name;
            last = null;
            yield snap(L.link3, `El nodo interno pendiente ${lname} enlaza con ${actNode.name}.`);
          } else {
            yield snap(L.link3, 'No hay nodo interno pendiente de enlace.');
          }
          actLen++;
          yield snap(L.inc, `actLen = ${actLen}: el punto activo avanza un carácter por la arista. Los sufijos que quedan en pending se insertarán más adelante: termina la fase.`);
          break;
        }
        yield snap(L.rule3, `El siguiente carácter de la arista, s[${nx.start + actLen}] = ${quote(along)}, difiere de s[${pos}] = ${quote(s[pos])}: hay que dividir la arista en el punto activo (regla 2).`);
        const sp = nl(nx.start, nx.start + actLen, false);
        yield snap(L.splitMk, `Se crea el nodo interno ${sp.name} que cubre los primeros ${actLen} caracteres de la arista (${quote(s.slice(nx.start, nx.start + actLen))}).`);
        actNode.next.set(c, sp);
        const brk = nx.start + actLen;
        yield snap(L.splitHook, `${sp.name} se cuelga de ${actNode.name} en el lugar de la arista antigua.`, { states: { [sp.id]: 'visited' } });
        sp.next.set(s[brk], nx);
        yield snap(L.splitNx, `La arista antigua pasa a colgar de ${sp.name}, con ${quote(s[brk])}. De momento conserva su etiqueta completa; la línea siguiente la acorta.`, { states: { [sp.id]: 'visited' } });
        nx.start += actLen;
        yield snap(L.splitNxStart, `La arista antigua pierde los ${actLen} caracteres que ahora cubre ${sp.name}: empieza en s[${nx.start}].`, { states: { [sp.id]: 'visited' } });
        const leaf = nl(pos, INF, true);
        sp.next.set(s[pos], leaf);
        yield snap(L.splitLeaf, `Nueva hoja colgada de ${sp.name} con ${quote(s[pos])}.`, { states: { [sp.id]: 'visited', [leaf.id]: 'visited' } });
        if (last) {
          last.link = sp;
          yield snap(L.splitSL, `El nodo interno pendiente ${last.name} enlaza con el nuevo ${sp.name}.`, { states: { [sp.id]: 'visited' } });
        } else {
          yield snap(L.splitSL, 'No hay nodo interno pendiente de enlace.', { states: { [sp.id]: 'visited' } });
        }
        last = sp;
        yield snap(L.splitLast, `last = ${sp.name}: espera a que se cree el siguiente nodo interno para enlazarse con él.`);
      }
      pending--;
      yield snap(L.remDec, `Un sufijo menos por insertar: pending = ${pending}.`);
      if (actNode === root && actLen > 0) {
        yield snap(L.rootTest, 'El punto activo cuelga de la raíz y está dentro de una arista: el siguiente sufijo es el mismo sin su primer carácter.');
        actLen--;
        actEdge = pos - pending + 1;
        yield snap(L.rootAdj, `actLen = ${actLen}; actEdge = ${actEdge}: pasamos al siguiente sufijo más corto.`);
      } else if (actNode !== root) {
        yield snap(L.rootTest, `El punto activo cuelga de ${actNode.name}, no de la raíz: usamos su enlace de sufijo.`);
        const tgt: SNode = actNode.link ?? root;
        actNode = tgt;
        yield snap(L.follow, `Seguimos el enlace de sufijo hasta ${actNode.name}${actNode === root ? ' (sin enlace: la raíz)' : ''}: el siguiente sufijo más corto cuelga de ahí con la misma longitud activa.`);
      } else {
        yield snap(L.rootTest, 'El punto activo es la raíz con longitud 0: no hay nada que ajustar.');
      }
    }
    if (pending === 0) {
      yield snap(L.loop, `pending = 0: todos los sufijos de s[0..${i}] están insertados explícitamente.`);
    }
  }
}
