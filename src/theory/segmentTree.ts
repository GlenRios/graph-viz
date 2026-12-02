import type { Theory } from './types';

const t = String.raw;

export const segmentTreeTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'El árbol de segmentos parte el arreglo por la mitad, una y otra vez. Cada nodo guarda la suma de un segmento, y los hijos guardan las sumas de sus dos mitades. Una consulta de rango se reconstruye con unos pocos nodos cuyos segmentos son disjuntos y juntos cubren exactamente el rango. Esta página usa la suma; el mínimo o el máximo cambian solo la línea que combina a los hijos.',
        ],
      },
      {
        kind: 'definition',
        title: 'Árbol de segmentos',
        body: [
          t`Sea $a[0..n-1]$ un arreglo. El nodo raíz cubre $[0,n-1]$. Un nodo que cubre $[l,r]$ con $l<r$ tiene como hijos al que cubre $[l,m]$ y al que cubre $[m+1,r]$, con $m=\lfloor (l+r)/2\rfloor$; si $l=r$ es una hoja. El invariante es: $t[v]=\sum_{i=l}^{r}a[i]$ para el segmento $[l,r]$ del nodo $v$.`,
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
        title: 'Construcción y actualización',
        body: [
          t`Tras $\mathrm{build}$ se cumple el invariante en todos los nodos. Si $\mathrm{update}(v,l,r,i,d)$ se llama sobre un nodo cuyo segmento contiene a $i$, tras la llamada el invariante vale en todo el subárbol para el arreglo en el que $a[i]$ aumentó en $d$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Inducción sobre la longitud del segmento. En una hoja, $t[v]=a[l]$ (build) o $t[v]$ aumenta en $d$ (update), y el segmento es $\{l\}$. En un nodo interno, los segmentos de los hijos son una partición del suyo, así que $t[v]=t[2v]+t[2v+1]$ es la suma del segmento. En update, $i$ está en exactamente uno de los dos hijos; ese se actualiza por hipótesis de inducción, el otro no cambia y su suma tampoco, y la línea final recalcula $t[v]$ con las dos sumas correctas.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Consulta',
        body: [
          t`$\mathrm{query}(1,0,n-1,q_l,q_r)$ devuelve $\sum_{i=q_l}^{q_r}a[i]$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Demostramos, por inducción sobre la longitud del segmento $[l,r]$ del nodo, que la llamada devuelve $\sum_{i\in[l,r]\cap[q_l,q_r]}a[i]$. Si el segmento no corta a la consulta, la intersección es vacía y devuelve 0. Si está contenido, la intersección es el segmento y $t[v]$ vale lo pedido por el invariante. En otro caso, hay solapamiento parcial y $l<r$ (una hoja o está dentro o está fuera), así que los hijos particionan $[l,r]$: la suma sobre la intersección es la suma de las sumas de las dos mitades, que son las llamadas recursivas. Con $[l,r]=[0,n-1]$ y $q_l,q_r$ dentro del arreglo, queda la consulta.`,
        ],
      },
    ],
  },
  {
    id: 'complejidad',
    title: 'Complejidad',
    items: [
      {
        kind: 'lemma',
        title: 'Altura y tamaño',
        body: [
          t`Un nodo con segmento de longitud $\ell$ tiene hijos de longitud $\lceil \ell/2\rceil$ y $\lfloor \ell/2\rfloor$. El árbol tiene $2n-1$ nodos y como mucho $\lceil\log_2 n\rceil+1$ niveles; con numeración $2v,2v+1$ basta un arreglo de $4n$ posiciones.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Las longitudes de un nivel a otro pasan de $\ell$ a como mucho $\lceil\ell/2\rceil$, así que a los $k$ niveles son $\le\lceil n/2^k\rceil$, que es 1 cuando $2^k\ge n$. Las hojas son exactamente las $n$ posiciones, y un árbol donde todo nodo interno tiene 2 hijos y hay $n$ hojas tiene $n-1$ internos. La cota $4n$ para los índices sale de que el índice máximo es menor que $2^{\lceil\log_2 n\rceil+1}\le 4n$.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Coste',
        body: [
          t`$\mathrm{build}$ cuesta $\Theta(n)$, $\mathrm{update}$ cuesta $O(\log n)$ y $\mathrm{query}$ cuesta $O(\log n)$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`build visita cada nodo una vez: $2n-1$ nodos con trabajo constante. update baja por un único camino de la raíz a una hoja y vuelve: a lo sumo $2$ por nivel de trabajo constante. Para query, llamamos parcial a un nodo cuyo segmento corta la consulta sin estar contenido. Un nodo parcial contiene a la vez una posición de $[q_l,q_r]$ y una de fuera, así que su segmento contiene un par de posiciones contiguas $(q_l-1,q_l)$ o $(q_r,q_r+1)$. Los segmentos de un mismo nivel son disjuntos, y cada par está en como mucho uno de ellos: hay a lo sumo 2 nodos parciales por nivel. Solo los nodos parciales se expanden, y cada uno llama a 2 hijos, de modo que se visitan como mucho 4 nodos por nivel, es decir, $O(\log n)$ en total.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Otras operaciones',
        body: [
          t`Cambiando la suma por mínimo, máximo o máximo común divisor (cualquier operación asociativa con elemento neutro) el invariante y la prueba son los mismos; el neutro es lo que devuelve la línea que atiende a los segmentos fuera del rango. Las actualizaciones de rango con propagación perezosa no se tratan aquí.`,
        ],
      },
    ],
  },
];
