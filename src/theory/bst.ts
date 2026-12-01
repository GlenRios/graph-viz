import { treeBasics } from './treeBasics';
import type { Theory } from './types';

const t = String.raw;

export const bstTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'Un árbol binario de búsqueda guarda las claves de forma que, comparando con la clave de un nodo, se sabe en qué lado está el resto: las menores a la izquierda y las mayores a la derecha. Buscar, insertar y borrar siguen un único camino desde la raíz, y su coste es la longitud de ese camino.',
        ],
      },
      {
        kind: 'definition',
        title: 'Las tres operaciones',
        body: [
          t`Buscar $k$ compara con la clave de la raíz y baja por el lado que corresponde hasta encontrarla o llegar a un puntero nulo. Insertar $k$ hace la misma bajada y, en el puntero nulo donde acaba, cuelga un nodo nuevo; si $k$ ya estaba, no hace nada.`,
          t`Borrar $k$ baja hasta el nodo $v$ con esa clave. Si $v$ tiene a lo sumo un hijo, el padre de $v$ pasa a apuntar a ese hijo (o a nada). Si tiene dos, se copia en $v$ la clave $s$ del sucesor (el menor del subárbol derecho, que se halla bajando siempre por la izquierda) y se borra $s$ del subárbol derecho; como $s$ no tiene hijo izquierdo, ese segundo borrado es el caso fácil.`,
        ],
      },
    ],
  },
  treeBasics,
  {
    id: 'correctitud',
    title: 'Correctitud',
    items: [
      {
        kind: 'theorem',
        title: 'Búsqueda e inserción',
        body: [
          t`Si $T$ es un BST, la búsqueda de $k$ devuelve el nodo con clave $k$ si existe y nulo en otro caso. La inserción devuelve un BST con las claves de $T$ más $k$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Invariante de la búsqueda: si $k$ está en $T$, está en el subárbol del nodo actual $t$. Es cierto al empezar, con $t$ la raíz. Si $k<$ clave de $t$, por la definición de BST $k$ no puede estar en el subárbol derecho ni en $t$, así que, si está, está en el izquierdo; el caso $k>$ clave de $t$ es simétrico. Cada paso desciende un nivel, así que el bucle termina. Sale con $t$ nulo, y entonces el invariante da que $k$ no está, o con la clave encontrada.`,
          t`Para la inserción, por inducción sobre la altura de $T$. Si $T$ es vacío se devuelve un único nodo con clave $k$, que es un BST. Si no, y $k<$ clave de la raíz $v$, por hipótesis de inducción el subárbol izquierdo pasa a ser un BST con sus claves más $k$; como $k<v$, todas sus claves siguen siendo menores que $v$, y el derecho no cambia. El caso $k>v$ es simétrico, y si $k=v$ no se cambia nada.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Borrado',
        body: [t`Si $T$ es un BST y $k$ es una clave de $T$, el borrado devuelve un BST con las claves de $T$ menos $k$.`],
      },
      {
        kind: 'proof',
        body: [
          t`Por inducción sobre la altura. Si $k$ no está en la raíz $v$, se aplica la hipótesis de inducción en el subárbol correspondiente, exactamente como en la inserción.`,
          t`Si $k=v$ y $v$ tiene a lo sumo un hijo $c$, el árbol resultante tiene como raíz a $c$ (o es vacío). Sus claves son las de $T$ sin $k$ y $c$ ya es un BST.`,
          t`Si $v$ tiene dos hijos, sea $s$ el menor del subárbol derecho $R$. Todas las claves de $R$ son al menos $s$, y todas las del izquierdo $L$ son menores que $v<s$. Al poner $s$ en la raíz, todas las de $L$ son menores que $s$. En $R$ quitamos $s$ por hipótesis de inducción (el subárbol derecho de $v$ tiene menor altura), y lo que queda son claves de $R$ distintas de $s$, es decir, mayores que $s$. Luego el resultado es un BST con las claves de $T$ sin $k$ (el nodo que contenía $k$ ahora contiene $s$, y $s$ ya no aparece abajo).`,
        ],
      },
    ],
  },
  {
    id: 'complejidad',
    title: 'Complejidad',
    items: [
      {
        kind: 'theorem',
        title: 'Coste en función de la altura',
        body: [
          t`Cada operación recorre un camino descendente y hace $O(1)$ trabajo por nodo, por lo que cuesta $O(h)$, con $h$ la altura del árbol. Con $n$ claves, $h\ge\lceil\log_2(n+1)\rceil$ y, en el peor caso, $h=n$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`En el nivel $i$ (contando la raíz como nivel 1) hay como mucho $2^{i-1}$ nodos, así que un árbol de altura $h$ tiene como mucho $2^h-1$ nodos. Entonces $n\le 2^h-1$, es decir, $h\ge\log_2(n+1)$.`,
          t`El peor caso se alcanza insertando las claves ya ordenadas: cada nueva clave es mayor que todas, baja siempre por la derecha y se cuelga como hijo derecho del último nodo. El árbol es un camino de $n$ nodos y la última inserción cuesta $\Theta(n)$.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'Antepasados en un orden aleatorio',
        body: [
          t`Sean $x_1<\dots<x_n$ las claves, insertadas en un orden elegido uniformemente al azar entre las $n!$ posibles (solo inserciones). Para $i\ne j$, $x_j$ es antepasado de $x_i$ con probabilidad exactamente $\dfrac{1}{|i-j|+1}$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Los nodos nunca se mueven una vez insertados y cada uno se cuelga como hoja, así que un antepasado se insertó antes que sus descendientes. Sea $I$ el conjunto de claves entre $x_i$ y $x_j$, ambas incluidas, y sea $m$ la primera de $I$ en insertarse.`,
          t`Afirmamos que $m$ es antepasado de todas las demás claves de $I$. Sea $y\in I$ insertada después. Cualquier clave $u$ fuera de $I$ es menor que todas las de $I$ o mayor que todas, porque $I$ es un intervalo de claves consecutivas; por tanto $y$ y $m$ comparan igual con $u$. Cuando se insertó $m$ no había ninguna clave de $I$ en el árbol, así que su camino pasó solo por claves de fuera de $I$ y acabó en un puntero nulo. Cuando se inserta $y$, esas mismas claves siguen en su sitio y $y$ las recorre igual, llegando a $m$ antes de salir de ese camino: $m$ está en el camino de $y$.`,
          t`Si $m\notin\{x_i,x_j\}$, entonces $m$ está estrictamente entre ellas y $x_i$, $x_j$ se van a lados distintos de $m$, por lo que ninguna es antepasado de la otra. Si $m=x_i$, entonces $x_i$ es antepasado de $x_j$, no al revés. Por tanto $x_j$ es antepasado de $x_i$ si y solo si $m=x_j$. Todos los elementos de $I$ tienen la misma probabilidad de ser los primeros del orden aleatorio, y $|I|=|i-j|+1$.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Profundidad esperada',
        body: [
          t`En ese modelo, la profundidad esperada de $x_i$ (número de antepasados) es $H_i+H_{n-i+1}-2\le 2\ln n$, siendo $H_m=\sum_{k=1}^m 1/k$ el número armónico. Por tanto buscar y insertar cuestan $O(\log n)$ en promedio.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por linealidad de la esperanza, la profundidad esperada es $\sum_{j\ne i}\frac{1}{|i-j|+1}=\sum_{d=1}^{i-1}\frac1{d+1}+\sum_{d=1}^{n-i}\frac1{d+1}=(H_i-1)+(H_{n-i+1}-1)$. Como $H_m\le 1+\ln m$, esto es como mucho $2\ln n$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Qué no se afirma',
        body: [
          t`El resultado vale para árboles construidos solo con inserciones en orden aleatorio. Con borrados mezclados esta página no demuestra ninguna cota: no hay ninguna garantía en el peor caso, y de ahí que existan los árboles equilibrados de las páginas siguientes.`,
        ],
      },
    ],
  },
];
