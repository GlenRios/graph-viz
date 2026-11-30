import { matchingBasics } from './matchingBasics';
import type { Theory } from './types';

const t = String.raw;

export const kuhnTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'El algoritmo de Kuhn construye un emparejamiento máximo vértice a vértice. Para cada vértice $u$ del lado izquierdo busca, con un DFS, un camino de aumento que empiece en $u$: desde un izquierdo se baja por una arista cualquiera a un derecho $v$; si $v$ está libre, el camino termina; si no, se sigue por la arista del emparejamiento hasta su pareja mt[v] y se repite desde ella. Si se encuentra, se invierte y el emparejamiento crece en una arista.',
        ],
      },
      {
        kind: 'definition',
        title: 'Notación',
        body: [
          t`$G=(L\cup R,E)$ es bipartito con $n_L=|L|$, $n_R=|R|$, $V=L\cup R$ y $m=|E|$. mt[v] es la pareja de $v\in R$ (o $-1$) y $M$ es el emparejamiento que mt representa. used marca los derechos ya probados en la búsqueda actual.`,
        ],
      },
    ],
  },
  matchingBasics,
  {
    id: 'correctitud',
    title: 'Correctitud',
    items: [
      {
        kind: 'lemma',
        title: 'Qué hace tryKuhn',
        body: [
          t`Sea $u$ un vértice izquierdo libre y $M$ el emparejamiento antes de llamar a tryKuhn($u$) con used limpio. Si la llamada devuelve true, el nuevo mt es $M\oplus P$ para un camino de aumento $P$ que empieza en $u$ (y por tanto un emparejamiento con una arista más). Si devuelve false, no existe ningún camino de aumento respecto a $M$ que empiece en $u$, y mt no ha cambiado.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`La recursión recorre un grafo dirigido auxiliar: de un izquierdo $x$ salen arcos a todos sus vecinos $v$, y de un derecho emparejado $v$ sale un único arco a mt[v]. Los caminos de este grafo que empiezan en un izquierdo libre son exactamente los caminos alternantes. used marca cada derecho al visitarlo, así que cada derecho se visita una vez, y cada izquierdo, que solo se entra por la pareja de un derecho ya marcado, también.`,
          t`Si devuelve true, la pila de llamadas es $x_0=u,\,v_0,\,x_1=\mathrm{mt}[v_0],\,v_1,\ldots,x_k,\,v_k$ con $v_k$ libre. Las líneas 6–7 asignan mt[$v_i$]$=x_i$ al volver, para todo $i$ de $k$ hasta 0: es exactamente invertir el camino $P$, que es simple por la observación anterior y alternante por construcción; su extremo $u$ es libre y su extremo $v_k$ también. Aplica el lema de aumento.`,
          t`Si devuelve false, el DFS ha agotado todo lo alcanzable desde $u$ sin llegar a un derecho libre (en ese caso la línea 5 habría tenido éxito), y como visita todos los vértices alcanzables, ningún camino alternante desde $u$ acaba en un derecho libre. Durante esa búsqueda mt no se modifica, porque solo se escribe al devolver true.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'Quien fracasa una vez no vuelve a necesitarse',
        body: [
          t`Sea $u$ un izquierdo libre sin camino de aumento respecto a $M$, y sea $P$ un camino de aumento respecto a $M$ y $M'=M\oplus P$. Entonces $u$ no tiene camino de aumento respecto a $M'$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`$u$ no es el extremo izquierdo de $P$ (si lo fuese, $P$ sería un camino de aumento desde $u$ respecto a $M$) ni un vértice interior (están emparejados), y no es el extremo derecho porque está en $L$. Así $u\notin P$ y sigue libre en $M'$. Supongamos que $Q$ es un camino de aumento respecto a $M'$ que empieza en $u$ y acaba en $c$.`,
          t`Si $Q$ no tiene vértices en común con $P$, cada arista de $Q$ está en $M'$ si y solo si está en $M$ (solo cambian las de $P$), y los extremos siguen libres: $Q$ es de aumento respecto a $M$, contra la hipótesis. Si no, sea $x$ el primer vértice de $Q$, contando desde $u$, que está en $P$. Todo vértice de $P$ está cubierto en $M'$ por una arista de $P$; $Q$ llega a $x$ por una arista $yx$ con $y\notin P$, que no es de $P$ y por tanto no está en $M'$. En un camino alternante que sale de $u\in L$ por aristas fuera del emparejamiento, las aristas fuera de $M'$ se recorren de $L$ a $R$, así que $x\in R$ e $yx\notin M$ (su pertenencia no cambia).`,
          t`Sea $b$ el extremo de $P$ en $R$ (libre en $M$) y $P[x..b]$ el trozo de $P$ de $x$ a $b$. Desde $x\in R$ la primera arista de $P[x..b]$ está en $M$ (los derechos interiores de $P$ tienen su pareja en $P$ a continuación) y el trozo alterna hasta acabar en $b$ (si $x=b$, el trozo es trivial). El camino $Q[u..x]$ seguido de $P[x..b]$ es simple (el primero no toca $P$ salvo en $x$), alterna respecto a $M$ (llega a $x$ por una arista fuera de $M$ y sale por una de $M$) y va de $u$, libre, a $b$, libre. Es un camino de aumento respecto a $M$ desde $u$: contradicción.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Correctitud de Kuhn',
        body: [t`Al terminar, mt representa un emparejamiento máximo, y res es su tamaño.`],
      },
      {
        kind: 'proof',
        body: [
          t`Cada llamada con éxito deja un emparejamiento y sube res en uno, así que res $=|M|$ en todo momento. Un vértice emparejado lo sigue estando tras aumentar (los vértices de $P$ quedan cubiertos y los demás no cambian), y un izquierdo solo se empareja en su propia llamada o dentro de una recursión mientras ya está emparejado.`,
          t`Invariante: tras procesar $u_0,\ldots,u_i$, todo izquierdo procesado está emparejado o no tiene camino de aumento respecto al $M$ actual. Se establece cuando $u_i$ se procesa (por el lema de tryKuhn) y se conserva en los aumentos posteriores por el lema de «quien fracasa». Al final, todo izquierdo libre carece de camino de aumento. Pero un camino de aumento tiene un extremo libre en $L$, así que no existe ninguno, y por Berge $M$ es máximo.`,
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
        body: [t`Kuhn se ejecuta en tiempo $O(n_L\,(n_L+n_R+m))=O(V\cdot E)$ y usa espacio $O(V+E)$.`],
      },
      {
        kind: 'proof',
        body: [
          t`Una llamada desde la raíz visita cada derecho a lo sumo una vez (used) y cada izquierdo a lo sumo una vez, y recorre cada lista de adyacencia una vez: $O(n_L+n_R+m)$. Se hace una por cada izquierdo, más el fill de la línea 17, que cuesta $O(n_R)$. La recursión puede tener profundidad hasta $n_L$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Lo que no es código',
        body: [
          t`Los dos últimos pasos de la animación no forman parte del algoritmo: calculan $Z$, la cobertura mínima $K$ y, si el emparejamiento no cubre $L$, el violador de Hall, según el teorema de König de arriba. Sirven para comprobar visualmente que $|K|=|M|$.`,
        ],
      },
    ],
  },
];
