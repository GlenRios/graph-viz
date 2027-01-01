import type { TheorySection } from './types';

const t = String.raw;

/** Orden topológico y ciclos; compartido por Kahn, DFS topológico y caminos en un DAG. */
export const dagBasics: TheorySection = {
  id: 'dag',
  title: 'Orden topológico y ciclos',
  items: [
    {
      kind: 'definition',
      title: 'Orden topológico',
      body: [
        t`Sea $G=(V,E)$ un grafo dirigido. Un orden topológico es una ordenación $v_1,\dots,v_n$ de todos los vértices tal que, para toda arista $v_i\to v_j$, se cumple $i<j$. Un DAG es un grafo dirigido sin ciclos.`,
      ],
    },
    {
      kind: 'theorem',
      title: 'Existencia',
      body: [t`$G$ tiene un orden topológico si y solo si $G$ es un DAG.`],
    },
    {
      kind: 'proof',
      body: [
        t`($\Rightarrow$) Si hubiera un ciclo $c_1\to c_2\to\dots\to c_k\to c_1$ y un orden topológico, las posiciones cumplirían $\mathrm{pos}(c_1)<\mathrm{pos}(c_2)<\dots<\mathrm{pos}(c_k)<\mathrm{pos}(c_1)$, que es imposible.`,
        t`($\Leftarrow$) Primero, todo DAG no vacío tiene un vértice sin aristas entrantes: si todos tuvieran alguna, partiendo de cualquier vértice y retrocediendo siempre por una arista entrante recorreríamos una sucesión infinita de vértices de un conjunto finito, que repetiría alguno y cerraría un ciclo. Ahora, por inducción sobre $|V|$: se toma un vértice $s$ sin aristas entrantes, se coloca el primero y se ordena topológicamente $G-s$, que sigue siendo un DAG. Las aristas que salen de $s$ van a vértices posteriores, y ninguna arista llega a $s$.`,
      ],
    },
    {
      kind: 'remark',
      title: 'El orden no es único',
      body: [
        t`Un DAG suele tener muchos órdenes topológicos (dos vértices sin camino entre ellos pueden ir en cualquier orden). Solo es único cuando hay un camino que pasa por todos los vértices. Por eso Kahn y el DFS pueden devolver órdenes distintos para el mismo grafo, y ambos son correctos.`,
      ],
    },
  ],
};
