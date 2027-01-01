import { flowBasics } from './flowCommon';
import type { Theory } from './types';

const t = String.raw;

export const dinicTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'Dinic trabaja por fases. En cada fase, una BFS asigna a cada vértice su nivel (distancia desde $s$ en el grafo residual) y un DFS envía flujo solo por aristas que suben exactamente un nivel, hasta que no queda ningún camino de ese tipo (un flujo bloqueante). Después de cada fase la distancia de $s$ a $t$ aumenta, así que hay menos de $n$ fases.',
        ],
      },
      {
        kind: 'definition',
        title: 'Grafo de niveles y flujo bloqueante',
        body: [
          t`Sea $\ell(v)=\delta_f(s,v)$. El grafo de niveles $L_f$ tiene las aristas $(u,v)$ de $G_f$ con $\ell(v)=\ell(u)+1$. Un flujo bloqueante en $L_f$ es un conjunto de aumentos sobre aristas de $L_f$ tal que, al terminar, todo camino de $s$ a $t$ en $L_f$ contiene alguna arista con residual 0. Aquí $n=|V|$ y $m=|E|$.`,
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
        title: 'La fase termina con un flujo bloqueante',
        body: [
          t`Cuando dfs($s,t,\infty$) devuelve 0, no hay camino de $s$ a $t$ en $L_f$ con residual positivo en las aristas. Además, cada llamada que devuelve $d>0$ aumenta el flujo por un camino de aumento válido.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Un camino que devuelve $d>0$ es un camino simple de $s$ a $t$ (los niveles crecen de uno en uno) con residual positivo, y las líneas 23 y 24 aplican el lema de aumento. Durante una fase, el residual de las aristas de $L_f$ solo puede disminuir: las inversas que se crean van de un nivel al anterior y no están en $L_f$. Por eso saltarse una arista no puede perjudicar: una arista se salta (el puntero $it$ avanza) porque su residual es 0, o porque lleva a un vértice desde el que dfs devolvió 0, es decir, desde el que no se llega a $t$; ambas cosas siguen siendo ciertas el resto de la fase.`,
          t`Cuando dfs($s$) devuelve 0, el puntero de $s$ ha recorrido toda su lista y cada arista de $L_f$ que sale de $s$ tiene residual 0 o lleva a un vértice sin salida a $t$. Por tanto no queda camino con residual positivo.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Correctitud de Dinic',
        body: [
          t`El algoritmo termina y devuelve el valor del flujo máximo. El conjunto de vértices con nivel en la última BFS es el $S$ de un corte mínimo.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Termina por la cota de fases que sigue. El bucle principal para cuando la BFS no alcanza $t$, es decir, cuando $G_f$ no tiene camino de $s$ a $t$; por el teorema de flujo máximo y corte mínimo, $f$ es máximo. En esa BFS, los vértices con nivel son exactamente los alcanzables desde $s$, que forman el $S$ del corte.`,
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
        title: 'Tras cada fase, la distancia a t aumenta',
        body: [
          t`Sea $f'$ el flujo al terminar una fase que empezó con $f$. Entonces $\delta_{f'}(s,t)>\delta_f(s,t)$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Sea $\ell(v)=\delta_f(s,v)$. Toda arista $(a,b)$ de $G_{f'}$ cumple $\ell(b)\le\ell(a)+1$: o ya estaba en $G_f$ (y entonces vale por ser $\ell$ una distancia), o es la inversa $(a,b)$ de una arista $(b,a)$ de $L_f$, con $\ell(a)=\ell(b)+1$, y entonces $\ell(b)=\ell(a)-1$. Por tanto todo camino de $s$ a $t$ en $G_{f'}$ tiene al menos $\ell(t)$ aristas.`,
          t`Si tuviera exactamente $\ell(t)$, todas sus aristas satisfarían $\ell(b)=\ell(a)+1$; las inversas nuevas no (tienen $\ell(b)=\ell(a)-1$), así que todas serían aristas de $L_f$ con residual positivo tras la fase. Eso es un camino de $s$ a $t$ en $L_f$ sin aristas saturadas, y contradice el lema del flujo bloqueante. Luego el camino más corto tiene más de $\ell(t)$ aristas.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Tiempo',
        body: [t`Dinic ejecuta a lo sumo $n-1$ fases con camino, cada una en tiempo $O(nm)$, y se ejecuta en tiempo $O(n^2m)$.`],
      },
      {
        kind: 'proof',
        body: [
          t`Por el lema, la distancia de $s$ a $t$ es un entero de $1$ a $n-1$ que crece estrictamente en cada fase, así que hay a lo sumo $n-1$ fases con camino (más la BFS final, que no alcanza $t$). Cada BFS cuesta $O(m)$.`,
          t`Dentro de una fase, el trabajo de dfs se reparte así. (i) Los punteros solo avanzan y entre todos recorren $O(m)$ posiciones; cada avance cuesta $O(1)$, y una bajada a un hijo que devuelve 0 va seguida de un avance, así que también se paga con ellos. (ii) Las bajadas que no terminan en avance pertenecen a un camino que llega a $t$: cada camino encontrado tiene a lo sumo $n-1$ aristas. (iii) Cada camino encontrado satura al menos una arista de $L_f$ (la del cuello de botella), y una arista saturada no vuelve a ser utilizable en la fase, así que hay a lo sumo $2m$ caminos. Total por fase: $O(m)+O(n\cdot m)=O(nm)$, y en total $O(n\cdot nm)=O(n^2m)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Redes unitarias y emparejamientos',
        body: [
          t`Si todas las capacidades valen 1, Dinic es mucho más rápido: el número de fases es $O(\sqrt{m})$. El algoritmo de Hopcroft–Karp para emparejamientos en grafos bipartitos es Dinic sobre la red bipartita con capacidades 1.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Memoria',
        body: [t`El espacio adicional es $O(n+m)$: el grafo residual, level, it y la cola.`],
      },
    ],
  },
];
