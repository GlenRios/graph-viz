import type { Theory } from './types';

const t = String.raw;

export const twoSatTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'Una cláusula (a ∨ b) dice "si a es falso, b es verdadero" y también "si b es falso, a es verdadero". Dibujando esas implicaciones como aristas, la fórmula se vuelve un grafo dirigido, y su satisfacibilidad se decide con las componentes fuertemente conexas.',
        ],
      },
      {
        kind: 'definition',
        title: 'Fórmula y grafo de implicaciones',
        body: [
          t`Sean $x_1,\dots,x_n$ variables booleanas. Un literal es $x_i$ o $\lnot x_i$, y para un literal $\ell$ escribimos $\lnot\ell$ para su opuesto ($\lnot\lnot x_i=x_i$). Una fórmula 2-CNF es una conjunción de $m$ cláusulas $(a\lor b)$, con $a,b$ literales. Es satisfacible si existe una asignación que hace verdadera cada cláusula.`,
          t`El grafo de implicaciones $G$ tiene un vértice por literal ($2n$ vértices) y, por cada cláusula $(a\lor b)$, las dos aristas $\lnot a\to b$ y $\lnot b\to a$ (en total, a lo sumo $2m$ aristas). En el código, el literal $x_i$ es $2i$ y $\lnot x_i$ es $2i+1$, de modo que $\lnot\ell$ es $\ell\oplus 1$.`,
        ],
      },
    ],
  },
  {
    id: 'correctitud',
    title: 'Correctitud',
    items: [
      {
        kind: 'remark',
        title: 'Simetría del grafo',
        body: [
          t`Hay una arista $\ell\to\ell'$ si y solo si hay una arista $\lnot\ell'\to\lnot\ell$: la primera sale de una cláusula $(\lnot\ell\lor\ell')$, y esa misma cláusula produce la segunda; aplicando lo mismo a la segunda se obtiene la primera. Por eso el grafo es simétrico respecto a negar y invertir las aristas, y las componentes vienen en parejas simétricas, como se ve en la animación. La demostración de abajo no necesita esta propiedad.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'Las implicaciones se respetan',
        body: [
          t`Si una asignación satisface la fórmula y $\ell\to\ell'$ es una arista de $G$, entonces $\ell$ verdadero implica $\ell'$ verdadero. Por tanto, si $\ell$ es verdadero, todo literal alcanzable desde $\ell$ también lo es.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`La arista $\ell\to\ell'$ viene de la cláusula $(\lnot\ell\lor\ell')$. Si $\ell$ es verdadero, $\lnot\ell$ es falso, y para que la cláusula sea verdadera $\ell'$ tiene que serlo. Para caminos, se aplica a cada arista.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Criterio de satisfacibilidad',
        body: [
          t`La fórmula es satisfacible si y solo si, para ninguna variable $x_i$, $x_i$ y $\lnot x_i$ están en la misma componente fuertemente conexa de $G$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`($\Rightarrow$) Sea $\alpha$ una asignación que satisface la fórmula, y supongamos que $x_i$ y $\lnot x_i$ están en la misma componente: hay un camino de $x_i$ a $\lnot x_i$ y otro de $\lnot x_i$ a $x_i$. Si $\alpha(x_i)$ es verdadero, por el lema de las implicaciones $\lnot x_i$ (alcanzable desde $x_i$) es verdadero, absurdo. Si es falso, $\lnot x_i$ es verdadero y por el mismo lema $x_i$ lo es, también absurdo.`,
          t`($\Leftarrow$) Supongamos que ningún $x_i$ comparte componente con $\lnot x_i$. Sea $\mathrm{comp}[\ell]$ el número de componente que da Tarjan. Por la correctitud de Tarjan, si hay una arista $\ell\to\ell'$, entonces $\mathrm{comp}[\ell]\ge\mathrm{comp}[\ell']$ (con igualdad si están en la misma componente). Definimos $\ell$ verdadero si y solo si $\mathrm{comp}[\ell]<\mathrm{comp}[\lnot\ell]$. Es una definición coherente: como $\mathrm{comp}[\ell]\ne\mathrm{comp}[\lnot\ell]$, exactamente uno de $\ell$ y $\lnot\ell$ cumple la desigualdad, de modo que $x_i$ es verdadero si y solo si $\lnot x_i$ es falso (es la asignación del código, línea 40).`,
          t`Veamos que satisface toda cláusula $(a\lor b)$. Supongamos que $a$ y $b$ son falsos: $\mathrm{comp}[a]>\mathrm{comp}[\lnot a]$ y $\mathrm{comp}[b]>\mathrm{comp}[\lnot b]$. La cláusula aporta las aristas $\lnot a\to b$ y $\lnot b\to a$, que dan $\mathrm{comp}[\lnot a]\ge\mathrm{comp}[b]$ y $\mathrm{comp}[\lnot b]\ge\mathrm{comp}[a]$. Juntándolo, $$\mathrm{comp}[\lnot a]\ge\mathrm{comp}[b]>\mathrm{comp}[\lnot b]\ge\mathrm{comp}[a]>\mathrm{comp}[\lnot a],$$ una contradicción. Luego $a$ o $b$ es verdadero.`,
        ],
      },
      {
        kind: 'corollary',
        title: 'Correctitud del algoritmo',
        body: [
          t`twoSat devuelve falso si y solo si la fórmula no es satisfacible, y cuando devuelve verdadero, val es una asignación que la satisface.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`El bucle de las líneas 36 a 38 busca una variable cuyos literales comparten componente; por el criterio, existe tal variable si y solo si la fórmula es insatisfacible. En caso contrario, las líneas 39 y 40 construyen exactamente la asignación de la demostración, que satisface todas las cláusulas.`,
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
        body: [t`Con $n$ variables y $m$ cláusulas, el algoritmo se ejecuta en tiempo $O(n+m)$.`],
      },
      {
        kind: 'proof',
        body: [
          t`Construir el grafo cuesta $O(1)$ por cláusula: $O(m)$ en total, y el grafo tiene $2n$ vértices y a lo sumo $2m$ aristas. Tarjan es lineal en vértices más aristas, $O(n+m)$ (página de Tarjan). Las dos pasadas finales sobre las $n$ variables cuestan $O(n)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Qué lo hace tratable',
        body: [
          t`Con cláusulas de dos literales, cada cláusula equivale a dos implicaciones y todo se reduce a alcanzabilidad en un grafo. Con tres literales por cláusula (3-SAT) no existe una reducción así: el problema es NP-completo.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Memoria',
        body: [t`El espacio adicional es $O(n+m)$: el grafo y los arreglos de Tarjan.`],
      },
    ],
  },
];
