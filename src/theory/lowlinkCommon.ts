import type { TheorySection } from './types';

const t = String.raw;

/** Árbol DFS en grafos no dirigidos y low-link; compartido por puentes, articulación y árbol de puentes. */
export const lowlinkBasics: TheorySection = {
  id: 'lowlink',
  title: 'Árbol DFS, aristas de retroceso y low-link',
  items: [
    {
      kind: 'definition',
      title: 'Notación',
      body: [
        t`Sea $G=(V,E)$ un grafo no dirigido, conexo y simple (sin lazos ni aristas paralelas), y sea $s$ el origen del DFS. $\mathrm{tin}(v)$ es el orden de descubrimiento de $v$ ($0,1,2,\dots$), $T$ es el árbol DFS (sus aristas son las que llevan a un vértice no visitado) y $T_v$ es el subárbol de $v$. Un vértice $y$ es ancestro de $x$ si $x\in T_y$. Los ancestros de un vértice forman una cadena, y si $y$ es ancestro de $x$ entonces $\mathrm{tin}(y)\le\mathrm{tin}(x)$.`,
        t`Todos los vértices descubiertos mientras dfs($v$) está activa pertenecen a $T_v$, y $T_v$ consta exactamente de ellos. Por tanto, si $\mathrm{tin}(v)<\mathrm{tin}(z)$ y $z\notin T_v$, entonces $z$ se descubre después de que dfs($v$) termina.`,
      ],
    },
    {
      kind: 'lemma',
      title: 'Aristas de retroceso',
      body: [
        t`Toda arista $xy\in E$ que no es del árbol une un vértice con uno de sus ancestros (y no con un padre: esa arista sí es del árbol). Se llama arista de retroceso.`,
      ],
    },
    {
      kind: 'proof',
      body: [
        t`Sea $\mathrm{tin}(x)<\mathrm{tin}(y)$. En el instante $\mathrm{tin}(x)$, $y$ todavía no está visitado y hay una arista de $x$ a $y$; el camino $x,y$ es un camino blanco. Por el teorema del camino blanco (página de DFS; su demostración sirve igual para un DFS desde cualquier origen), $y$ es descendiente de $x$. Como $xy$ no es del árbol, $y$ no es hijo de $x$.`,
      ],
    },
    {
      kind: 'definition',
      title: 'Low-link',
      body: [
        t`Para $v\in V$ definimos $$\mathrm{low}(v)=\min\big(\{\mathrm{tin}(v)\}\cup\{\mathrm{tin}(w) : xw\in E \text{ no es del árbol},\ x\in T_v\}\big).$$ Es decir, el menor $\mathrm{tin}$ que se alcanza desde el subárbol de $v$ usando a lo sumo una arista que no es del árbol. Siempre $\mathrm{low}(v)\le\mathrm{tin}(v)$.`,
        t`Si $\mathrm{low}(v)<\mathrm{tin}(v)$, el mínimo se alcanza en una arista $xw$ con $x\in T_v$ y $\mathrm{tin}(w)<\mathrm{tin}(v)$, de modo que $w\notin T_v$ y, por el lema, $w$ es un ancestro propio de $v$.`,
      ],
    },
    {
      kind: 'lemma',
      title: 'El código calcula low',
      body: [
        t`Cuando dfs($v$) termina, el arreglo del código cumple $\mathrm{low}[v]=\mathrm{low}(v)$.`,
      ],
    },
    {
      kind: 'proof',
      body: [
        t`Por inducción sobre la altura de $v$ en $T$. Como $T_v=\{v\}\cup\bigcup_c T_c$ (unión sobre los hijos $c$ de $v$), una arista que no es del árbol con extremo $x\in T_v$ tiene $x=v$ o $x\in T_c$ para algún hijo $c$. Por tanto $$\mathrm{low}(v)=\min\Big(\mathrm{tin}(v),\ \min_{vw\notin T}\mathrm{tin}(w),\ \min_{c}\mathrm{low}(c)\Big).$$ El código parte de $\mathrm{low}[v]=\mathrm{tin}[v]$, toma el mínimo con $\mathrm{low}[c]$ al volver de cada hijo $c$ (que, por hipótesis, vale $\mathrm{low}(c)$) y con $\mathrm{tin}[w]$ para cada vecino $w$ ya visitado distinto del padre.`,
        t`Esos vecinos son exactamente los extremos $w$ de aristas $vw$ que no son del árbol: la arista al padre es del árbol (y por eso se salta, usando que el grafo es simple), y cada hijo es un vecino que estaba sin visitar cuando le tocó el turno.`,
      ],
    },
  ],
};
