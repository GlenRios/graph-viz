import type { Theory } from './types';

const t = String.raw;

export const bipartiteCheckTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'Un grafo es bipartito si sus vértices se pueden repartir en dos lados de modo que toda arista una vértices de lados distintos. Es lo mismo que colorear con dos colores sin que ninguna arista tenga sus extremos del mismo color. El algoritmo hace una BFS por cada componente y da a cada vértice el color de la paridad de su profundidad; si encuentra una arista con los dos extremos del mismo color, reconstruye un ciclo de longitud impar, que es un certificado de que el grafo no es bipartito.',
        ],
      },
      {
        kind: 'definition',
        title: 'Grafo bipartito',
        body: [
          t`$G=(V,E)$ es bipartito si existe $c:V\to\{0,1\}$ con $c(u)\ne c(v)$ para toda arista $uv\in E$. Aquí $n=|V|$ y $m=|E|$. En cada componente, $d(x)$ es la profundidad de $x$ en el árbol BFS (su distancia en aristas desde la raíz $s$ de la componente).`,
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
        title: 'Un ciclo impar impide ser bipartito',
        body: [t`Si $G$ contiene un ciclo de longitud impar, $G$ no es bipartito.`],
      },
      {
        kind: 'proof',
        body: [
          t`Si $c$ fuera una coloración válida, a lo largo de un ciclo $x_0x_1\cdots x_{\ell-1}x_0$ el color cambiaría en cada arista: $c(x_i)=c(x_0)\oplus(i\bmod 2)$. Al cerrar el ciclo, $c(x_0)\ne c(x_{\ell-1})$ exige que $\ell-1$ sea impar, es decir, que $\ell$ sea par.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'El color es la paridad de la profundidad',
        body: [t`Al terminar de pintar una componente, $\mathrm{color}[x]=d(x)\bmod 2$. Además, para toda arista $xy$ de esa componente, $|d(x)-d(y)|\le 1$.`],
      },
      {
        kind: 'proof',
        body: [
          t`La raíz recibe 0 y cada vértice que se descubre recibe el color contrario al de su padre (línea 11), con profundidad una unidad mayor; por inducción, $\mathrm{color}[x]=d(x)\bmod 2$. Por la correctitud de BFS, $d(x)$ es la distancia mínima a $s$; como $y$ es vecino de $x$, $d(y)\le d(x)+1$, y simétricamente $d(x)\le d(y)+1$.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Correctitud',
        body: [
          t`Si el algoritmo devuelve true, $G$ es bipartito y color es una coloración válida. Si devuelve false, el ciclo reconstruido es simple y de longitud impar, así que $G$ no es bipartito. Por tanto, $G$ es bipartito si y solo si no tiene ciclos impares.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`true. Toda arista $xy$ se examina cuando se saca de la cola el primero de sus extremos (el otro ya tiene color o lo recibe en ese momento). Si $y$ ya tenía color y era igual al de $x$, se habría devuelto false (línea 14); si lo recibe ahora, es distinto del de $x$ (línea 11). Por tanto, al terminar, ninguna arista une dos vértices del mismo color.`,
          t`false. Sea $uv$ la arista con $\mathrm{color}[u]=\mathrm{color}[v]$. Por el lema, $d(u)\equiv d(v)\pmod 2$, y como $|d(u)-d(v)|\le 1$, resulta $d(u)=d(v)$. Sea $w$ el ancestro común más bajo de $u$ y $v$ en el árbol BFS; $w\ne u$ y $w\ne v$, porque a igual profundidad ninguno es ancestro del otro (y $u\ne v$). Los caminos del árbol de $u$ a $w$ y de $v$ a $w$ solo comparten $w$, por ser $w$ el ancestro común más bajo. Junto con la arista $uv$ (que no es del árbol: sus extremos tienen el mismo color) forman un ciclo simple de longitud $$(d(u)-d(w))+(d(v)-d(w))+1=2\,(d(u)-d(w))+1,$$ que es impar. Por el primer lema, $G$ no es bipartito.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Los lados para los emparejamientos',
        body: [
          t`Cuando devuelve true, los vértices de color 0 forman un lado y los de color 1, el otro: es la partición $L\cup R$ que necesitan Kuhn y Hopcroft–Karp. En un grafo no conexo, cada componente se colorea por separado (el bucle de la línea 3), y la partición no es única: se puede intercambiar el color de cada componente.`,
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
        title: 'Tiempo y espacio',
        body: [t`El algoritmo se ejecuta en tiempo $O(n+m)$ y usa espacio $O(n)$ adicional.`],
      },
      {
        kind: 'proof',
        body: [
          t`Cada vértice entra en la cola a lo sumo una vez (solo se encola al darle color) y se le saca una vez, y al sacarlo se recorre su lista de adyacencia: en total $O(n)+O(\sum\deg)=O(n+m)$. La reconstrucción del ciclo sube por los padres, $O(n)$, y ocurre una sola vez. color y la cola ocupan $O(n)$.`,
        ],
      },
    ],
  },
];
