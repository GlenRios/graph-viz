import { lowlinkBasics } from './lowlinkCommon';
import type { Theory } from './types';

const t = String.raw;

export const bridgesTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'Un puente es una arista cuya eliminación desconecta el grafo. Con un solo DFS y el valor low-link de cada vértice se detectan todos: una arista del árbol es puente exactamente cuando el subárbol que cuelga de ella no tiene ninguna arista de retroceso hacia arriba.',
        ],
      },
      {
        kind: 'definition',
        title: 'Puente',
        body: [
          t`Sea $G$ conexo. Una arista $e$ es un puente si $G-e$ no es conexo. Equivalentemente, $e=uv$ es un puente si y solo si no hay ningún camino de $u$ a $v$ que no use $e$, es decir, si $e$ no pertenece a ningún ciclo.`,
        ],
      },
    ],
  },
  lowlinkBasics,
  {
    id: 'correctitud',
    title: 'Correctitud',
    items: [
      {
        kind: 'theorem',
        title: 'Criterio de los puentes',
        body: [
          t`Sea $T$ el árbol DFS. (a) Una arista que no es del árbol nunca es puente. (b) Una arista del árbol $pv$, con $p$ padre de $v$, es puente si y solo si $\mathrm{low}(v)>\mathrm{tin}(p)$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`(a) Si $e\notin T$, entonces $G-e$ contiene todo el árbol de expansión $T$, así que es conexo.`,
          t`(b) Al quitar $pv$ de $T$ quedan dos componentes: $T_v$ y $V\setminus T_v$. Luego $G-pv$ es conexo si y solo si alguna arista de $G$, distinta de $pv$, une $T_v$ con $V\setminus T_v$.`,
          t`Una arista así no es del árbol (las demás aristas de $T$ no cruzan entre las dos partes), de modo que es de retroceso: sus extremos son $x\in T_v$ e $y\notin T_v$ con uno ancestro del otro. Si $y$ fuera descendiente de $x$ estaría en $T_v$; luego $y$ es un ancestro de $x$ fuera de $T_v$, es decir, un ancestro propio de $v$, y por eso $\mathrm{tin}(y)\le\mathrm{tin}(p)$. Esto implica $\mathrm{low}(v)\le\mathrm{tin}(y)\le\mathrm{tin}(p)$.`,
          t`Recíprocamente, si $\mathrm{low}(v)\le\mathrm{tin}(p)<\mathrm{tin}(v)$, el mínimo se alcanza en una arista $xw$ que no es del árbol, con $x\in T_v$ y $\mathrm{tin}(w)\le\mathrm{tin}(p)<\mathrm{tin}(v)$. Entonces $w\notin T_v$ y esa arista une $T_v$ con $V\setminus T_v$.`,
          t`Así, $G-pv$ es conexo si y solo si $\mathrm{low}(v)\le\mathrm{tin}(p)$, y $pv$ es puente si y solo si $\mathrm{low}(v)>\mathrm{tin}(p)$.`,
        ],
      },
      {
        kind: 'corollary',
        title: 'Correctitud del algoritmo',
        body: [
          t`El algoritmo guarda en bridges exactamente los puentes de $G$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Cuando dfs($v$) vuelve a dfs($u$), con $u$ padre de $v$, el valor $\mathrm{low}[v]$ ya es $\mathrm{low}(v)$ (lema del low-link), y las líneas 10–11 añaden $uv$ si y solo si $\mathrm{low}(v)>\mathrm{tin}(u)$. Por el teorema, eso ocurre exactamente para los puentes. Las aristas que no son del árbol nunca se añaden, porque solo se comprueba la condición al volver de una llamada recursiva.`,
        ],
      },
    ],
  },
  {
    id: 'complejidad',
    title: 'Cota de complejidad',
    items: [
      {
        kind: 'theorem',
        title: 'Tiempo',
        body: [t`Con listas de adyacencia, el algoritmo se ejecuta en tiempo $O(|V|+|E|)$.`],
      },
      {
        kind: 'proof',
        body: [
          t`Es un DFS con $O(1)$ trabajo adicional por arista examinada (una comparación, un mínimo y, a lo sumo, una inserción en bridges) y por vértice. Cada arista se examina dos veces, una desde cada extremo, y cada vértice se visita una vez, como en la página de DFS: $O(|V|+|E|)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Aristas paralelas',
        body: [
          t`El código salta al padre por vértice ($v=p$), lo que es correcto solo en grafos simples. Con aristas paralelas, hay que saltar únicamente la arista concreta por la que se llegó (guardando su identificador): dos aristas paralelas forman un ciclo y ninguna es puente.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Memoria y recursión',
        body: [
          t`El espacio adicional es $O(|V|)$ (los arreglos $\mathrm{tin}$ y $\mathrm{low}$ y la pila de llamadas). Igual que en DFS, la recursión puede llegar a profundidad $|V|$.`,
        ],
      },
    ],
  },
];
