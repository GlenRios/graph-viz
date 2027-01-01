import { sccBasics } from './sccCommon';
import type { Theory } from './types';

const t = String.raw;

export const kosarajuTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'Kosaraju hace dos recorridos. El primero, sobre G, ordena los vértices por tiempo de finalización. El segundo, sobre el grafo transpuesto y en orden decreciente de finalización, recorre una componente completa cada vez que se inicia un DFS.',
        ],
      },
      {
        kind: 'definition',
        title: 'Notación',
        body: [
          t`El grafo transpuesto $G^T$ tiene las mismas aristas invertidas: $v\to u$ está en $G^T$ si y solo si $u\to v$ está en $G$. En el código es radj. $G$ y $G^T$ tienen las mismas componentes fuertemente conexas: $x$ alcanza a $y$ en $G$ si y solo si $y$ alcanza a $x$ en $G^T$.`,
          t`order guarda los vértices en el orden en que termina su llamada de dfs1 (línea 5), así que el vértice con mayor $\mathrm{tout}$ queda el último; tras reverse queda el primero. Con $f(C)=\max_{x\in C}\mathrm{tout}(x)$ como en el lema de orden de finalización, el vértice de $C$ que termina último es la raíz $r(C)$ y su posición en order identifica a $C$.`,
        ],
      },
    ],
  },
  sccBasics,
  {
    id: 'correctitud',
    title: 'Correctitud',
    items: [
      {
        kind: 'theorem',
        title: 'Correctitud de Kosaraju',
        body: [
          t`Al terminar, $\mathrm{comp}[x]=\mathrm{comp}[y]$ si y solo si $x$ e $y$ están en la misma componente fuertemente conexa de $G$. Además, si hay una arista de una componente $C$ a otra $C'$, el número de $C$ es menor que el de $C'$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`El primer recorrido visita todos los vértices, de modo que order los contiene todos y el segundo asigna componente a cada uno. Probamos por inducción sobre las llamadas de la línea 20 que cada una visita exactamente una componente completa, y que antes de ella los vértices con $\mathrm{comp}\ne-1$ forman una unión de componentes.`,
          t`Sea $v$ el vértice con el que se llama a dfs2 (el primero de order, en el orden inverso, con $\mathrm{comp}[v]=-1$) y sea $C=C(v)$. Antes de la llamada, los vértices con componente asignada forman una unión de componentes, por hipótesis de inducción; en particular, todos los vértices de $C$ tienen $\mathrm{comp}=-1$. Como $v$ es el primero de order sin asignar y order va de mayor a menor $\mathrm{tout}$, $v$ tiene el mayor $\mathrm{tout}$ entre los vértices sin asignar. Los vértices de $C$ están sin asignar y $v\in C$, luego $\mathrm{tout}(v)=f(C)$.`,
          t`(Contiene a $C$) Desde $v$ se llega en $G^T$ a todos los de $C$, por caminos que quedan dentro de $C$ (las componentes de $G$ y $G^T$ coinciden); esos vértices están sin asignar, así que son un camino blanco de dfs2, y todos se visitan.`,
          t`(No sale de $C$) Supongamos que dfs2 recorre una arista $a\to b$ de $G^T$ con $a\in C$ y $b\in C'\ne C$ sin asignar. Entonces $b\to a$ está en $G$, con $b\in C'$ y $a\in C$, y el lema de orden de finalización da $f(C')>f(C)=\mathrm{tout}(v)$. Entonces algún vértice de $C'$ tiene $\mathrm{tout}>\mathrm{tout}(v)$. Pero $v$ tiene el mayor $\mathrm{tout}$ entre los sin asignar, y el vértice de $C'$ con ese $\mathrm{tout}$ debería estar ya asignado; como lo asignado es una unión de componentes, todo $C'$ está asignado, lo que contradice que $b$ esté sin asignar.`,
          t`Así, cada llamada de la línea 20 asigna exactamente una componente, con un número nuevo ($\mathrm{nComp}$ crece en cada una), y se cumple la primera afirmación.`,
          t`Orden. Sea $C\to C'$ una arista de la condensación de $G$. Por el lema, $f(C)>f(C')$. La componente $C$ se abre cuando su vértice de mayor $\mathrm{tout}$ aparece en order, y eso ocurre antes que para $C'$, porque $f(C)>f(C')$. Por tanto $C$ recibe un número menor que $C'$.`,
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
        body: [t`Con listas de adyacencia, Kosaraju se ejecuta en tiempo $O(|V|+|E|)$.`],
      },
      {
        kind: 'proof',
        body: [
          t`Construir radj recorre todas las aristas una vez: $O(|V|+|E|)$. Cada uno de los dos recorridos es un DFS completo, con coste $O(|V|+|E|)$ como en la página de DFS. Invertir order cuesta $O(|V|)$. En total, $O(|V|+|E|)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Tarjan frente a Kosaraju',
        body: [
          t`Ambos son lineales. Kosaraju necesita recorrer el grafo dos veces y construir el transpuesto, pero su demostración es más corta y no usa low-link. Tarjan hace un solo recorrido y usa una pila. Las componentes salen en orden topológico en Kosaraju y en orden topológico inverso en Tarjan.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Memoria',
        body: [t`El espacio adicional es $O(|V|+|E|)$ por el grafo transpuesto, más $O(|V|)$ para order, vis y comp.`],
      },
    ],
  },
];
