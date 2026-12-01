import { treeBasics } from './treeBasics';
import type { Theory } from './types';

const t = String.raw;

export const treapTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'Un treap es un árbol de búsqueda por clave y a la vez un montículo por prioridad. A cada clave se le asigna una prioridad al azar, y el árbol tiene exactamente la forma que tendría un BST construido insertando las claves por orden decreciente de prioridad. Como la prioridad es aleatoria, el orden es aleatorio y el árbol es equilibrado con alta probabilidad en el sentido que se precisa abajo.',
        ],
      },
      {
        kind: 'definition',
        title: 'Treap',
        body: [
          t`Cada nodo tiene una clave y una prioridad (el número que se dibuja sobre el nodo). Suponemos claves distintas y prioridades distintas. Un treap es un BST por clave que además cumple el orden de montículo máximo: la prioridad de cada nodo es mayor que la de sus dos hijos.`,
          t`Insertar baja como en un BST, cuelga el nodo como hoja y, al volver de la recursión, rota hacia arriba cada hijo cuya prioridad supere a la de su padre. Borrar baja hasta el nodo, lo rota hacia abajo, siempre con el hijo de mayor prioridad, hasta que tenga a lo sumo un hijo, y entonces lo suprime.`,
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
        title: 'Unicidad del treap',
        body: [
          t`Para un conjunto de pares (clave, prioridad) con claves distintas y prioridades distintas existe exactamente un treap. Su raíz es el par de mayor prioridad, su subárbol izquierdo es el treap de los pares con clave menor, y el derecho el de los de clave mayor.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por inducción sobre el número de pares. La raíz de un treap tiene prioridad mayor que todos sus descendientes, es decir, que todos los demás, así que es el de mayor prioridad. Por la propiedad de BST, el subárbol izquierdo contiene exactamente los de clave menor, y el derecho los de clave mayor. Cada uno de ellos es un treap, que por hipótesis de inducción es único. Recíprocamente, el árbol así construido cumple las dos propiedades.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Inserción',
        body: [
          t`Si $T$ es un treap y $(k,p)$ un par nuevo, la inserción devuelve el treap del conjunto con el par añadido.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por inducción sobre la altura de $T$. Sea $n$ el nodo nuevo. Si $T$ es vacío, la hoja $n$ es un treap. Si no, sea $v$ la raíz y supongamos $k<$ clave de $v$ (el otro caso es simétrico). Por hipótesis de inducción, el subárbol izquierdo pasa a ser un treap $S'$ con raíz $c$. La propiedad de BST se cumple en $v$ porque $k<v$. Por el orden de montículo solo puede fallar la arista entre $v$ y $c$.`,
          t`Todos los nodos de $S'$ distintos de $n$ eran descendientes de $v$, así que tienen prioridad menor que la de $v$. Luego la arista falla solo si $c=n$ y $p>\mathrm{pri}(v)$. En ese caso se rota a la derecha en $v$: $n$ pasa a ser la raíz del subárbol, con prioridad mayor que todos los demás, y $v$ pasa a ser su hijo derecho, con hijos $n.\mathrm{der}$ y el antiguo hijo derecho de $v$. Todos los nodos de $n.\mathrm{der}$ eran descendientes de $v$, así que su prioridad es menor que $\mathrm{pri}(v)$. La rotación conserva el BST, y el montículo se cumple en $n$ y en $v$. Si no falla la arista no se rota.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Borrado',
        body: [
          t`Si $T$ es un treap que contiene la clave $k$, el borrado devuelve el treap del conjunto sin ese par.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por inducción sobre el número de nodos descendientes del nodo a suprimir. Sea $v$ la raíz de $T$. Si $k<$ clave de $v$, por hipótesis de inducción el subárbol izquierdo pasa a ser un treap $S'$ sin $k$; su raíz es un nodo que ya era descendiente de $v$, luego tiene prioridad menor que $v$, y el árbol sigue siendo un treap (el caso $k>$ clave de $v$ es simétrico).`,
          t`Si $k$ es la clave de $v$ y $v$ tiene a lo sumo un hijo, se sustituye por él (o por nada), y el resultado es un treap. Si tiene dos hijos $a$ y $b$, supongamos $\mathrm{pri}(a)>\mathrm{pri}(b)$ (el otro caso es simétrico). Sean $A$ y $B$ los subárboles izquierdo y derecho de $a$, y $R$ el subárbol de $b$ (el derecho de $v$). La rotación a la derecha da $a(A,\,v(B,R))$. El subárbol de $v$ es un treap: $\mathrm{pri}(v)$ supera a la de los dos hijos, $\mathrm{pri}(B)$ y $\mathrm{pri}(b)$, ya que estaban por debajo de $v$. Tiene menos nodos descendientes de $v$ que antes, así que por hipótesis de inducción la llamada recursiva devuelve un treap $U$ del conjunto de $B\cup R$. La raíz de $U$ es la raíz de $B$ o la de $R$, con prioridad menor que $\mathrm{pri}(a)$ (la de $B$ porque es hijo de $a$, y la de $R$ porque es menor que $\mathrm{pri}(b)<\mathrm{pri}(a)$). Como además $\mathrm{pri}(a)$ supera a la raíz de $A$, el árbol $a(A,U)$ es un treap.`,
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
        title: 'Modelo probabilístico',
        body: [
          t`Sean $x_1<\dots<x_n$ las claves y supongamos que las prioridades se asignan de forma independiente del orden de las claves, de modo que todos los órdenes relativos de las prioridades son igual de probables. Las cotas siguientes son esperanzas respecto de esa elección aleatoria. En la animación puedes escribir prioridades a mano (también degeneradas): entonces no hay ninguna garantía.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'Antepasados',
        body: [
          t`En el treap, $x_j$ es antepasado de $x_i$ si y solo si $x_j$ tiene la mayor prioridad entre las claves de $x_{\min(i,j)}\dots x_{\max(i,j)}$. Por tanto, para $i\ne j$ ocurre con probabilidad $\frac{1}{|i-j|+1}$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por la unicidad, el treap se construye eligiendo como raíz el de mayor prioridad y recursando. Sea $I$ el intervalo de claves entre $x_i$ y $x_j$, ambas incluidas. Mientras $x_i$ y $x_j$ estén en el mismo subárbol que se está construyendo, ninguna raíz elegida puede separarlas salvo que sea una clave de $I$, porque cualquier clave de fuera de $I$ es menor o mayor que ambas. La primera raíz elegida que cae en $I$ es la de mayor prioridad de $I$. Si es $x_j$, $x_j$ es antepasado de $x_i$; si es $x_i$, lo es $x_i$; y si es otra clave, estrictamente entre las dos, las separa y ninguna es antepasado de la otra. Todas las claves de $I$ tienen la misma probabilidad de ser la de mayor prioridad, y $|I|=|i-j|+1$.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Profundidad esperada',
        body: [
          t`La profundidad esperada de $x_i$ (número de antepasados) es $H_i+H_{n-i+1}-2\le 2\ln n$. Buscar, insertar y borrar cuestan $O(\log n)$ en esperanza.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por linealidad de la esperanza y el lema anterior, es $\sum_{j\ne i}\frac1{|i-j|+1}=(H_i-1)+(H_{n-i+1}-1)$, que es como mucho $2\ln n$ porque $H_m\le 1+\ln m$. La bajada de cualquiera de las operaciones cuesta $O(1+\text{profundidad})$.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Rotaciones esperadas',
        body: [
          t`El número esperado de rotaciones de un borrado es menor que 2, y el de una inserción también.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Sea $x=x_i$ el nodo que se borra, con subárboles $L$ y $R$. Al rotarlo hacia abajo se elige siempre el hijo de mayor prioridad, así que $x$ va intercalando, por prioridad, el borde derecho de $L$ (el camino que baja desde su raíz siempre por la derecha) y el borde izquierdo de $R$. Cada rotación sube uno de esos nodos exactamente una vez, y $x$ llega a hoja cuando se han agotado ambos bordes. Si se rotara hasta que $x$ sea hoja, el número de rotaciones sería $|\text{borde derecho de }L|+|\text{borde izquierdo de }R|$. El código se detiene antes, en cuanto a $x$ le falta un hijo, así que hace como mucho esas rotaciones.`,
          t`Una clave $x_j$ con $j<i$ está en el borde derecho de $L$ si y solo si es descendiente de $x$ y ninguna clave $x_k$ con $j<k<i$ es antepasado suya. Por el lema, lo primero equivale a que $x$ tenga la mayor prioridad entre $x_j\dots x_i$, y que $x_k$ sea antepasado de $x_j$ equivale a que $x_k$ supere a todas las de $x_j\dots x_{k-1}$. Ninguna $x_k$ con $j<k<i$ lo cumple si y solo si $x_j$ tiene mayor prioridad que $x_{j+1},\dots,x_{i-1}$. Es decir, la condición es $\mathrm{pri}(x)>\mathrm{pri}(x_j)>\mathrm{pri}(x_k)$ para $j<k<i$: entre los $d+1$ elementos $x_j\dots x_i$, con $d=i-j$, $x$ es el primero y $x_j$ el segundo, con probabilidad $\frac1{(d+1)d}$.`,
          t`Sumando sobre $j<i$ el número esperado de nodos del borde derecho de $L$ es $\sum_{d=1}^{i-1}\frac1{d(d+1)}=1-\frac1i<1$. Simétricamente, el del borde izquierdo de $R$ es $1-\frac1{n-i+1}<1$. En total, menos de 2.`,
          t`Para la inserción, sea $T'$ el treap tras insertar $n$. Cada rotación de la inserción sube $n$ sobre el nodo $v$ que acaba de bajar, y en cada estado intermedio todos los demás nodos del subárbol de $n$ eran descendientes de $v$, así que el otro hijo de $n$ tiene menos prioridad que $v$. La regla del borrado (rotar con el hijo de mayor prioridad) deshace por tanto la inserción rotación a rotación. Luego la inserción hace tantas rotaciones como las que hace $n$ al bajar hasta ser hoja en $T'$, que es $|\text{borde derecho de }L|+|\text{borde izquierdo de }R|$ calculado en $T'$, con esperanza menor que 2 por el mismo cálculo.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Variante no usada',
        body: [
          t`Esta página implementa inserción y borrado con rotaciones. Existe otra formulación equivalente con las operaciones partir y unir; no se trata aquí.`,
        ],
      },
    ],
  },
];
