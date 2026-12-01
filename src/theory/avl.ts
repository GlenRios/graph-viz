import { treeBasics } from './treeBasics';
import type { Theory } from './types';

const t = String.raw;

export const avlTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'Un árbol AVL es un BST en el que, en cada nodo, las alturas de los dos subárboles difieren como mucho en 1. Cada nodo guarda su altura. Después de insertar o borrar, al volver de la recursión se recalcula la altura de cada nodo del camino y, si en alguno la diferencia ha llegado a 2, se arregla con una o dos rotaciones.',
        ],
      },
      {
        kind: 'definition',
        title: 'Factor de equilibrio',
        body: [
          t`Para un nodo $v$ con subárboles $L$ y $R$, el factor de equilibrio es $b(v)=h(L)-h(R)$. El árbol es AVL si $b(v)\in\{-1,0,1\}$ en todos los nodos y cada nodo guarda su altura $h(v)=1+\max(h(L),h(R))$ (ese es el número que se dibuja sobre cada nodo).`,
          t`La función de reequilibrio, aplicada a un nodo $v$ con $|b(v)|\le 2$ cuyos subárboles son AVL: si $b(v)=2$ y $b(L)\ge 0$ hace una rotación a la derecha (caso LL); si $b(v)=2$ y $b(L)<0$ rota primero a la izquierda en $L$ y después a la derecha en $v$ (caso LR). Los casos con $b(v)=-2$ son simétricos (RR y RL).`,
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
        kind: 'lemma',
        title: 'El reequilibrio restaura el invariante',
        body: [
          t`Sea $v$ un nodo cuyos subárboles son AVL y con $|b(v)|=2$. Tras el reequilibrio, el subárbol resultante es un AVL con las mismas claves. Su altura es $h(v)-1$ o $h(v)$; es $h(v)$ únicamente en el caso LL con $b(L)=0$, que solo puede darse al borrar.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Las claves y el orden se conservan porque las rotaciones lo hacen. Basta tratar $b(v)=2$ (el otro signo es simétrico). Sea $r=h(R)$, de modo que $h(L)=r+2$. Sean $A$ y $B$ los subárboles izquierdo y derecho de $L$. Como $L$ es AVL y su altura es $r+2$, se tiene $\max(h(A),h(B))=r+1$, y $h(v)=r+3$.`,
          t`Caso $b(L)\ge 0$ (LL): $h(A)=r+1$ y $h(B)\in\{r,r+1\}$. Tras $\mathrm{rotR}(v)$ la raíz es $L$, con hijo izquierdo $A$ y derecho $v'$, que tiene hijos $B$ y $R$. Entonces $h(v')=1+\max(h(B),r)=1+h(B)$, porque $h(B)\ge r$. El factor de $v'$ es $h(B)-r\in\{0,1\}$ y el de $L$ es $(r+1)-(1+h(B))=r-h(B)\in\{0,-1\}$. Ambos están en $\{-1,0,1\}$. La altura final es $2+h(B)$, o sea $r+2=h(v)-1$ si $h(B)=r$, y $r+3=h(v)$ si $h(B)=r+1$; este último caso es el de $b(L)=0$.`,
          t`Caso $b(L)<0$ (LR): $h(A)=r$ y $h(B)=r+1$. Sean $B_1$ y $B_2$ los hijos de $B$, ambos con altura en $\{r-1,r\}$ y de máximo $r$. Tras rotar a la izquierda en $L$ y luego a la derecha en $v$, la raíz es $B$, con hijo izquierdo $L'$ (hijos $A$ y $B_1$) y derecho $v'$ (hijos $B_2$ y $R$). Entonces $h(L')=1+\max(r,h(B_1))=r+1$, con factor $r-h(B_1)\in\{0,1\}$, y $h(v')=1+\max(h(B_2),r)=r+1$, con factor $h(B_2)-r\in\{-1,0\}$. La raíz $B$ tiene factor 0 y altura $r+2=h(v)-1$.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'La hipótesis del lema anterior se cumple',
        body: [
          t`Si $T$ es AVL y se inserta o borra una clave (reequilibrando al volver en cada nodo del camino), el resultado es AVL, y su altura difiere de la de $T$ como mucho en 1.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por inducción sobre la altura de $T$. Sea $v$ la raíz, y supongamos que se opera sobre el subárbol $S$. Por hipótesis de inducción el resultado $S'$ es AVL con $|h(S')-h(S)|\le 1$, y el otro subárbol no cambia. Entonces el nuevo factor de $v$ difiere del anterior (que estaba en $\{-1,0,1\}$) en como mucho 1, así que $|b(v)|\le 2$. Si $|b(v)|\le1$ no se rota, el nodo cumple el invariante y su altura cambia como mucho en 1. Si $|b(v)|=2$ se aplica el lema anterior.`,
          t`Falta acotar la altura final cuando hay rotación. La altura $h_1$ de $v$ justo antes de rotar (con la altura nueva de $S'$) es al menos la altura $h_0$ que tenía en $T$: $|b(v)|=2$ solo ocurre si el hijo más alto ha crecido o el más bajo ha disminuido, y en los dos casos $h_1\ge h_0$ (si el hijo alto no cambia y el bajo disminuye, el alto ya determinaba la altura). Por el lema anterior la altura final es $h_1-1$ o $h_1$, y $h_1\le h_0+1$. Luego queda en $\{h_0-1,h_0,h_0+1\}$.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Inserción: como mucho una rotación (simple o doble)',
        body: [
          t`Al insertar una clave nueva, el reequilibrio solo rota en un nodo del camino como máximo, y ese reequilibrio deja al subárbol con la misma altura que tenía antes de insertar.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Supongamos que en el nodo $v$ hay rotación, con $b(v)=2$ (el otro signo es simétrico): el subárbol izquierdo $L$ ha crecido hasta $r+2$ al insertar, con $h(R)=r$, de modo que antes de insertar $h(L)=r+1$ y $b(v)=1$, es decir, $h_0=r+2$. Sea $X$ el hijo de $L$ en el que se insertó e $Y$ el otro. Como $L$ pasó de $r+1$ a $r+2$, $X$ pasó de altura $r$ a $r+1$, y antes $r+1=1+\max(r,h(Y))$ obliga a $h(Y)\le r$; después, $L$ es AVL con $h(X)=r+1$, luego $h(Y)\ge r$. Así $h(Y)=r$ y $b(L)=\pm1\ne0$: no ocurre el caso $b(L)=0$ del lema. Si $X=A$ es el caso LL, con $h(B)=r$, y la altura final es $2+h(B)=r+2=h_0$; si $X=B$ es el caso LR, y la altura final es $r+2=h_0$. Por tanto los antepasados de $v$ ven un subárbol con la misma altura que antes, sus factores no cambian y no rotan.`,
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
        title: 'Árboles AVL mínimos',
        body: [
          t`Sea $N(h)$ el menor número de nodos de un AVL de altura $h$. Entonces $N(h)=F_{h+2}-1$, donde $F_1=F_2=1$ y $F_{k}=F_{k-1}+F_{k-2}$ son los números de Fibonacci.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`$N(1)=1=F_3-1$ y $N(2)=2=F_4-1$. Un AVL de altura $h\ge3$ tiene un subárbol de altura $h-1$ y el otro de altura al menos $h-2$ (no puede ser menor porque la diferencia es como mucho 1), y ambos son AVL; por tanto $N(h)\ge 1+N(h-1)+N(h-2)$, y la igualdad se alcanza tomando AVL mínimos de esas alturas, que cumplen el invariante. Entonces $N(h)=1+(F_{h+1}-1)+(F_h-1)=F_{h+2}-1$ por inducción.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Altura logarítmica',
        body: [
          t`Un AVL con $n$ nodos tiene altura $h\le\log_\varphi(n+1)\approx 1{,}44\log_2(n+1)$, donde $\varphi=\frac{1+\sqrt5}{2}$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Veamos primero $F_k\ge\varphi^{k-2}$ por inducción: $F_1=1\ge\varphi^{-1}$ y $F_2=1=\varphi^0$; y $F_k=F_{k-1}+F_{k-2}\ge\varphi^{k-3}+\varphi^{k-4}=\varphi^{k-4}(\varphi+1)=\varphi^{k-2}$, pues $\varphi^2=\varphi+1$.`,
          t`Entonces $n\ge N(h)=F_{h+2}-1\ge\varphi^h-1$, de donde $h\le\log_\varphi(n+1)$. Como $\log_2\varphi\approx0{,}694$, esto es $\approx1{,}44\log_2(n+1)$.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Coste de las operaciones',
        body: [
          t`Buscar, insertar y borrar cuestan $O(\log n)$ en el peor caso. Una inserción hace como mucho una rotación (simple o doble) y un borrado hace $O(\log n)$ rotaciones.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Cada operación recorre un camino de longitud como mucho $h=O(\log n)$ y hace $O(1)$ trabajo por nodo (comparar, recalcular la altura, y como mucho una rotación simple o doble). La cota de rotaciones en la inserción es el teorema anterior. En el borrado hay como mucho una rotación simple o doble por nodo del camino, es decir, $O(\log n)$ en total; esta página no afirma que esa cota sea alcanzable.`,
        ],
      },
    ],
  },
];
