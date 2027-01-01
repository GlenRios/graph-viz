import { sccBasics } from './sccCommon';
import type { Theory } from './types';

const t = String.raw;

export const tarjanTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'Tarjan halla todas las componentes fuertemente conexas con un solo DFS y una pila. Cada vértice guarda su low-link: el menor orden de descubrimiento que puede alcanzar desde su subárbol usando una arista hacia un vértice que sigue en la pila. Cuando el low-link de un vértice es igual a su propio orden, ese vértice es la raíz de una componente y se desapila toda la componente.',
        ],
      },
      {
        kind: 'definition',
        title: 'Notación',
        body: [
          t`$\mathrm{tin}[v]$ es el orden de descubrimiento, $\mathrm{low}[v]$ el valor que calcula el código (líneas 2, 7 y 9), $\mathrm{st}$ la pila y $\mathrm{onSt}[v]$ indica si $v$ está en la pila. Un vértice se apila al entrar (línea 3) y se desapila solo en las líneas 13–18, cuando $\mathrm{low}[u]=\mathrm{tin}[u]$ para el vértice $u$ que termina.`,
        ],
      },
    ],
  },
  sccBasics,
  {
    id: 'correctitud',
    title: 'Correctitud',
    items: [
      {
        kind: 'lemma',
        title: 'Comportamiento de la pila',
        body: [
          t`Sea $v$ un vértice. Cuando dfs($v$) llega a la línea 12 se cumple lo siguiente, suponiendo que lo cumplieron todas las llamadas que terminaron antes:`,
          t`(i) $v$ es la raíz de su componente, $r(C(v))=v$, si y solo si $\mathrm{low}[v]=\mathrm{tin}[v]$.`,
          t`(ii) Si $v$ es raíz, los vértices que se desapilan hasta $v$ son exactamente los de su componente $C(v)$. Si no lo es, no se desapila nada.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por inducción sobre el orden en que terminan las llamadas. La hipótesis implica que un vértice $z$ se desapila únicamente cuando termina la llamada de su raíz $r(C(z))$, y entonces junto con toda su componente. Por tanto, mientras dfs($r(C(z))$) esté activa, $z$ (si ya se descubrió) sigue en la pila.`,
          t`Contenido de la pila. Los vértices apilados después de $v$ que siguen en la pila pertenecen a $T_v$. Un vértice $x\in T_v\setminus\{v\}$ ya se desapiló si y solo si su raíz $r(C(x))$ ya terminó, es decir, si y solo si $r(C(x))\in T_v\setminus\{v\}$ (la raíz es un ancestro de $x$ por el lema de la raíz). Luego, de $v$ hacia arriba, la pila contiene exactamente $$A=\{x\in T_v:\ r(C(x))=v\ \text{o}\ r(C(x))\ \text{es un ancestro propio de}\ v\}.\qquad(*)$$`,
          t`(i) $\Rightarrow$ Si $r(C(v))=v$ y fuera $\mathrm{low}[v]<\mathrm{tin}[v]$: el valor $\mathrm{low}[v]$ procede de alguna arista $x\to u$ con $x\in T_v$ examinada cuando $u$ estaba en la pila, con $\mathrm{tin}[u]<\mathrm{tin}[v]$. Como $u$ está en la pila, su raíz $r(C(u))$ no ha terminado, así que es un ancestro de $x$ (o $x$ mismo); y como $\mathrm{tin}(r(C(u)))\le\mathrm{tin}[u]<\mathrm{tin}[v]$, es un ancestro propio de $v$. Entonces $v$ alcanza a $x$ (por el árbol), $x\to u$, $u$ alcanza a $r(C(u))$ y este alcanza a $v$ (por el árbol): $v\in C(u)$ y $r(C(v))=r(C(u))\ne v$. Contradicción.`,
          t`(i) $\Leftarrow$ Si $r(C(v))\ne v$, la raíz $r=r(C(v))$ es un ancestro propio de $v$. Sea $P$ un camino de $v$ a $r$ dentro de $C(v)$ y sea $z$ el primer vértice de $P$ fuera de $T_v$, precedido por $x\in T_v$ (existe porque $r\notin T_v$). La arista $x\to z$ no es del árbol (si $z$ estuviera sin visitar cuando se examinó, sería hijo de $x$ y estaría en $T_v$), así que $z$ ya estaba visitado, y como $z\notin T_v$ y se visitó antes de que terminase dfs($v$), $\mathrm{tin}[z]<\mathrm{tin}[v]$. Además $z\in C(v)$, cuya raíz $r$ seguía activa, luego $z$ estaba en la pila (línea 8) y la línea 9 hizo $\mathrm{low}[x]\le\mathrm{tin}[z]$. Ese valor sube por el árbol hasta $v$ (línea 7), y $\mathrm{low}[v]\le\mathrm{tin}[z]<\mathrm{tin}[v]$.`,
          t`(ii) Si $v$ es raíz, ningún $x\in T_v$ tiene como raíz un ancestro propio $r'$ de $v$: por el lema de la raíz, el camino del árbol de $r'$ a $x$ está en $C(x)$ y pasa por $v$, y entonces $v\in C(x)$, con $r(C(v))=r'\ne v$. Así, en $(*)$ solo queda $r(C(x))=v$, es decir, $A=C(v)\cap T_v=C(v)$ (por el lema). Por (i) $v$ cumple $\mathrm{low}[v]=\mathrm{tin}[v]$, el while desapila de la cima hasta $v$, y eso son exactamente los vértices de $A$. Si $v$ no es raíz, (i) da $\mathrm{low}[v]<\mathrm{tin}[v]$ y no se desapila nada.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Correctitud de Tarjan',
        body: [
          t`Al terminar, $\mathrm{comp}[x]=\mathrm{comp}[y]$ si y solo si $x$ e $y$ están en la misma componente fuertemente conexa. Además, si hay una arista de una componente $C$ a otra $C'$, entonces el número de $C$ es mayor que el de $C'$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Todo vértice se descubre (el bucle de la línea 24 inicia un DFS desde cada vértice sin visitar). Todo vértice $x$ se desapila cuando termina la raíz de su componente, y entonces recibe un número que es el mismo para toda la componente y distinto del de las demás (el contador $\mathrm{nComp}$ aumenta en cada componente), por el lema.`,
          t`Orden. Cada componente $C$ recibe su número en el instante $\mathrm{tout}(r(C))=f(C)$. Si hay una arista $C\to C'$, el lema de orden de finalización da $f(C)>f(C')$, de modo que $C'$ se cierra antes que $C$ y recibe un número menor.`,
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
        body: [t`Con listas de adyacencia, Tarjan se ejecuta en tiempo $O(|V|+|E|)$.`],
      },
      {
        kind: 'proof',
        body: [
          t`Hay una llamada por vértice. Cada arista se examina una sola vez (desde su origen), con coste $O(1)$: una comparación con $\mathrm{tin}$, la consulta de $\mathrm{onSt}$ y un mínimo. Cada vértice se apila una vez y se desapila una vez. Sumando, $O(|V|+|E|)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Aristas hacia vértices que ya no están en la pila',
        body: [
          t`La línea 8 solo tiene en cuenta una arista $u\to v$ cuando $v$ sigue en la pila. Si no está, $v$ pertenece a una componente ya cerrada, de la cual no se puede volver a $u$ (si pudiera, $u$ y $v$ serían de la misma componente), así que la arista no puede aportar nada a $\mathrm{low}[u]$. En la animación estas aristas aparecen como "ya pertenece a la componente $C_k$".`,
        ],
      },
      {
        kind: 'remark',
        title: 'Memoria',
        body: [t`El espacio adicional es $O(|V|)$: $\mathrm{tin}$, $\mathrm{low}$, $\mathrm{comp}$, la pila y la pila de llamadas.`],
      },
    ],
  },
];
