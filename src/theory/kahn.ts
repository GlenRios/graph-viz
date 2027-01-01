import { dagBasics } from './dagCommon';
import type { Theory } from './types';

const t = String.raw;

export const kahnTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'El algoritmo de Kahn construye el orden quitando, una y otra vez, un vértice que ya no espera a nadie. Para saberlo mantiene el grado de entrada pendiente de cada vértice; cuando llega a 0, el vértice entra en una cola.',
        ],
      },
      {
        kind: 'definition',
        title: 'Notación',
        body: [
          t`$\mathrm{indeg}[v]$ es el valor del arreglo del mismo nombre. Llamamos $O$ al conjunto de vértices que ya están en order (línea 10) y $\mathrm{out}(u)$ a los vecinos de $u$. Cada vértice entra en la cola a lo sumo una vez.`,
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
        title: 'Invariante',
        body: [
          t`Al comienzo de cada iteración del bucle de la línea 8 (y al evaluar su condición), para todo vértice $v$ se cumple $\mathrm{indeg}[v]=|\{(u,v)\in E : u\notin O\}|$: el número de aristas que llegan a $v$ desde vértices que todavía no están en order. Además, todo vértice con $\mathrm{indeg}=0$ está ya en la cola o en $O$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Tras la línea 4, $O=\emptyset$ e $\mathrm{indeg}[v]$ es el número de aristas que llegan a $v$. Al sacar $u$ y añadirlo a $O$ (líneas 9 y 10), las únicas aristas que dejan de contar son las que salen de $u$, y el bucle de las líneas 11 y 12 resta 1 al grado de su extremo final por cada una de ellas; así se restablece la igualdad.`,
          t`Los vértices con grado 0 al principio entran en la cola en la línea 7. Los demás solo pueden llegar a 0 al restarles en la línea 12, y en ese mismo instante entran en la cola. Como el grado solo disminuye, un vértice llega a 0 una sola vez: entra en la cola una sola vez. Un vértice que ya tiene grado 0 no tiene aristas entrantes desde vértices fuera de $O$ y no vuelve a ser decrementado.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Correctitud de Kahn',
        body: [
          t`(a) En order, todo vértice aparece después de todos sus predecesores que también están en order. (b) El algoritmo devuelve los $n$ vértices si y solo si $G$ es un DAG; en ese caso order es un orden topológico. Si no lo es, los vértices que no se sacan contienen un ciclo.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`(a) Un vértice $v$ solo se saca de la cola si tiene $\mathrm{indeg}[v]=0$ (así entró y ya no cambia). Por el invariante, en ese momento todos los $u$ con $u\to v$ están en $O$, es decir, aparecen antes que $v$ en order.`,
          t`(b) Al terminar, la cola está vacía. Sea $R=V\setminus O$ y supongamos $R\ne\emptyset$. Ningún $v\in R$ tiene $\mathrm{indeg}[v]=0$ (si lo tuviera estaría en la cola o en $O$), así que, por el invariante, tiene una arista entrante desde algún $u\in R$. Retrocediendo por esas aristas dentro de $R$, que es finito, se repite un vértice y se cierra un ciclo. Es decir: si $R\ne\emptyset$, $R$ contiene un ciclo.`,
          t`Si $G$ es un DAG no hay ciclos, luego $R=\emptyset$ y por (a) order es un orden topológico de los $n$ vértices. Si $G$ tiene un ciclo, ninguno de sus vértices puede completarse: el primero de ellos que se sacara tendría a su predecesor del ciclo fuera de $O$, y entonces su grado sería al menos 1. Por tanto order tiene menos de $n$ vértices.`,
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
        body: [t`Con listas de adyacencia, el algoritmo de Kahn se ejecuta en tiempo $O(|V|+|E|)$.`],
      },
      {
        kind: 'proof',
        body: [
          t`Calcular los grados de entrada recorre cada arista una vez: $O(|V|+|E|)$. Cada vértice entra y sale de la cola una sola vez, con coste $O(1)$ por operación. Al sacar $u$ se recorren sus vecinos, así que cada arista se examina exactamente una vez y con coste $O(1)$. En total, $O(|V|+|E|)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Detección de ciclos',
        body: [
          t`Comparar $|\mathrm{order}|$ con $n$ (línea 14) detecta si hay un ciclo sin coste adicional. Con una cola de prioridad en lugar de la cola, el mismo algoritmo devuelve el orden topológico lexicográficamente mínimo, a coste $O((|V|+|E|)\log|V|)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Memoria',
        body: [t`El espacio adicional es $O(|V|)$: indeg, la cola y order.`],
      },
    ],
  },
];
