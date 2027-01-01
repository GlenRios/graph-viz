import { dagBasics } from './dagCommon';
import type { Theory } from './types';

const t = String.raw;

export const dagPathsTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'En un DAG basta una pasada: si se procesan los vértices en orden topológico, cuando le toca a un vértice ya se han relajado todas las aristas que llegan a él, así que su distancia es definitiva. No hace falta una cola de prioridad (Dijkstra) ni repetir pasadas (Bellman–Ford), y los pesos pueden ser negativos.',
        ],
      },
      {
        kind: 'definition',
        title: 'Notación',
        body: [
          t`Sea $G=(V,E)$ un DAG con pesos $w:E\to\mathbb{R}$ (de cualquier signo) y $s\in V$. El peso de un camino es la suma de los pesos de sus aristas, y $\delta(v)$ es el peso mínimo de un camino de $s$ a $v$ ($\delta(v)=\infty$ si $v$ no es alcanzable). Como $G$ no tiene ciclos, $\delta(v)$ está bien definido: no hay ciclos de peso negativo y los caminos tienen a lo sumo $|V|-1$ aristas.`,
        ],
      },
    ],
  },
  dagBasics,
  {
    id: 'correctitud',
    title: 'Correctitud',
    items: [
      {
        kind: 'lemma',
        title: 'Cota superior',
        body: [
          t`En todo momento, si $\mathrm{dist}[v]<\infty$ entonces $\mathrm{dist}[v]$ es el peso de algún camino de $s$ a $v$; por tanto $\mathrm{dist}[v]\ge\delta(v)$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Inicialmente solo $\mathrm{dist}[s]=0$ es finito, el peso del camino sin aristas. Cada actualización (línea 9) fija $\mathrm{dist}[v]=\mathrm{dist}[u]+w(u,v)$ con $\mathrm{dist}[u]$ finito, que por inducción es el peso de un camino de $s$ a $u$; añadiéndole la arista $u\to v$ se obtiene un camino de $s$ a $v$ con ese peso.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Correctitud',
        body: [
          t`Al terminar, $\mathrm{dist}[v]=\delta(v)$ para todo $v\in V$, y para $v\ne s$ alcanzable, el camino que sale de seguir par hacia atrás es un camino mínimo.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Si $v$ no es alcanzable, ninguna actualización lo alcanza (todas parten de un vértice con $\mathrm{dist}$ finito, que por el lema es alcanzable) y $\mathrm{dist}[v]=\infty=\delta(v)$.`,
          t`Sea $v$ alcanzable y sea $P=(s=p_0\to p_1\to\dots\to p_k=v)$ un camino mínimo. Probamos por inducción sobre $i$ que $\mathrm{dist}[p_i]=\delta(p_i)$ en el instante en que empieza el procesamiento de $p_i$ (línea 5). Para $i=0$: $\mathrm{dist}[s]=0=\delta(s)$ tras la línea 4 (en un DAG no hay ciclos negativos, así que $\delta(s)=0$), y por el lema no puede bajar de ese valor.`,
          t`Para $i>0$: como $P$ es un camino, $p_{i-1}$ aparece antes que $p_i$ en el orden topológico. Al empezar a procesar $p_{i-1}$ vale $\mathrm{dist}[p_{i-1}]=\delta(p_{i-1})<\infty$ (hipótesis), así que no se salta, y se examina la arista $p_{i-1}\to p_i$ (línea 7). Después de examinarla, $$\mathrm{dist}[p_i]\le\mathrm{dist}[p_{i-1}]+w(p_{i-1},p_i)=\delta(p_{i-1})+w(p_{i-1},p_i)=\delta(p_i),$$ donde la última igualdad es la subestructura óptima: los prefijos de un camino mínimo son caminos mínimos. Como $\mathrm{dist}$ solo disminuye y, por el lema, nunca baja de $\delta(p_i)$, al empezar a procesar $p_i$ vale exactamente $\delta(p_i)$. Procesar un vértice no modifica su propia distancia (no hay lazos), así que $\mathrm{dist}[p_i]$ ya no cambia, y al terminar $\mathrm{dist}[v]=\delta(v)$.`,
          t`Camino. Sea $u=\mathrm{par}[v]$, el vértice que hizo la última actualización de $v$. Esa actualización fijó $\mathrm{dist}[v]=\mathrm{dist}[u]+w(u,v)$, y como lo anterior vale para todo vértice alcanzable, en ese momento $\mathrm{dist}[u]=\delta(u)$. Como $\mathrm{dist}[v]$ no vuelve a cambiar y vale $\delta(v)$, resulta $\delta(v)=\delta(u)+w(u,v)$: añadir la arista $u\to v$ a un camino mínimo hasta $u$ da un camino mínimo hasta $v$. Repitiendo con $u$ se llega a $s$, porque $u$ está antes que $v$ en el orden topológico.`,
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
        body: [t`Con listas de adyacencia, y dado el orden topológico, el algoritmo se ejecuta en tiempo $O(|V|+|E|)$; contando el cálculo del orden con Kahn o DFS, el total sigue siendo $O(|V|+|E|)$.`],
      },
      {
        kind: 'proof',
        body: [
          t`Inicializar los arreglos cuesta $O(|V|)$. Cada vértice se procesa una vez y, al procesarlo, cada arista que sale de él se examina una vez con coste $O(1)$: $O(|V|+|E|)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Comparación con Dijkstra y Bellman–Ford',
        body: [
          t`En un DAG esta pasada es más rápida que Dijkstra ($O((|V|+|E|)\log|V|)$) y que Bellman–Ford ($O(|V|\cdot|E|)$), y admite pesos negativos, que Dijkstra no admite. Es el caso más sencillo de programación dinámica sobre un DAG.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Camino más largo',
        body: [
          t`El mismo algoritmo con $>$ en lugar de $<$ (y $-\infty$ como valor inicial) halla el camino de peso máximo, porque la demostración solo usa que los prefijos de un camino óptimo son óptimos. En grafos con ciclos, buscar el camino simple más largo es NP-difícil; el DAG es lo que lo hace fácil.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Memoria',
        body: [t`El espacio adicional es $O(|V|)$: dist, par y el orden.`],
      },
    ],
  },
];
