import type { TheorySection } from './types';

const t = String.raw;

/** Definiciones y lemas sobre SCC y DFS, compartidos por Tarjan y Kosaraju. */
export const sccBasics: TheorySection = {
  id: 'scc',
  title: 'Componentes fuertemente conexas y DFS',
  items: [
    {
      kind: 'definition',
      title: 'Componentes fuertemente conexas',
      body: [
        t`Sea $G=(V,E)$ un grafo dirigido. Dos vértices $x,y$ son equivalentes si cada uno es alcanzable desde el otro. Es una relación de equivalencia, y sus clases son las componentes fuertemente conexas (SCC). El grafo de condensación tiene un vértice por componente y una arista $C\to C'$ si hay una arista $u\to v$ con $u\in C$ y $v\in C'$, $C\ne C'$.`,
        t`El grafo de condensación no tiene ciclos: un ciclo $C_1\to\dots\to C_k\to C_1$ haría que todos los vértices de $C_1,\dots,C_k$ se alcanzasen entre sí, y entonces serían una sola componente.`,
      ],
    },
    {
      kind: 'definition',
      title: 'DFS sobre todo el grafo',
      body: [
        t`Se hace un DFS que, mientras queden vértices sin visitar, inicia una nueva llamada desde uno de ellos (bosque DFS). Sea $\mathrm{tin}(v)$ el instante en que empieza dfs($v$), $\mathrm{tout}(v)$ el instante en que termina, y $T_v$ el subárbol de $v$. Para una componente $C$, sea $r(C)$ su vértice de menor $\mathrm{tin}$ (la raíz de $C$) y $f(C)=\max_{x\in C}\mathrm{tout}(x)$.`,
        t`Usaremos el teorema del camino blanco de la página de DFS, cuya demostración vale para un bosque: $v$ es descendiente de $u$ si y solo si, en el instante $\mathrm{tin}(u)$, hay un camino de $u$ a $v$ cuyos vértices, salvo $u$, aún no están visitados.`,
      ],
    },
    {
      kind: 'lemma',
      title: 'Una componente cuelga de su raíz',
      body: [
        t`Sea $C$ una componente con raíz $r=r(C)$. Entonces $C\subseteq T_r$, y para todo $x\in C$ el camino del árbol de $r$ a $x$ está contenido en $C$. En particular $f(C)=\mathrm{tout}(r)$.`,
      ],
    },
    {
      kind: 'proof',
      body: [
        t`En el instante $\mathrm{tin}(r)$ todos los demás vértices de $C$ están sin visitar (por la elección de $r$), y cada $x\in C$ es alcanzable desde $r$ por un camino cuyos vértices están todos en $C$ (los vértices de un camino de $r$ a $x$ son alcanzables desde $r$ y alcanzan a $r$ pasando por $x$, así que están en $C$). Es un camino blanco, luego $x\in T_r$.`,
        t`Sea $z$ un vértice del camino del árbol de $r$ a $x$. Es alcanzable desde $r$, y alcanza a $x$ por el árbol y a $r$ desde $x$ dentro de $C$; luego $z\in C$. Por último, los demás vértices de $C$ son descendientes de $r$, así que terminan antes que $r$: $f(C)=\mathrm{tout}(r)$.`,
      ],
    },
    {
      kind: 'lemma',
      title: 'Orden de finalización',
      body: [
        t`Sean $C\ne C'$ dos componentes y supongamos que hay una arista $u\to v$ con $u\in C$ y $v\in C'$. Entonces $f(C)>f(C')$.`,
      ],
    },
    {
      kind: 'proof',
      body: [
        t`Sea $x$ el primer vértice descubierto de $C\cup C'$.`,
        t`Si $x\in C$: en el instante $\mathrm{tin}(x)$ todos los vértices de $C\cup C'$ están sin visitar. Los de $C$ son alcanzables desde $x$ por caminos dentro de $C$, y los de $C'$ por $x\leadsto u\to v\leadsto$ (dentro de $C$ y de $C'$). Todos son caminos blancos, así que todos los vértices de $C\cup C'$ son descendientes de $x$ y terminan no después que $x$. Entonces $f(C)=\mathrm{tout}(x)>f(C')$.`,
        t`Si $x\in C'$: ningún vértice de $C$ es alcanzable desde $x$, porque si lo fuera, $C'$ alcanzaría a $C$ y, con la arista $u\to v$, serían la misma componente. Todos los vértices de $C'$ son descendientes de $x$ (camino blanco dentro de $C'$), y dfs($x$) solo visita vértices alcanzables desde $x$, de modo que ningún vértice de $C$ se visita durante dfs($x$). Los vértices de $C$ están sin visitar en $\mathrm{tin}(x)$ y no son descendientes de $x$, así que se descubren después de $\mathrm{tout}(x)$. Por tanto $f(C')\le\mathrm{tout}(x)<\mathrm{tin}(c)<f(C)$ para cualquier $c\in C$.`,
      ],
    },
  ],
};
