import { flowBasics } from './flowCommon';
import type { Theory } from './types';

const t = String.raw;

export const edmondsKarpTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'Es Ford–Fulkerson con una sola decisión: el camino de aumento se busca con BFS, así que siempre es uno con el menor número de aristas. Esa elección acota el número de aumentos por $|V|\\cdot|E|$, sin importar las capacidades.',
        ],
      },
      {
        kind: 'definition',
        title: 'Notación',
        body: [
          t`$n=|V|$ y $m=|E|$. $\delta_f(s,v)$ es la distancia, en número de aristas, de $s$ a $v$ en $G_f$ ($\infty$ si $v$ no es alcanzable). Una arista $(u,v)$ de un camino de aumento es crítica si $c_f(u,v)$ es el mínimo del camino: tras aumentar, su residual es 0 y desaparece de $G_f$.`,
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
        kind: 'theorem',
        title: 'Correctitud de Edmonds–Karp',
        body: [
          t`Con capacidades enteras o reales, el algoritmo termina y devuelve el valor del flujo máximo. El conjunto de vértices descubiertos por la última BFS es el $S$ de un corte mínimo.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`La BFS descubre todos los vértices alcanzables desde $s$ en $G_f$ a menos que pare antes porque descubrió $t$ (la condición de la línea 7). Por tanto encuentra un camino si y solo si existe, y el camino que se reconstruye con par es simple. Las líneas 18 a 27 aplican el lema de aumento. El algoritmo termina por la cota de complejidad que sigue (que no depende de las capacidades), y lo hace cuando la BFS no descubre $t$, es decir, cuando $G_f$ no tiene camino de $s$ a $t$; entonces $f$ es máximo por el teorema de flujo máximo y corte mínimo. En esa última BFS no se paró antes, así que los vértices descubiertos son exactamente los alcanzables.`,
        ],
      },
    ],
  },
  {
    id: 'complejidad',
    title: 'Cota de complejidad',
    items: [
      {
        kind: 'lemma',
        title: 'Las distancias no disminuyen',
        body: [
          t`Sea $f'$ el flujo que resulta de aumentar $f$ a lo largo de un camino más corto de $s$ a $t$ en $G_f$. Entonces $\delta_{f'}(s,v)\ge\delta_f(s,v)$ para todo $v\in V$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Supongamos que no: sea $v$, entre los vértices con $\delta_{f'}(s,v)<\delta_f(s,v)$, uno con $\delta_{f'}(s,v)$ mínimo. Es $v\ne s$. Sea $u\to v$ la última arista de un camino más corto de $s$ a $v$ en $G_{f'}$; entonces $\delta_{f'}(s,u)=\delta_{f'}(s,v)-1$ y, por la elección de $v$, $\delta_{f'}(s,u)\ge\delta_f(s,u)$.`,
          t`Si $(u,v)$ estuviera en $G_f$, tendríamos $\delta_f(s,v)\le\delta_f(s,u)+1\le\delta_{f'}(s,u)+1=\delta_{f'}(s,v)$, contra la hipótesis. Luego $(u,v)\in G_{f'}\setminus G_f$. Las únicas aristas nuevas al aumentar son las inversas de las del camino, así que $(v,u)$ está en el camino de aumento, que es un camino más corto en $G_f$: $\delta_f(s,u)=\delta_f(s,v)+1$. Entonces $$\delta_f(s,v)=\delta_f(s,u)-1\le\delta_{f'}(s,u)-1=\delta_{f'}(s,v)-2,$$ lo que contradice $\delta_{f'}(s,v)<\delta_f(s,v)$.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'Cada arista es crítica pocas veces',
        body: [t`En toda la ejecución, una arista $(u,v)$ cualquiera del grafo residual (directa o inversa) es crítica a lo sumo $n/2$ veces.`],
      },
      {
        kind: 'proof',
        body: [
          t`Cuando $(u,v)$ es crítica en $G_f$, está en un camino más corto, así que $\delta_f(s,v)=\delta_f(s,u)+1$, y desaparece de $G_{f}$. Para que vuelva a ser residual, en un flujo posterior $f'$ hay que aumentar por $(v,u)$, es decir, $\delta_{f'}(s,u)=\delta_{f'}(s,v)+1$. Por el lema anterior, $\delta_{f'}(s,v)\ge\delta_f(s,v)$, luego $$\delta_{f'}(s,u)=\delta_{f'}(s,v)+1\ge\delta_f(s,v)+1=\delta_f(s,u)+2.$$ Entre dos veces en que la arista es crítica, $\delta(s,u)$ crece al menos en 2, y mientras $u$ está en un camino de aumento es $\delta(s,u)\le n-2$. Como empieza en $\ge0$, hay a lo sumo $n/2$ veces.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Tiempo',
        body: [t`Edmonds–Karp realiza $O(nm)$ aumentos y se ejecuta en tiempo $O(nm^2)$, para cualesquiera capacidades.`],
      },
      {
        kind: 'proof',
        body: [
          t`Cada aumento hace crítica al menos una arista del grafo residual, que tiene a lo sumo $2m$ aristas posibles (las $m$ de $E$ y sus inversas). Cada una es crítica a lo sumo $n/2$ veces, así que hay a lo sumo $2m\cdot n/2=nm$ aumentos. Cada uno cuesta $O(m)$ (una BFS más recorrer el camino), y el total es $O(nm^2)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Comparación',
        body: [
          t`Ford–Fulkerson con DFS depende de $f^*$ y puede ser exponencial en el tamaño de la entrada. Con BFS el tiempo es polinomial. Dinic mejora la cota a $O(n^2m)$ al encontrar muchos caminos de la misma longitud con una sola BFS.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Memoria',
        body: [t`El espacio adicional es $O(n+m)$: el grafo residual, par y la cola.`],
      },
    ],
  },
];
