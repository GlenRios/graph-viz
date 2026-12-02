import type { Theory } from './types';

const t = String.raw;

export const fenwickTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'El árbol de Fenwick (o BIT, de Binary Indexed Tree) guarda en cada posición la suma de un trozo del arreglo cuyo tamaño lo da el último bit encendido del índice. Con ese truco, un prefijo se descompone en trozos disjuntos recorriendo los bits del índice, y una actualización toca los trozos que contienen a la posición. No hay punteros: el árbol es solo aritmética de índices.',
        ],
      },
      {
        kind: 'definition',
        title: 'Árbol de Fenwick',
        body: [
          t`Con índices $1..n$, sea $\mathrm{lowbit}(i)=i\,\&\,(-i)$, la mayor potencia de 2 que divide a $i$ (el bit más bajo encendido). El invariante es $\mathrm{bit}[i]=\sum_{k=i-\mathrm{lowbit}(i)+1}^{i}a[k]$. Escribimos $R(i)=(i-\mathrm{lowbit}(i),\,i]$ para el rango que cubre $i$ (es el número que se muestra sobre cada nodo). El padre de $i$ es $i+\mathrm{lowbit}(i)$.`,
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
        title: 'Prefijos',
        body: [
          t`$\mathrm{prefix}(i)=\sum_{k=1}^{i}a[k]$, y por tanto $\mathrm{query}(l,r)=\mathrm{prefix}(r)-\mathrm{prefix}(l-1)$ es la suma de $a[l..r]$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Sea $i_0=i$ y $i_{j+1}=i_j-\mathrm{lowbit}(i_j)$ hasta llegar a 0. El rango $R(i_j)=(i_{j+1},i_j]$, así que los rangos visitados son intervalos consecutivos, disjuntos, y su unión es $(0,i]$. Luego la suma de los $\mathrm{bit}[i_j]$ es $\sum_{k=1}^{i}a[k]$. El paso $i\mapsto i-\mathrm{lowbit}(i)$ siempre termina porque apaga un bit.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'Quién cubre a una posición',
        body: [
          t`Las posiciones $j$ con $p\in R(j)$ son exactamente $p,\;p+\mathrm{lowbit}(p),\;\dots$ (hasta superar $n$).`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Cada elemento de la sucesión cubre a $p$. En $j_0=p$ es evidente. Si $j$ cubre a $p$, sea $2^t=\mathrm{lowbit}(j)$ y $j=u\cdot2^{t+1}+2^t$. Entonces $j'=j+2^t=(u+1)2^{t+1}$ tiene $\mathrm{lowbit}(j')\ge2^{t+1}$, luego $j'-\mathrm{lowbit}(j')\le u\cdot2^{t+1}=j-\mathrm{lowbit}(j)<p\le j<j'$, y $j'$ cubre a $p$.`,
          t`Recíprocamente, supongamos que $j$ cubre a $p$ y no está en la sucesión. Como $p\le j$ y la sucesión crece sin límite, existen dos elementos consecutivos $c<j<c'=c+\mathrm{lowbit}(c)$. Si $2^t=\mathrm{lowbit}(c)$, $j=c+r$ con $0<r<2^t$, así que $\mathrm{lowbit}(j)=\mathrm{lowbit}(r)\le r$ y $j-\mathrm{lowbit}(j)\ge c\ge p$. Pero $j$ cubre a $p$ exige $j-\mathrm{lowbit}(j)<p$: contradicción.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Actualización y construcción lineal',
        body: [
          t`El bucle de $\mathrm{update}(i,d)$ suma $d$ exactamente a los $\mathrm{bit}[j]$ con $i\in R(j)$, así que mantiene el invariante. La construcción $\mathrm{bit}[j]\mathrel{+}=\mathrm{bit}[i]$ para $j=i+\mathrm{lowbit}(i)$ produce el invariante en $O(n)$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`La primera afirmación es el lema. Para la construcción, con $2^t=\mathrm{lowbit}(i)$ los hijos de $i$ (los $k$ con $k+\mathrm{lowbit}(k)=i$) son $k_m=i-2^m$ con $0\le m<t$, y $R(k_m)=(i-2^{m+1},\,i-2^m]$. Su unión con $\{i\}$ es $(i-2^t,i]=R(i)$. Al procesar $i$ en orden creciente, todos sus hijos ($<i$) ya pasaron su valor a $\mathrm{bit}[i]$, que valía $a[i]$, y por inducción cada $\mathrm{bit}[k_m]$ ya era la suma de su rango cuando se empujó. Luego $\mathrm{bit}[i]$ vale $\sum R(i)$ al llegar su turno.`,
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
          t`$\mathrm{prefix}$, $\mathrm{update}$ y $\mathrm{query}$ hacen como mucho $\lfloor\log_2 n\rfloor+1$ pasos (dos prefijos en $\mathrm{query}$); la construcción cuesta $O(n)$ y el espacio es $n$ números.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`En $\mathrm{prefix}$ cada paso apaga el bit más bajo, y $i\le n$ tiene como mucho $\lfloor\log_2 n\rfloor+1$ bits encendidos. En $\mathrm{update}$ cada paso suma $\mathrm{lowbit}$: la posición del bit más bajo sube estrictamente (como $j'=(u+1)2^{t+1}$), y no puede pasar de $\lfloor\log_2 n\rfloor$ sin superar $n$. La construcción es un bucle de $n$ pasos constantes.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Límites',
        body: [
          t`El BIT necesita que la operación tenga inversa para restar prefijos (suma sí; mínimo no) y se escribe con índices desde 1; en esta página las posiciones se muestran de 1 a $n$. Frente al árbol de segmentos, gana en memoria y en constante, y pierde en generalidad.`,
        ],
      },
    ],
  },
];
