import { flowBasics } from './flowCommon';
import type { Theory } from './types';

const t = String.raw;

export const fordFulkersonTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'Mientras exista un camino de aumento en el grafo residual, se envía por él todo lo que cabe (su cuello de botella). Ford–Fulkerson no dice cómo buscar el camino; aquí se busca con un DFS, que es la variante más corta de programar. Cuando no quedan caminos, el teorema de flujo máximo y corte mínimo garantiza que el flujo es máximo.',
        ],
      },
      {
        kind: 'definition',
        title: 'Notación',
        body: [
          t`$n=|V|$, $m=|E|$ y $f^*$ es el valor del flujo máximo. Suponemos capacidades enteras. El grafo residual tiene a lo sumo $2m$ aristas (cada arista de $E$ aporta la directa y la inversa).`,
        ],
      },
    ],
  },
  flowBasics,
  {
    id: 'correctitud',
    title: 'Correctitud',
    items: [
      {
        kind: 'lemma',
        title: 'La búsqueda encuentra un camino si existe',
        body: [
          t`Con $f$ fijo, la llamada dfs($s,t,\infty$) devuelve un valor $d>0$ si y solo si $t$ es alcanzable desde $s$ en $G_f$. En ese caso $d$ es el menor residual de un camino de aumento y el algoritmo ha aumentado el flujo en $d$ a lo largo de él.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Mientras no se llega a $t$, la ejecución es un DFS ordinario sobre $G_f$ desde $s$ (con todos los vértices sin visitar al empezar). Si $t$ no es alcanzable, nunca se llega a $t$ y el DFS termina devolviendo 0. Si $t$ es alcanzable, por el teorema del camino blanco (página de DFS) $t$ acabaría siendo descendiente de $s$, así que el DFS llega a $t$ en algún momento. Entonces la línea 2 devuelve $f$ y cada llamada anterior de la pila recibe $d>0$ de su hijo y, en la línea 10, devuelve ese mismo $d$.`,
          t`El valor que llega a $t$ es $\min(\infty,\,c_f(e_1),\dots,c_f(e_k))$ sobre las aristas $e_1,\dots,e_k$ de la pila, que es el $\delta$ del lema de aumento; el camino es simple porque un vértice visitado no se vuelve a visitar. Las líneas 8 y 9 aplican exactamente la actualización del lema.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Correctitud de Ford–Fulkerson',
        body: [
          t`Si las capacidades son enteras, el algoritmo termina y devuelve el valor del flujo máximo. Además, el conjunto de vértices visitados por la última búsqueda es el $S$ de un corte mínimo.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Cada iteración aumenta $|f|$ en un entero $d\ge1$ (los residuales son enteros por inducción) y $|f|\le c(\{s\},V\setminus\{s\})$ por el lema del corte, así que hay un número finito de iteraciones. El bucle termina cuando dfs devuelve 0, es decir, por el lema anterior, cuando $G_f$ no tiene camino de $s$ a $t$. Por el teorema de flujo máximo y corte mínimo, $f$ es máximo. En esa última búsqueda no se llegó a $t$, y el DFS visitó exactamente los vértices alcanzables desde $s$: es el $S$ de la demostración de (b)$\Rightarrow$(c).`,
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
        body: [t`Con capacidades enteras, Ford–Fulkerson con DFS se ejecuta en tiempo $O(f^*\cdot m)$.`],
      },
      {
        kind: 'proof',
        body: [
          t`Cada iteración aumenta el flujo en al menos 1, luego hay a lo sumo $f^*$ iteraciones con camino y una más sin él. Cada búsqueda es un DFS que solo visita vértices alcanzables desde $s$; cada uno, salvo $s$, es el extremo de una arista residual, así que visita $O(m)$ vértices y aristas. En total, $O(f^*\cdot m)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Es pseudopolinomial',
        body: [
          t`La cota depende del valor $f^*$, no solo del tamaño del grafo. En una red con aristas $s\to a$, $s\to b$, $a\to t$ y $b\to t$ de capacidad $M$ y una arista $a\to b$ de capacidad 1, si cada búsqueda elige alternadamente $s\to a\to b\to t$ y $s\to b\to a\to t$ (esta última usa la inversa de $a\to b$), cada camino aporta una sola unidad y hacen falta $2M$ aumentos. Con capacidades irracionales el algoritmo puede no terminar. Edmonds–Karp y Dinic eliminan este problema.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Memoria',
        body: [t`El espacio adicional es $O(n+m)$ para el grafo residual, y la recursión llega a profundidad $n$.`],
      },
    ],
  },
];
