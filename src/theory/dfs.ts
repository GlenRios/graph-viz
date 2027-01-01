import type { Theory } from './types';

const t = String.raw;

export const dfsTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'DFS avanza lo más profundo posible: desde un vértice salta al primer vecino no visitado y solo retrocede cuando se agotan los vecinos. La recursión (la pila de llamadas) recuerda por dónde volver.',
        ],
      },
      {
        kind: 'definition',
        title: 'Notación',
        body: [
          t`Sea $G=(V,E)$ un grafo y $s\in V$ el origen. Sean $\mathrm{tin}(u)$ y $\mathrm{tout}(u)$ los valores del temporizador al entrar y al salir de la llamada dfs($u$) (líneas 3 y 9). Cada vez se usa un valor nuevo, así que todos los $\mathrm{tin}$ y $\mathrm{tout}$ son distintos entre sí.`,
          t`Si dfs($v$) se llama desde dfs($u$), decimos que $u$ es el padre de $v$ y que $uv$ es una arista del árbol DFS. Un vértice $v$ es descendiente de $u$ si $v=u$ o si $v$ está en el subárbol de $u$.`,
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
        title: 'Alcanzabilidad',
        body: [
          'dfs(s) termina y visita exactamente los vértices alcanzables desde el origen.',
        ],
      },
      {
        kind: 'proof',
        body: [
          'Terminación. Solo se llama a dfs(v) si v no está marcado, y la primera acción de la llamada es marcarlo. Por tanto hay a lo sumo una llamada por vértice, y cada una recorre una lista finita.',
          t`Solo alcanzables. Todo vértice $v\ne s$ se visita mediante una llamada hecha desde un vértice $u$ ya visitado con $uv\in E$. Por inducción sobre el orden de las llamadas, todo vértice visitado es alcanzable.`,
          t`Todos los alcanzables. Supongamos que algún vértice alcanzable no se visita y sea $s=x_0,x_1,\dots,x_k$ un camino hasta él. Sea $x_i$ el primer vértice del camino no visitado; $i\ge 1$. Como $x_{i-1}$ se visitó, se ejecutó dfs($x_{i-1}$), que termina solo tras examinar todos sus vecinos, en particular $x_i$. Si $x_i$ no estaba marcado en ese momento, se habría llamado a dfs($x_i$); si lo estaba, ya estaba visitado. En ambos casos $x_i$ se visita, una contradicción.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Paréntesis',
        body: [
          t`Para dos vértices visitados distintos $u$ y $v$, los intervalos $[\mathrm{tin}(u),\mathrm{tout}(u)]$ y $[\mathrm{tin}(v),\mathrm{tout}(v)]$ son disjuntos o uno contiene al otro.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Supongamos $\mathrm{tin}(u)<\mathrm{tin}(v)$. Las llamadas recursivas están anidadas como una pila: una llamada que comienza mientras dfs($u$) está activa termina antes que dfs($u$).`,
          t`Si $\mathrm{tin}(v)<\mathrm{tout}(u)$, dfs($v$) comenzó mientras dfs($u$) estaba activa, luego $\mathrm{tout}(v)<\mathrm{tout}(u)$ y el intervalo de $v$ está contenido en el de $u$. Si $\mathrm{tin}(v)>\mathrm{tout}(u)$, los intervalos son disjuntos. No hay más casos porque los valores del temporizador son todos distintos.`,
        ],
      },
      {
        kind: 'corollary',
        title: 'Descendientes',
        body: [
          t`$v$ es descendiente de $u$ si y solo si $\mathrm{tin}(u)\le\mathrm{tin}(v)<\mathrm{tout}(v)\le\mathrm{tout}(u)$.`,
          t`Esto se debe a que dfs($v$) comienza mientras dfs($u$) está activa exactamente cuando $u$ está en la pila de llamadas al llamar a dfs($v$), es decir, cuando $u$ es ancestro de $v$ en el árbol.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Camino blanco',
        body: [
          t`Sea $u$ un vértice visitado. $v$ es descendiente de $u$ si y solo si, en el instante $\mathrm{tin}(u)$, existe un camino de $u$ a $v$ cuyos vértices, salvo $u$, aún no están visitados.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`($\Rightarrow$) El camino del árbol de $u$ a $v$ sirve: todos sus vértices, salvo $u$, son descendientes de $u$, así que se visitan después de $\mathrm{tin}(u)$.`,
          t`($\Leftarrow$) Sea $u=x_0,x_1,\dots,x_k=v$ un camino con $x_1,\dots,x_k$ sin visitar en $\mathrm{tin}(u)$. Supongamos que no todos son descendientes de $u$ y sea $x_i$ el primero que no lo es; $i\ge 1$. Entonces $x_{i-1}$ es descendiente de $u$, así que dfs($x_{i-1}$) se ejecuta completa dentro de dfs($u$) y examina $x_i$.`,
          t`Si $x_i$ no estaba marcado en ese momento, dfs($x_i$) se llama desde dfs($x_{i-1}$), y $x_i$ es descendiente de $u$. Si ya estaba marcado, como no lo estaba en $\mathrm{tin}(u)$, se visitó mientras dfs($u$) estaba activa, y por el corolario es descendiente de $u$. En ambos casos hay una contradicción.`,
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
        body: [t`Con listas de adyacencia, dfs($s$) se ejecuta en tiempo $O(|V|+|E|)$.`],
      },
      {
        kind: 'proof',
        body: [
          t`Hay a lo sumo una llamada por vértice. Cada llamada hace $O(1)$ trabajo propio más un recorrido de la lista de adyacencia de $u$, que cuesta $O(\deg(u))$, ya que cada comprobación de visitado es $O(1)$.`,
          t`Sumando sobre los vértices visitados, el tiempo es $$O\Big(|V|+\sum_{u\in V}\deg(u)\Big)=O(|V|+|E|).$$`,
        ],
      },
      {
        kind: 'remark',
        title: 'Memoria y recursión',
        body: [
          t`El espacio adicional es $O(|V|)$ (visitados, $\mathrm{tin}$, $\mathrm{tout}$ y la pila de llamadas). La profundidad de la recursión puede llegar a $|V|$, por ejemplo en un camino, y en la práctica puede desbordar la pila de llamadas del lenguaje; en ese caso se usa una versión iterativa con pila explícita.`,
        ],
      },
    ],
  },
];
