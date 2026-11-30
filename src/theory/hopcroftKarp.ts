import { matchingBasics } from './matchingBasics';
import type { Theory } from './types';

const t = String.raw;

export const hopcroftKarpTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'Hopcroft–Karp acelera a Kuhn buscando varios caminos de aumento a la vez. Trabaja por fases: una BFS desde los izquierdos libres da a cada izquierdo una capa dist, y un DFS encuentra un conjunto maximal de caminos de aumento de longitud mínima, disjuntos entre sí, siguiendo solo aristas que bajan una capa. Tras cada fase, el camino de aumento más corto es estrictamente más largo, y eso acota las fases por $O(\\sqrt{V})$.',
        ],
      },
      {
        kind: 'definition',
        title: 'Capas y límite',
        body: [
          t`Sea $M$ el emparejamiento al empezar una fase. Para un izquierdo $u$, $\mathrm{dist}_0(u)$ es el menor número de aristas de $M$ de un camino alternante que va de un izquierdo libre a $u$ (0 para los libres; $\infty$ si no hay). Sea $\ell$ la longitud, en aristas, del camino de aumento más corto, y $k=(\ell-1)/2$: un camino de aumento $x_0v_0x_1\cdots x_kv_k$ tiene $k$ aristas de $M$. En el código, limit vale $k$ si existe algún camino de aumento y $\infty$ si no. Aquí $V=|L|+|R|$ y $E$ es el número de aristas.`,
        ],
      },
    ],
  },
  matchingBasics,
  {
    id: 'fase',
    title: 'Una fase',
    items: [
      {
        kind: 'lemma',
        title: 'Lo que calcula la BFS',
        body: [
          t`La BFS termina con limit $=k$ si existe un camino de aumento, y con limit $=\infty$ (devuelve false) si no existe ninguno. Los izquierdos con $\mathrm{dist}_0\le k$ reciben exactamente ese valor. Además, si $x_0v_0\cdots x_kv_k$ es un camino de aumento de longitud mínima, entonces $\mathrm{dist}_0(x_j)=j$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`La BFS es la búsqueda habitual en el grafo auxiliar (de un izquierdo a un vecino derecho y, por la arista del emparejamiento, a su pareja), con una capa por cada arista de $M$. La cola sale en orden no decreciente de dist, y mientras se escanean izquierdos de capa $\le$ limit se cumple dist$[u]=\mathrm{dist}_0(u)$ (línea 15). Un izquierdo $u$ tiene un vecino derecho libre si y solo si es el último izquierdo $x_k$ de algún camino de aumento: basta añadir ese vecino a un camino alternante de un libre a $u$. Por eso el menor $\mathrm{dist}_0(u)$ entre los izquierdos con vecino libre es el menor número de aristas de $M$ de un camino de aumento, es decir, $k$.`,
          t`limit solo baja al escanear un $u$ con vecino libre (línea 13). Las capas se escanean en orden creciente y la BFS se detiene solo al sacar un izquierdo de capa mayor que limit (línea 10), así que se escanean todas las capas hasta $k$: la capa $k$ fija limit $=k$ y las capas anteriores no tienen vecinos libres. Si no hay camino de aumento, ningún derecho libre es alcanzable, limit sigue en $\infty$ y la BFS no se corta.`,
          t`Para $x_j$ en un camino de aumento de longitud mínima: $\mathrm{dist}_0(x_j)\le j$ porque el prefijo $x_0\cdots x_j$ tiene $j$ aristas de $M$. Si fuera $<j$, uniendo un camino alternante más corto hasta $x_j$ con el sufijo $v_j x_{j+1}\cdots v_k$ se obtendría un camino alternante de un izquierdo libre a un derecho libre con menos de $k$ aristas de $M$; contiene un camino de aumento más corto que $\ell$, absurdo.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'Cada camino que encuentra el DFS es de longitud mínima',
        body: [
          t`Un dfs($u$) que devuelve true desde un izquierdo libre produce un camino de aumento respecto al emparejamiento actual con exactamente $2k+1$ aristas.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`La raíz tiene dist $=0$ y cada llamada recursiva baja a un izquierdo de capa una unidad mayor (línea 27); la línea 26 solo acepta un derecho libre cuando dist$[u]=$ limit. Luego el camino tiene $k$ izquierdos intermedios, $k$ aristas de $M$ y $k+1$ fuera de $M$. Las líneas 28 invierten esas aristas, como en Kuhn (el lema de aumento).`,
        ],
      },
      {
        kind: 'lemma',
        title: 'Los caminos de una fase son disjuntos',
        body: [
          t`Si en una fase el DFS ya encontró un camino $P$, ninguna llamada posterior de esa fase entra en un vértice de $P$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Sea $P=x_0v_0x_1\cdots x_kv_k$ con capas $\mathrm{dist}_0(x_j)=j$ (las de la BFS) y emparejamiento antiguo $v_j\!-\!x_{j+1}$ para $j<k$. Tras invertirlo, $v_j$ queda emparejado con $x_j$. Un izquierdo $u'$ de capa $d$ (de las originales) solo puede entrar en $x_j$ a través de $v_j$, y eso exige $\mathrm{dist}[x_j]=j=d+1$ (línea 27) y que $u'$ sea vecino de $v_j$. Pero la BFS escaneó a $u'$ cuando $d\le k$, y en ese momento la pareja antigua de $v_j$, $x_{j+1}$, cumplía $\mathrm{dist}_0(x_{j+1})\le d+1$ (si $j<k$), es decir, $j+1\le d+1$, o sea $j\le d$: contradicción con $j=d+1$. Para $j=k$, $v_k$ era libre y adyacente a $u'$, luego limit $\le d=k-1<k=$ limit; contradicción. El caso $j=0$ es imposible porque pediría $d=-1$, y $x_0$ ya no es una raíz libre. Así ningún izquierdo de $P$ vuelve a llamarse, y ningún derecho de $P$ puede ser el extremo de un camino posterior (está emparejado, y para continuar por él habría que llamar a su pareja, que está en $P$).`,
        ],
      },
      {
        kind: 'lemma',
        title: 'El conjunto de caminos de la fase es maximal',
        body: [
          t`Sea $M$ el emparejamiento al empezar la fase. Después de la fase no existe un camino de aumento respecto a $M$ de longitud $2k+1$ que sea disjunto (en vértices) de todos los caminos encontrados. En particular, si existe algún camino de aumento, la fase encuentra al menos uno.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Supongamos que $Q=q_0v_0q_1\cdots q_kv_k$ lo es. Por el primer lema, $\mathrm{dist}_0(q_j)=j$ (es de longitud mínima). Como $Q$ no toca ningún camino encontrado, sus aristas y los emparejamientos de sus vértices no cambiaron durante la fase: $v_k$ sigue libre y $\mathrm{mR}[v_j]=q_{j+1}$.`,
          t`Afirmamos que dfs($q_j$) no se llama nunca en la fase, por inducción descendente en $j$. Si se llamara, la primera llamada recorre $q_j$ desde it$=0$ (una segunda llamada exigiría dist$[q_j]\ne\infty$, y solo un false lo pone en $\infty$; un true lo dejaría en un camino encontrado, y $Q$ no toca ninguno). Esa llamada no puede devolver true, porque $q_j$ estaría en un camino encontrado. Luego recorre toda su lista hasta la arista $q_jv_j$. Si $j=k$, $v_k$ está libre y dist$[q_k]=k=$ limit (nadie lo puso en $\infty$ antes), así que la línea 26 devuelve true: contradicción. Si $j<k$, $\mathrm{mR}[v_j]=q_{j+1}$, dist$[q_{j+1}]=j+1=\mathrm{dist}[q_j]+1$ salvo que $q_{j+1}$ haya sido puesto en $\infty$, lo que solo ocurre tras una llamada a dfs($q_{j+1}$), que por hipótesis de inducción no ocurre. Entonces se llama a dfs($q_{j+1}$): contradicción.`,
          t`En particular, dfs($q_0$) nunca se llama. Pero $q_0$ es libre al empezar la fase y sigue libre (no está en ningún camino encontrado), así que el bucle de la línea 42 lo llama: contradicción. Si hay algún camino de aumento, tomando $Q$ de longitud mínima y la lista vacía de caminos encontrados, la fase no puede terminar sin encontrar alguno.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'Tras una fase, el camino de aumento más corto es más largo',
        body: [
          t`Sea $M'$ el emparejamiento al terminar la fase. Todo camino de aumento respecto a $M'$ tiene más de $\ell=2k+1$ aristas.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Sean $P_1,\ldots,P_r$ los caminos encontrados en la fase: de longitud $\ell$, disjuntos y con $M'=M\oplus(P_1\cup\cdots\cup P_r)$. Sea $Q$ un camino de aumento respecto a $M'$. Entonces $M'\oplus Q$ tiene $|M|+r+1$ aristas, y $M\oplus(M'\oplus Q)=(P_1\cup\cdots\cup P_r)\oplus Q$ contiene, por el argumento del teorema de Berge, al menos $r+1$ caminos de aumento respecto a $M$, disjuntos entre sí, cada uno de longitud $\ge\ell$. Por tanto $|(P_1\cup\cdots\cup P_r)\oplus Q|\ge(r+1)\ell$. Pero $|(\bigcup P_i)\oplus Q|=r\ell+|Q|-2\,|Q\cap\bigcup P_i|$ (cuenta de aristas). Despejando, $|Q|\ge\ell+2\,|Q\cap\bigcup P_i|\ge\ell$.`,
          t`Si $|Q|=\ell$, $Q$ no comparte aristas con ningún $P_i$. Tampoco vértices: cada vértice de $P_i$ está cubierto en $M'$ por una arista de $P_i$; si estuviera en $Q$ como interior, esa arista estaría en $Q$ (alternancia); si fuera extremo de $Q$, sería libre, y no lo es. Entonces $Q$ es un camino de aumento respecto a $M$ de longitud $\ell$, disjunto de todos los $P_i$, y el lema anterior lo excluye. Por tanto $|Q|>\ell$. Como las longitudes son impares, $|Q|\ge\ell+2$.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Correctitud de Hopcroft–Karp',
        body: [t`El algoritmo termina y devuelve el tamaño de un emparejamiento máximo.`],
      },
      {
        kind: 'proof',
        body: [
          t`Cada fase con bfs $=$ true encuentra al menos un camino y aumenta $|M|$ (último lema de la sección), y $|M|\le\min(|L|,|R|)$; por tanto hay un número finito de fases. El bucle sale cuando la BFS no alcanza ningún derecho libre; como en ese caso no se corta por límite (limit $=\infty$), la BFS ha recorrido todo lo alcanzable por caminos alternantes desde los izquierdos libres, y no hay camino de aumento. Por Berge, $M$ es máximo.`,
        ],
      },
    ],
  },
  {
    id: 'complejidad',
    title: 'Cota de complejidad',
    items: [
      {
        kind: 'lemma',
        title: 'Coste de una fase',
        body: [t`Una fase cuesta $O(V+E)$.`],
      },
      {
        kind: 'proof',
        body: [
          t`La BFS escanea cada lista a lo sumo una vez. En el DFS, un izquierdo solo se llama de nuevo si no devolvió nada aún; una llamada que devuelve false lo deja con dist $=\infty$ y no se repite, y una que devuelve true lo deja en un camino encontrado, donde no vuelve a entrar (lema de disjunción). Los punteros it solo avanzan, y cada avance consume una arista, así que el total de aristas recorridas por el DFS es $O(E)$ y las llamadas son $O(V)$.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Número de fases y tiempo total',
        body: [
          t`Hopcroft–Karp hace menos de $\tfrac32\sqrt V+1$ fases y se ejecuta en tiempo $O(E\sqrt V)$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por el último lema de caminos, tras $j$ fases, todo camino de aumento tiene al menos $2j+1$ aristas, es decir, al menos $2j+2$ vértices. Sea $M^*$ un emparejamiento máximo y $M$ el emparejamiento tras $j$ fases. Los caminos de $M\oplus M^*$ con una arista más de $M^*$ que de $M$ son caminos de aumento respecto a $M$, disjuntos entre sí, y hay al menos $|M^*|-|M|$. Cada uno usa al menos $2j+2$ vértices, luego $(|M^*|-|M|)(2j+2)\le V$. Cada fase posterior aumenta $|M|$ en al menos 1, así que quedan a lo sumo $V/(2j+2)$ fases con aumento.`,
          t`Con $j=\lfloor\sqrt V\rfloor$ resulta $j+V/(2j+2)<\sqrt V+\sqrt V/2$ fases con aumento (usando $j+1>\sqrt V$), más la BFS final que devuelve false. Con $O(V+E)$ por fase, el total es $O(\sqrt V\,(V+E))=O(E\sqrt V)$ si $E\ge V/2$, como ocurre en grafos sin vértices aislados.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Relación con Dinic',
        body: [
          t`Es Dinic sobre la red $s\to L\to R\to t$ con todas las capacidades 1: las capas son el grafo de niveles, y el DFS con punteros it calcula un flujo bloqueante. En redes unitarias de este tipo, la cota de fases pasa de $O(V)$ a $O(\sqrt V)$.`,
        ],
      },
    ],
  },
];
