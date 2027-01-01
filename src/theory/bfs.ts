import type { Theory } from './types';

const t = String.raw;

export const bfsTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'BFS explora el grafo por capas: primero el origen, luego sus vecinos, luego los vecinos de estos que aún no se habían visto, y así sucesivamente. La cola garantiza que los vértices se procesan en el mismo orden en que se descubren.',
        ],
      },
      {
        kind: 'definition',
        title: 'Notación',
        body: [
          t`Sea $G=(V,E)$ un grafo y $s\in V$ el origen. Escribimos $\delta(s,v)$ para la longitud, en aristas, de un camino más corto de $s$ a $v$ (y $\delta(s,v)=\infty$ si $v$ no es alcanzable desde $s$).`,
          t`Un vértice se descubre cuando se marca como visitado y se encola (líneas 3–4 para $s$ y 9–10 para el resto). Si $v\neq s$ se descubre mientras se procesa $u$, decimos que $u$ es el padre de $v$ y que $uv$ es una arista del árbol BFS.`,
          t`Definimos $d(v)$ como la profundidad de $v$ en el árbol BFS: $d(s)=0$ y $d(v)=d(u)+1$ si $u$ es el padre de $v$.`,
        ],
      },
    ],
  },
  {
    id: 'correctitud',
    title: 'Correctitud',
    items: [
      {
        kind: 'theorem',
        title: 'Alcanzabilidad',
        body: [
          'BFS termina y descubre exactamente los vértices alcanzables desde el origen.',
        ],
      },
      {
        kind: 'proof',
        body: [
          'Terminación. Cada vértice se encola como máximo una vez: se marca al encolarlo y solo se encolan vértices no marcados. Cada iteración del while desencola un vértice, así que hay a lo sumo |V| iteraciones.',
          t`Solo alcanzables. Todo vértice descubierto distinto de $s$ se descubre desde un vértice $u$ ya descubierto, a través de una arista $uv$. Por inducción sobre el orden de descubrimiento, existe un camino de $s$ a cada vértice descubierto.`,
          t`Todos los alcanzables. Supongamos que algún vértice alcanzable no se descubre y sea $s=x_0,x_1,\dots,x_k$ un camino hasta él. Sea $x_i$ el primer vértice del camino que no se descubre; $i\ge 1$ porque $s$ sí se descubre. Como $x_{i-1}$ se descubrió, se encoló; como el algoritmo termina solo con la cola vacía, $x_{i-1}$ se desencoló y se recorrió su lista de adyacencia, que contiene a $x_i$. Al examinar esa arista, o bien $x_i$ ya estaba marcado, o bien se descubre en ese momento. En ambos casos $x_i$ se descubre, una contradicción.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'Monotonía de las profundidades',
        body: [
          t`Sean $w_1,w_2,\dots,w_n$ los vértices en el orden en que se encolan ($w_1=s$). Entonces $$d(w_1)\le d(w_2)\le\dots\le d(w_n).$$`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`La cola es FIFO, así que los vértices se desencolan y procesan en el mismo orden $w_1,w_2,\dots$. Para $j\ge 2$ sea $p(j)$ el índice del padre de $w_j$: $w_j$ se descubre mientras se procesa $w_{p(j)}$, se cumple $p(j)<j$ (el padre se encola antes) y $d(w_j)=d(w_{p(j)})+1$.`,
          t`La función $p$ es no decreciente. Si $j<j'$ pero $p(j)>p(j')$, entonces $w_{j'}$ se habría descubierto durante el procesamiento de un vértice anterior al padre de $w_j$, es decir, antes que $w_j$, lo que contradice $j<j'$.`,
          t`Probamos por inducción sobre $j'$ que $d(w_j)\le d(w_{j'})$ para todo $j<j'$. Si $j=1$, $d(w_1)=0\le d(w_{j'})$. Si $j\ge 2$, entonces $p(j)\le p(j')<j'$, y por hipótesis de inducción $d(w_{p(j)})\le d(w_{p(j')})$ (es una igualdad si $p(j)=p(j')$). Por tanto $d(w_j)=d(w_{p(j)})+1\le d(w_{p(j')})+1=d(w_{j'})$.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Distancias mínimas',
        body: [
          t`Para todo vértice $v$ alcanzable desde $s$ se cumple $d(v)=\delta(s,v)$. Es decir, el camino de $s$ a $v$ en el árbol BFS es un camino más corto.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`($\ge$) El camino de $s$ a $v$ en el árbol tiene longitud $d(v)$ y es un camino de $G$, luego $\delta(s,v)\le d(v)$.`,
          t`($\le$) Por contradicción. Sea $v$ un vértice con $\delta(s,v)<d(v)$ y con $\delta(s,v)$ mínimo entre los que cumplen eso. Como $d(s)=0=\delta(s,s)$, es $v\ne s$. Sea $u$ el penúltimo vértice de un camino más corto de $s$ a $v$, de modo que $\delta(s,v)=\delta(s,u)+1$. Como $\delta(s,u)<\delta(s,v)$, $u$ no cumple $\delta(s,u)<d(u)$ y, junto con la desigualdad ($\ge$), resulta $d(u)=\delta(s,u)$. Por tanto $$d(v)>\delta(s,v)=d(u)+1.$$`,
          t`El vértice $u$ es alcanzable, así que BFS lo procesa y examina la arista $uv$. Si $v$ no estaba descubierto, se descubre en ese momento con padre $u$ y $d(v)=d(u)+1$, lo que contradice la desigualdad anterior.`,
          t`Si $v$ ya estaba descubierto, lo fue mientras se procesaba su padre $w$, y ese procesamiento ya había empezado. Como los vértices se procesan en el orden en que se encolan, $w$ es $u$ o aparece antes que $u$ en ese orden, y por el lema de monotonía $d(w)\le d(u)$. Entonces $d(v)=d(w)+1\le d(u)+1$, que de nuevo contradice la desigualdad.`,
        ],
      },
      {
        kind: 'corollary',
        title: 'Recorrido por niveles',
        body: [
          t`BFS procesa todos los vértices a distancia $k$ de $s$ antes que cualquiera a distancia $k+1$. Se deduce directamente del lema de monotonía y del teorema de distancias mínimas.`,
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
          t`Con listas de adyacencia, BFS desde $s$ se ejecuta en tiempo $O(|V|+|E|)$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Cada vértice se encola a lo sumo una vez y, por tanto, se desencola a lo sumo una vez: el while hace como máximo $|V|$ iteraciones, con trabajo $O(1)$ fuera del for.`,
          t`La lista de adyacencia de $u$ solo se recorre cuando $u$ se desencola, es decir, a lo sumo una vez por vértice, y cuesta $O(\deg(u))$. Sumando sobre todos los vértices, el coste de todos los for es $$O\Big(\sum_{u\in V}\deg(u)\Big)=O(|E|),$$ porque la suma de los grados es $2|E|$ en un grafo no dirigido y $|E|$ en uno dirigido.`,
          t`El total es $O(|V|+|E|)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Ajuste de la cota',
        body: [
          t`Sobre la parte alcanzable la cota es ajustada: el algoritmo hace $\Theta(|V_s|+|E_s|)$ operaciones, donde $V_s$ es el conjunto de vértices alcanzables y $E_s$ la suma de sus grados de salida. Con matriz de adyacencia, recorrer una fila cuesta $\Theta(|V|)$ y el tiempo pasa a ser $O(|V|^2)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Memoria',
        body: [
          t`El espacio adicional es $O(|V|)$: el arreglo de visitados y la cola, que contiene como máximo $|V|$ vértices porque cada uno se encola una sola vez.`,
        ],
      },
    ],
  },
];
