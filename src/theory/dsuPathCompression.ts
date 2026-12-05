import type { Theory } from './types';

const t = String.raw;

export const dsuPathCompressionTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'Dos mejoras combinadas. La unión por rango controla la altura al unir (igual que la unión por tamaño, con un número que acota la altura). La compresión de caminos arregla el árbol al buscar: find, al volver de la recursión, cuelga cada nodo del camino directamente de la raíz. Un camino largo se paga una vez, y las búsquedas siguientes sobre esos nodos cuestan una arista.',
        ],
      },
      {
        kind: 'definition',
        title: 'Rango',
        body: [
          t`Cada elemento tiene un rango $\mathrm{rnk}[v]$, que empieza en 0. Solo cambia en $\mathrm{unite}$: al unir dos raíces del mismo rango, la que queda de padre sube su rango en 1. La compresión de caminos no toca los rangos, así que el rango deja de ser la altura (que puede bajar) y pasa a ser una cota superior de ella. Escribimos $\log^{*}n$ para el número de veces que hay que aplicar $\log_2$ a $n$ para llegar a un valor $\le1$.`,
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
        title: 'La compresión no cambia los conjuntos',
        body: [
          t`$\mathrm{find}(x)$ devuelve la raíz del árbol de $x$, y tras la llamada todos los nodos del camino de $x$ a la raíz cuelgan directamente de ella. El bosque sigue siendo una representación correcta de la partición (invariantes (I1) e (I2) del DSU ingenuo).`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por inducción sobre la altura de $x$. Si $x$ es raíz, devuelve $x$. Si no, $r=\mathrm{find}(\mathrm{parent}[x])$ es, por hipótesis de inducción, la raíz del árbol del padre, que es la de $x$, y la línea $\mathrm{parent}[x]=r$ cuelga $x$ de esa raíz. Cambiar el padre de $x$ por otro antecesor suyo (la raíz) mantiene (I1) (sigue sin haber ciclos) y deja a $x$ y a todos sus descendientes en el mismo árbol, así que (I2) también vale. El resto de la corrección es la del ingenuo.`,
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
        title: 'Propiedades del rango',
        body: [
          t`En todo momento: (a) si $v$ no es raíz, $\mathrm{rnk}[v]<\mathrm{rnk}[\mathrm{parent}[v]]$; (b) el rango de un nodo no baja nunca, y solo sube mientras es raíz; (c) una raíz de rango $k$ tiene al menos $2^k$ nodos en su árbol; (d) a lo sumo $n/2^k$ nodos tienen rango $k$; (e) todo rango es $\le\log_2 n$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`(b) El rango solo cambia en $\mathrm{unite}$, en la raíz que queda de padre.`,
          t`(c) La compresión no saca a nadie de su árbol (solo recoloca nodos dentro de él), así que el tamaño de cada árbol solo cambia por uniones. Inducción sobre las uniones: al unir raíces de rangos $k$ y $k$, el árbol resultante tiene al menos $2^k+2^k=2^{k+1}$ nodos y su raíz pasa a rango $k+1$; en otro caso el rango no cambia y el árbol solo crece.`,
          t`(a) Al unir $b$ bajo $a$ con $\mathrm{rnk}[b]\le\mathrm{rnk}[a]$: si son distintos, $\mathrm{rnk}[b]<\mathrm{rnk}[a]$; si son iguales, $a$ sube su rango y queda mayor. Cuando después sube el rango de una raíz, sus hijos siguen por debajo. En la compresión, $x$ pasa a colgar de la raíz $r$, que es antecesora estricta de su antiguo padre, y por la propia propiedad (a) aplicada a lo largo del camino $\mathrm{rnk}[r]>\mathrm{rnk}[\mathrm{parent}[x]]>\mathrm{rnk}[x]$.`,
          t`(d) Para cada nodo $v$ que alguna vez alcanza el rango $k$, sea $A(v)$ el conjunto de nodos de su árbol en ese instante; por (c), $|A(v)|\ge2^k$. Los $A(v)$ de dos nodos distintos $v,w$ son disjuntos: si hubiera un $x\in A(v)\cap A(w)$ con $v$ alcanzando el rango $k$ antes que $w$, en ese instante la raíz de $x$ es $v$ y, cuando $w$ lo alcanza, la raíz de $x$ es $w\ne v$. Entre medias $v$ dejó de ser raíz al colgarse de otra raíz $a$ con $\mathrm{rnk}[a]\ge\mathrm{rnk}[v]\ge k$; tras la unión el rango de $a$ es al menos $k+1$ (si era mayor que el de $v$, ya lo es; si era igual, sube en 1). El rango de la raíz de $x$ no disminuye con el tiempo (una raíz nunca baja de rango, y cuando se une un árbol bajo otro la nueva raíz tiene rango mayor o igual que la antigua), así que desde entonces es $\ge k+1$ y no puede ser $w$ con rango $k$. Como los $A(v)$ son disjuntos y están dentro de $n$ elementos, hay a lo sumo $n/2^k$ nodos con rango $k$. (e) De (c): $2^k\le n$.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Cota amortizada O(log* n)',
        body: [
          t`Cualquier secuencia de $m$ operaciones $\mathrm{find}$, $\mathrm{unite}$ y $\mathrm{same}$ sobre $n$ elementos cuesta $O((m+n)\log^{*}n)$ en total, es decir, $O(\log^{*}n)$ amortizado por operación cuando $m\ge n$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Cada $\mathrm{unite}$ y cada $\mathrm{same}$ hacen dos $\mathrm{find}$ más trabajo constante, así que basta acotar el coste total de $O(m)$ búsquedas.`,
          t`Torres: $B_0=1$ y $B_{j+1}=2^{B_j}$ (1, 2, 4, 16, 65536, …). Agrupamos los rangos en $G_0=\{0,1\}$ y $G_j=(B_{j-1},B_j]$ para $j\ge1$. Por (e), el rango máximo es $\le\log_2 n$, así que solo se usan $g=O(\log^{*}n)$ grupos. Por (d), el número de nodos con rango en $G_j$ ($j\ge1$) es a lo sumo $\sum_{r>B_{j-1}}n/2^r\le n/2^{B_{j-1}}=n/B_j$, y $G_j$ contiene como mucho $B_j$ rangos. Para $G_0$ hay a lo sumo $n$ nodos y 2 rangos.`,
          t`Sea el camino de una búsqueda $x=x_0,x_1,\dots,x_k$ (con $x_k$ la raíz). Por (a), los rangos crecen estrictamente a lo largo del camino. Cobramos el coste de la arista $(x_i,x_{i+1})$, $i<k$, así:`,
          t`Tipo A: si $x_{i+1}$ es la raíz o si $\mathrm{rnk}[x_i]$ y $\mathrm{rnk}[x_{i+1}]$ están en grupos distintos, se cobra a la búsqueda. Como los rangos crecen, los cambios de grupo son a lo sumo $g-1$, y hay una arista final: a lo sumo $g$ aristas de tipo A por búsqueda.`,
          t`Tipo B: en otro caso, ambos rangos están en el mismo grupo $G_j$ y $x_{i+1}$ no es la raíz. Se cobra a $x_i$. Tras la búsqueda, $x_i$ pasa a colgar de la raíz $r$, y $\mathrm{rnk}[r]>\mathrm{rnk}[x_{i+1}]$ por (a). Así, cada vez que se le cobra a $x_i$, el rango de su padre sube estrictamente. Como el rango del padre nunca baja (b) y $x_i$ no vuelve a tener como padre a un nodo de rango menor, se le puede cobrar como mucho $|G_j|\le B_j$ veces antes de que el rango de su padre salga del grupo $G_j$; a partir de ahí todas sus aristas son de tipo A. Sumando sobre todos los nodos, el tipo B cuesta a lo sumo $\sum_j (n/B_j)\cdot B_j\le n\,g$ (más $2n$ por $G_0$).`,
          t`Total: $O(m\,g+n\,g)=O((m+n)\log^{*}n)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'La cota exacta',
        body: [
          t`La cota $O(\log^{*}n)$ es la de Hopcroft y Ullman (1973). Tarjan demostró en 1975 que con unión por rango y compresión de caminos el coste amortizado por operación es $\Theta(\alpha(n))$, con $\alpha$ la inversa de la función de Ackermann, que crece todavía más despacio; esa demostración es más larga y no se incluye aquí. Fredman y Saks probaron más tarde que no se puede hacer mejor en el modelo de sondeo de celdas.`,
        ],
      },
    ],
  },
];
