import type { Theory } from './types';

const t = String.raw;

export const sparseTableTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'La tabla dispersa precalcula el mínimo de todos los segmentos cuya longitud es una potencia de 2. Cualquier rango se cubre con dos de esos segmentos que pueden solaparse, y como el mínimo no se altera por contar dos veces un elemento, la consulta se responde en tiempo constante. No es un árbol: cada celda se construye con dos celdas de la fila anterior, y cada celda puede servir a dos de la siguiente, así que forma un grafo acíclico dirigido de intervalos.',
        ],
      },
      {
        kind: 'definition',
        title: 'Tabla dispersa',
        body: [
          t`Para $k\ge0$ y $0\le i\le n-2^k$, sea $\mathrm{sp}[k][i]=\min a[i..i+2^k-1]$. La fila $k$ tiene $n-2^k+1$ celdas, y hay filas hasta $k=\lfloor\log_2 n\rfloor$. Sea $\mathrm{lg}[x]=\lfloor\log_2 x\rfloor$.`,
        ],
      },
    ],
  },
  {
    id: 'correctitud',
    title: 'Correctitud',
    items: [
      {
        kind: 'lemma',
        title: 'Recurrencia',
        body: [
          t`$\mathrm{sp}[0][i]=a[i]$ y, para $k\ge1$, $\mathrm{sp}[k][i]=\min(\mathrm{sp}[k-1][i],\ \mathrm{sp}[k-1][i+2^{k-1}])$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`El segmento $[i,i+2^k-1]$ es la unión de $[i,i+2^{k-1}-1]$ y $[i+2^{k-1},\,i+2^k-1]$, ambos de longitud $2^{k-1}$ y dentro del arreglo. El mínimo de una unión es el mínimo de los mínimos. Las celdas que se leen existen porque $i+2^{k-1}\le n-2^{k-1}$ cuando $i\le n-2^k$.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Consulta en dos bloques',
        body: [
          t`Para $l\le r$ y $k=\lfloor\log_2(r-l+1)\rfloor$, $\min a[l..r]=\min(\mathrm{sp}[k][l],\ \mathrm{sp}[k][r-2^k+1])$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Sea $\ell=r-l+1$, de modo que $2^k\le\ell<2^{k+1}$. Los dos bloques $[l,l+2^k-1]$ y $[r-2^k+1,r]$ están dentro de $[l,r]$ y son celdas válidas ($2^k\le\ell$). Su unión es $[l,r]$: el primero acaba en $l+2^k-1$ y el segundo empieza en $r-2^k+1$, y $r-2^k+1\le l+2^k$ equivale a $\ell\le2^{k+1}$, que se cumple. Un elemento del solapamiento se cuenta dos veces, y $\min(x,x)=x$, así que el mínimo de la unión es el mínimo de los dos mínimos.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Por qué no sirve para la suma',
        body: [
          t`La prueba usa que la operación es idempotente. Con la suma, el solapamiento se contaría dos veces y el resultado sería falso. Valen el mínimo, el máximo, el máximo común divisor, la conjunción y la disyunción; para la suma hay que usar un árbol de segmentos o de Fenwick, o bien descomponer el rango en bloques disjuntos, con coste $O(\log n)$.`,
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
        title: 'Coste',
        body: [
          t`La construcción cuesta $\Theta(n\log n)$ tiempo y espacio; cada consulta cuesta $O(1)$ si se tiene $\mathrm{lg}$ calculada. La tabla $\mathrm{lg}$ se rellena en $O(n)$ con $\mathrm{lg}[1]=0$ y $\mathrm{lg}[x]=\mathrm{lg}[\lfloor x/2\rfloor]+1$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Hay $\lfloor\log_2 n\rfloor+1$ filas y cada una tiene como mucho $n$ celdas, calculadas cada una con una comparación por la recurrencia: $O(n\log n)$. Para $n=2^m$ la fila $k$ tiene $n-2^k+1$ celdas, y la suma sobre $k=0..m$ es $(m+1)(n+1)-(2n-1)=\Theta(n\log n)$. La consulta lee $\mathrm{lg}$ una vez, y dos celdas de la tabla.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Contraste con el árbol de segmentos',
        body: [
          t`El árbol de segmentos tarda $O(\log n)$ por consulta, admite cambios en $O(\log n)$ y vale para cualquier operación asociativa. La tabla dispersa tarda $O(1)$ por consulta, pero es estática (cambiar un valor obliga a recalcular las celdas que lo contienen) y exige una operación idempotente.`,
        ],
      },
    ],
  },
];
