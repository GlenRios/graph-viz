import { treeBasics } from './treeBasics';
import type { Theory } from './types';

const t = String.raw;

export const splayTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'Un árbol splay no guarda ninguna información de equilibrio. Cada vez que se accede a un nodo, se le sube hasta la raíz con rotaciones en parejas. Un acceso concreto puede ser caro, pero los caros dejan el árbol más equilibrado, y el coste amortizado de cada operación es logarítmico.',
        ],
      },
      {
        kind: 'definition',
        title: 'Splay y operaciones',
        body: [
          t`$\mathrm{splay}(x)$ repite, mientras $x$ no sea la raíz, con $y$ el padre de $x$ y $z$ el de $y$: si $y$ es la raíz, rota $x$ sobre $y$ (paso zig); si no, y $x$ e $y$ son hijos del mismo lado, rota primero $y$ sobre $z$ y después $x$ sobre $y$ (zig-zig); si son de lados distintos, rota $x$ sobre $y$ y luego $x$ sobre $z$ (zig-zag). Cada rotación sube un nivel a su nodo, así que el número de rotaciones de un splay es la profundidad inicial de $x$.`,
          t`Buscar $k$ baja como en un BST y hace splay del nodo hallado, o del último nodo visitado si no está. Insertar baja igual, cuelga el nodo nuevo como hoja y hace splay de él. Borrar $k$ hace splay de $k$; si queda en la raíz, se separa en los subárboles $L$ y $R$, se hace splay del mayor de $L$ (que queda sin hijo derecho) y se le cuelga $R$.`,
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
        title: 'Las operaciones hacen lo que dicen',
        body: [
          t`Tras cualquiera de las operaciones, el árbol es un BST con las claves esperadas, y tras buscar o insertar $k$, la clave $k$ (o la última visitada, si no estaba) está en la raíz.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`El splay solo hace rotaciones, que conservan el BST y las claves por el lema de rotaciones. Mientras $x$ no es la raíz, cada vuelta sube a $x$ al menos un nivel, así que el bucle termina con $x$ en la raíz. La bajada de buscar y de insertar es la de un BST, que ya se probó, y el nodo hallado (o el último visitado) es el que se lleva a la raíz.`,
          t`En el borrado, tras el splay de $k$ la raíz tiene clave $k$ si y solo si $k$ estaba (si no estaba, se sube su vecino y no se borra nada). Entonces $L$ tiene claves menores que $k$ y $R$ mayores. El máximo $m$ de $L$ se encuentra bajando por la derecha, y su splay lo deja en la raíz de $L$; como era el máximo, no tiene hijo derecho. Colgar $R$ ahí da un BST, pues todas sus claves son mayores que todas las de $L$.`,
        ],
      },
    ],
  },
  {
    id: 'complejidad',
    title: 'Complejidad',
    items: [
      {
        kind: 'definition',
        title: 'Potencial',
        body: [
          t`Sea $s(v)$ el número de nodos del subárbol de $v$ (con $v$), $r(v)=\log_2 s(v)$ su rango y $\Phi=\sum_v r(v)$ el potencial del árbol. El coste real de un splay es el número de rotaciones, y el coste amortizado de un paso es su coste real más el cambio de $\Phi$. Para los rangos usamos $r$ antes del paso y $r'$ después.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'Desigualdad de las medias',
        body: [
          t`Si $a,b>0$ y $a+b\le c$, entonces $\log_2 a+\log_2 b\le 2\log_2 c-2$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por la desigualdad entre la media aritmética y la geométrica, $ab\le\left(\frac{a+b}{2}\right)^2\le\frac{c^2}{4}$. Tomando $\log_2$ se obtiene el resultado.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'Lema del acceso',
        body: [
          t`Sea $t$ la raíz del árbol antes de un splay de $x$. El coste amortizado del splay es como mucho $3\,(r(t)-r(x))+1$, con los rangos medidos antes del splay.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Mostramos que cada paso cuesta amortizado como mucho $3(r'(x)-r(x))$, salvo el zig, que cuesta como mucho $3(r'(x)-r(x))+1$ y solo puede ser el último paso. La suma telescópica de los términos $r'(x)-r(x)$ entre pasos consecutivos da $r(t)-r(x)$, porque tras el último paso $x$ es la raíz y su subárbol es el árbol entero. Solo cambian los rangos de los nodos tocados por el paso.`,
          t`Zig. Coste real 1. Cambian $x$ e $y$, y $s'(x)=s(y)$, de modo que $\Delta\Phi=r'(y)-r(x)\le r'(x)-r(x)$, pues $r'(y)\le r'(x)$. Amortizado: $\le 1+r'(x)-r(x)\le 1+3(r'(x)-r(x))$.`,
          t`Zig-zig. Coste real 2. Cambian $x$, $y$ y $z$, y $s'(x)=s(z)$, de modo que $\Delta\Phi=r'(y)+r'(z)-r(x)-r(y)\le r'(x)+r'(z)-2r(x)$, usando $r'(y)\le r'(x)$ y $r(y)\ge r(x)$. Con $A$ y $B$ los subárboles de $x$, y $C$ y $D$ los otros de $y$ y $z$, el resultado es $x(A,\,y(B,\,z(C,D)))$, de modo que $s(x)+s'(z)=|A|+|B|+|C|+|D|+2\le s'(x)$ y, por el lema de las medias, $r(x)+r'(z)\le 2r'(x)-2$. El coste amortizado es $\le 2+r'(x)+r'(z)-2r(x)$, y la desigualdad que queremos, $\le 3(r'(x)-r(x))$, equivale a $r(x)+r'(z)-2r'(x)\le -2$, que es justo lo que acabamos de probar.`,
          t`Zig-zag. Coste real 2. Con $s'(x)=s(z)$, $\Delta\Phi=r'(y)+r'(z)-r(x)-r(y)\le r'(y)+r'(z)-2r(x)$, usando $r(y)\ge r(x)$. Tras las dos rotaciones, $y$ y $z$ son los dos hijos de $x$, luego sus subárboles son disjuntos y caben en el de $x$: $s'(y)+s'(z)\le s'(x)$, y por el lema de las medias $r'(y)+r'(z)\le 2r'(x)-2$. Amortizado: $\le 2+2r'(x)-2-2r(x)=2(r'(x)-r(x))\le 3(r'(x)-r(x))$.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Coste amortizado de las operaciones',
        body: [
          t`En un árbol splay de $n$ nodos, buscar, insertar y borrar cuestan $O(\log n)$ amortizado. Una secuencia de $m$ operaciones sobre un árbol que empieza vacío cuesta $O(m\log n)$ en total, con $n$ el tamaño máximo.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Buscar: la bajada hasta el nodo $x$ cuesta $\mathrm{prof}(x)+1$ comparaciones y el splay hace $\mathrm{prof}(x)$ rotaciones, luego el coste real es $O(1+\text{rotaciones})$. Por el lema del acceso el splay cuesta amortizado $\le 3\log_2 n+1$.`,
          t`Insertar: tras colgar el nodo nuevo como hoja, los $d$ antepasados $a_1$ (la raíz), $\ldots$, $a_d$ aumentan su tamaño en 1, y $x$ tiene rango 0. Como $s(a_i)+1\le s(a_{i-1})$ (el subárbol de $a_{i-1}$ contiene al de $a_i$ y a $a_{i-1}$), el aumento $\log_2(s(a_i)+1)-\log_2 s(a_i)$ es como mucho $\log_2 s(a_{i-1})-\log_2 s(a_i)$ para $i\ge 2$. La suma telescópica y el término de $a_1$ dan $\Delta\Phi\le 2\log_2 n$. A eso se suma el splay, $\le 3\log_2 n+1$.`,
          t`Borrar: el splay de $k$ cuesta amortizado $\le 3\log_2 n+1$. Quitar la raíz no aumenta $\Phi$ (los rangos de los nodos de $L$ y $R$ no cambian y desaparece un término no negativo). El splay del máximo de $L$ cuesta $\le 3\log_2 n+1$ y, al colgar $R$, solo cambia el rango de la raíz, que aumenta como mucho hasta $\log_2 n$.`,
          t`Para la secuencia completa, el coste real total cumple $\sum\text{real}=\sum\text{amortizado}+\Phi_{0}-\Phi_{m}\le\sum\text{amortizado}$, porque $\Phi_0=0$ y $\Phi_m\ge0$; y cada término amortizado es $O(\log n)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Lo que no promete',
        body: [
          t`La cota es amortizada: una operación aislada puede costar $\Theta(n)$. Por ejemplo, tras insertar $1,2,\dots,n$ en orden, el árbol es un camino y buscar la clave $1$ hace $n-1$ rotaciones. Lo que se garantiza es que esa operación cara se paga con las baratas anteriores. La prueba del zig-zig usa la forma que resulta de rotar primero $y$ sobre $z$; con otro orden las desigualdades de tamaños de arriba no valen.`,
        ],
      },
    ],
  },
];
