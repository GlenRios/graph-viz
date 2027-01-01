import { lowlinkBasics } from './lowlinkCommon';
import type { Theory } from './types';

const t = String.raw;

export const articulationTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'Un punto de articulación es un vértice cuya eliminación desconecta el grafo. En el árbol DFS, un vértice no raíz lo es si alguno de sus hijos no puede "escapar" de su subárbol sin pasar por él; la raíz lo es si tiene más de un hijo.',
        ],
      },
      {
        kind: 'definition',
        title: 'Punto de articulación',
        body: [
          t`Sea $G$ conexo. Un vértice $u$ es un punto de articulación si $G-u$ (el grafo sin $u$ ni sus aristas) no es conexo.`,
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
        title: 'Criterio de los puntos de articulación',
        body: [
          t`Sea $T$ el árbol DFS. (a) Un vértice $u$ que no es la raíz es punto de articulación si y solo si tiene algún hijo $c$ con $\mathrm{low}(c)\ge\mathrm{tin}(u)$. (b) La raíz es punto de articulación si y solo si tiene al menos dos hijos.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Al quitar $u$ de $T$ queda un bosque cuyas partes son los subárboles $T_c$ de los hijos $c$ de $u$ y, si $u$ no es la raíz, la parte $R=V\setminus T_u$ (que es $T$ menos el subárbol de $u$, conexa y con la raíz). Cada parte es conexa en $G-u$. Veamos qué aristas de $G-u$ unen partes distintas.`,
          t`Una arista así no es del árbol (las del árbol que no inciden en $u$ quedan dentro de una parte), así que es de retroceso $xy$ con $y$ ancestro de $x$. Si $x\in T_c$, el ancestro $y$ no está en $T_c$ y no es $u$ (la arista no incide en $u$); luego $y$ es un ancestro propio de $u$ y está en $R$. En particular no hay aristas entre $T_c$ y $T_{c'}$ con $c\ne c'$: un ancestro de un vértice de $T_c$ no puede estar en $T_{c'}$. Por tanto, las únicas aristas entre partes distintas unen algún $T_c$ con $R$, y parten de un vértice de $T_c$ a un ancestro propio de $u$.`,
          t`(a) Como $R$ es conexa, $G-u$ es conexo si y solo si cada $T_c$ tiene una arista de retroceso hacia un ancestro propio de $u$, es decir, hacia un vértice $w$ con $\mathrm{tin}(w)<\mathrm{tin}(u)$. Las aristas que no son del árbol con un extremo en $T_c$ van a vértices de $T_c$ (con $\mathrm{tin}\ge\mathrm{tin}(c)>\mathrm{tin}(u)$), a $u$ (con $\mathrm{tin}(u)$) o a ancestros propios de $u$ (con $\mathrm{tin}<\mathrm{tin}(u)$); además $\mathrm{tin}(c)>\mathrm{tin}(u)$. Luego $\mathrm{low}(c)<\mathrm{tin}(u)$ si y solo si existe esa arista. Así, $G-u$ es conexo si y solo si $\mathrm{low}(c)<\mathrm{tin}(u)$ para todo hijo $c$, y $u$ es punto de articulación si y solo si algún hijo cumple $\mathrm{low}(c)\ge\mathrm{tin}(u)$.`,
          t`(b) Si $u$ es la raíz no hay parte $R$, y las partes son los $T_c$, sin aristas entre ellas, de modo que $G-u$ tiene tantas componentes como hijos. Es conexo si y solo si $u$ tiene a lo sumo un hijo (si no tiene hijos, $G$ es un solo vértice).`,
        ],
      },
      {
        kind: 'corollary',
        title: 'Correctitud del algoritmo',
        body: [
          t`El algoritmo marca isCut exactamente en los puntos de articulación de $G$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Al volver de cada hijo $c$ de un vértice no raíz $u$, $\mathrm{low}[c]=\mathrm{low}(c)$ y las líneas 11–12 marcan $u$ si y solo si $\mathrm{low}(c)\ge\mathrm{tin}(u)$. Las líneas 16–17 marcan la raíz si y solo si $\mathrm{children}>1$. Por el teorema, eso es exactamente lo que se pide. Marcar un vértice varias veces no cambia el resultado.`,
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
          t`Es un DFS con $O(1)$ trabajo adicional por arista examinada y por vértice; cada arista se examina dos veces y cada vértice se visita una vez: $O(|V|+|E|)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Diferencia con los puentes',
        body: [
          t`Para los puentes la condición es $\mathrm{low}(v)>\mathrm{tin}(u)$ (estricta); para los puntos de articulación es $\mathrm{low}(c)\ge\mathrm{tin}(u)$. Con la desigualdad no estricta, la arista de retroceso que llega hasta $u$ sirve para volver a $u$ pero no para escapar de $u$: al quitar el vértice $u$ esa arista desaparece, mientras que al quitar solo la arista $uv$ se conserva.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Memoria',
        body: [t`El espacio adicional es $O(|V|)$.`],
      },
    ],
  },
];
