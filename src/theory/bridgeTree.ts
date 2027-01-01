import { lowlinkBasics } from './lowlinkCommon';
import type { Theory } from './types';

const t = String.raw;

export const bridgeTreeTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'Si se quitan todos los puentes, el grafo se parte en trozos sin puentes: las componentes 2-aristo-conexas. Al contraer cada una a un vértice y conservar los puentes como aristas queda un árbol, el árbol de puentes. Con el mismo DFS que halla los puentes y una pila se obtienen las componentes en una sola pasada.',
        ],
      },
      {
        kind: 'definition',
        title: 'Componentes y árbol de puentes',
        body: [
          t`Sea $G$ conexo y simple, y $B$ el conjunto de sus puentes. Las componentes 2-aristo-conexas son las componentes conexas de $(V,E\setminus B)$; dos vértices están en la misma componente si y solo si hay un camino entre ellos sin puentes. El árbol de puentes tiene un vértice por componente y, por cada puente $uv$, una arista entre la componente de $u$ y la de $v$.`,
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
        kind: 'lemma',
        title: 'Cabezas de componente',
        body: [
          t`Para un vértice $u$ se cumple $\mathrm{low}(u)=\mathrm{tin}(u)$ si y solo si $u$ es la raíz o la arista del árbol que lo une a su padre es un puente.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Para la raíz, $\mathrm{low}=\mathrm{tin}=0$ ya que no hay vértices con $\mathrm{tin}$ menor. Sea $u$ no raíz y $p$ su padre. Si $\mathrm{low}(u)<\mathrm{tin}(u)$, por la definición de low-link existe un ancestro propio $w$ de $u$ con $\mathrm{low}(u)=\mathrm{tin}(w)\le\mathrm{tin}(p)$, y $pu$ no es puente por el criterio de los puentes. Si $\mathrm{low}(u)=\mathrm{tin}(u)>\mathrm{tin}(p)$, $pu$ es puente por el mismo criterio. Así, $\mathrm{low}(u)=\mathrm{tin}(u)$ si y solo si $pu$ es puente.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'Forma de una componente',
        body: [
          t`Sea $h$ una cabeza (la raíz o un vértice cuyo padre está unido por un puente). Entonces su componente es $K_h=T_h\setminus\bigcup_{c}T_c$, donde $c$ recorre las cabezas que son descendientes propios de $h$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Sea $K=K_h$. $K$ es conexo sin puentes: si $x\in K$, todo vértice $y$ del camino del árbol de $x$ a $h$ está en $K$ (si $y$ estuviera en un $T_c$ con $c$ cabeza propia, también $x\in T_c$), y $y\ne h$ no es cabeza (si lo fuera, $y\in T_y\subseteq$ un $T_c$ excluido), así que su arista al padre no es puente. Por tanto $K$ está contenido en una componente de $(V,E\setminus B)$.`,
          t`Ninguna arista de $E\setminus B$ sale de $K$. Las aristas del árbol que salen de $K$ son la que une $h$ con su padre (un puente, si $h$ no es la raíz) y las que unen $K$ con una cabeza $c$ (puentes). Una arista de retroceso $xy$ con $x\in K$ e $y\notin K$ tiene un extremo ancestro del otro. Si $y$ es ancestro de $x$ y está fuera de $K$, está por encima de $h$, y entonces $\mathrm{low}(h)\le\mathrm{tin}(y)<\mathrm{tin}(h)$, lo que contradice que $h$ sea cabeza. Si $y$ es descendiente de $x$ y está fuera de $K$, está en algún $T_c$ con $c$ cabeza propia, y $x$ es un ancestro propio de $c$ en $K$; entonces $\mathrm{low}(c)\le\mathrm{tin}(x)<\mathrm{tin}(c)$, que contradice que $c$ sea cabeza. Luego $K$ es una componente completa.`,
          t`Todo vértice pertenece a alguna $K_h$: tomando la cabeza más cercana por encima de él (existe, la raíz es cabeza).`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Correctitud de la pila',
        body: [
          t`Cuando dfs($u$) llega a la línea 15 con $\mathrm{low}[u]=\mathrm{tin}[u]$, los vértices que se desapilan hasta $u$ son exactamente los de la componente $K_u$, y cada componente se obtiene así una sola vez.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por inducción sobre el orden en que terminan las llamadas. Supongamos que todas las llamadas que terminaron antes se comportaron así: cuando terminó dfs($h$) con $h$ cabeza, se desapiló exactamente $K_h$, y cuando terminó una que no era cabeza no se desapiló nada. Para cada vértice $x$ sea $h(x)$ su cabeza más cercana (él mismo o un ancestro); por el lema, $x\in K_{h(x)}$.`,
          t`Sea $u$ una cabeza y miremos la pila en la línea 15 de dfs($u$). Lo que hay sobre $u$ (y $u$) se apiló durante dfs($u$), luego está en $T_u$. Un vértice $x\in T_u\setminus\{u\}$ ya fue desapilado si y solo si $h(x)$ es un descendiente propio de $u$, es decir, si y solo si $x\in T_c$ para alguna cabeza $c$ descendiente propia de $u$ (en ese caso $h(x)\in T_c$ ya terminó). Por tanto, de $u$ hacia arriba la pila contiene exactamente $T_u\setminus\bigcup_c T_c=K_u$, y desapilar hasta $u$ extrae todos esos vértices y ninguno más.`,
          t`Si $u$ no es cabeza no se desapila nada y sus vértices siguen en la pila hasta que termine su cabeza $h(u)$. Cada vértice se asigna una sola vez, cuando termina su cabeza, y las componentes $K_h$ cubren todos los vértices.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'El árbol de puentes es un árbol',
        body: [
          t`El grafo contraído (un vértice por componente, una arista por puente) es conexo, sin lazos, sin aristas paralelas y sin ciclos; por tanto es un árbol con $|B|+1$ vértices.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Conexo: dos componentes cualesquiera contienen vértices $a$ y $b$ de $G$, que está conectado, y un camino de $a$ a $b$ en $G$ se proyecta a un recorrido entre las componentes usando puentes.`,
          t`Sin lazos ni ciclos: supongamos que hay una sucesión cerrada de $k\ge1$ puentes distintos $e_1,\dots,e_k$ en el grafo contraído (un lazo es $k=1$; dos aristas paralelas, $k=2$), que pasa por componentes $K_1,\dots,K_k$. Como cada $K_i$ es conexa en $E\setminus B$, podemos unir, dentro de cada $K_i$, el extremo por donde llega un puente con el extremo por donde sale el siguiente, usando aristas que no son puentes. Se obtiene un recorrido cerrado en $G$ que usa $e_1$ exactamente una vez. Quitando $e_1$, el recorrido restante une sus dos extremos en $G-e_1$, luego $e_1$ no es puente. Contradicción.`,
          t`Un grafo conexo y sin ciclos es un árbol; tiene una arista por puente y, por tanto, $|B|+1$ vértices.`,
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
        body: [
          t`Calcular las componentes 2-aristo-conexas, los puentes y el árbol de puentes cuesta $O(|V|+|E|)$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`El DFS cuesta $O(|V|+|E|)$ como en los puentes. Cada vértice se apila y se desapila exactamente una vez, con coste $O(1)$ cada vez: $O(|V|)$. Construir el árbol recorre los $|B|\le|V|-1$ puentes con coste $O(1)$ por puente. En total, $O(|V|+|E|)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Aplicaciones',
        body: [
          t`El árbol de puentes reduce consultas sobre el grafo a consultas sobre un árbol. Por ejemplo, el número mínimo de puentes que debe cruzar un camino de $a$ a $b$ es la distancia entre las componentes de $a$ y de $b$ en el árbol: cualquier camino debe cruzar los puentes del camino del árbol, y existe uno que cruza solo esos.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Memoria',
        body: [t`El espacio adicional es $O(|V|)$: $\mathrm{tin}$, $\mathrm{low}$, $\mathrm{comp}$, la pila y el árbol.`],
      },
    ],
  },
];
