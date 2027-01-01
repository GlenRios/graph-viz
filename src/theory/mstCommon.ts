import type { TheorySection } from './types';

const t = String.raw;

/** Definiciones y propiedad del corte, compartidas por Kruskal y Prim. */
export const mstBasics: TheorySection = {
  id: 'mst',
  title: 'Árbol de expansión mínima y propiedad del corte',
  items: [
    {
      kind: 'definition',
      title: 'Árbol de expansión mínima',
      body: [
        t`Sea $G=(V,E)$ un grafo no dirigido y conexo con pesos $w(e)\in\mathbb{R}$ y $n=|V|$. Un árbol de expansión es un conjunto $T\subseteq E$ tal que $(V,T)$ es conexo y sin ciclos; tiene exactamente $n-1$ aristas, y un grafo conexo con $n$ vértices y $n-1$ aristas es un árbol (hechos conocidos). Su peso es $w(T)=\sum_{e\in T}w(e)$.`,
        t`Un árbol de expansión mínima (MST) es uno de peso mínimo. Existe al menos uno, porque $G$ es conexo (tiene algún árbol de expansión) y hay finitos.`,
        t`Un corte es una partición $(S,V\setminus S)$ con $S\ne\emptyset$ y $S\ne V$. Una arista cruza el corte si tiene un extremo en cada lado. Un conjunto de aristas $A$ respeta el corte si ninguna arista de $A$ lo cruza.`,
      ],
    },
    {
      kind: 'lemma',
      title: 'Propiedad del corte',
      body: [
        t`Sea $A\subseteq E$ contenido en algún MST, sea $(S,V\setminus S)$ un corte que respeta $A$, y sea $e$ una arista de peso mínimo entre las que cruzan el corte. Entonces $A\cup\{e\}$ está contenido en algún MST.`,
      ],
    },
    {
      kind: 'proof',
      body: [
        t`Sea $T$ un MST con $A\subseteq T$. Si $e\in T$, ya está. Si no, sean $x\in S$ e $y\notin S$ los extremos de $e$ y sea $P$ el único camino de $x$ a $y$ en $T$ (existe y es único porque $T$ es un árbol).`,
        t`Como $P$ empieza en $S$ y termina fuera de $S$, contiene alguna arista $f$ que cruza el corte. Además $f\notin A$, porque $A$ respeta el corte. Al quitar $f$ de $T$ quedan dos componentes, y $x$ e $y$ quedan en componentes distintos, ya que el único camino entre ellos en $T$ pasaba por $f$. Por tanto $T'=(T\setminus\{f\})\cup\{e\}$ es conexo y tiene $n-1$ aristas: es un árbol de expansión.`,
        t`Su peso es $w(T')=w(T)-w(f)+w(e)\le w(T)$, porque $f$ cruza el corte y $e$ es de peso mínimo entre las que lo cruzan. Como $T$ es mínimo, $T'$ también lo es. Finalmente $A\subseteq T\setminus\{f\}\subseteq T'$ y $e\in T'$, así que $A\cup\{e\}\subseteq T'$.`,
      ],
    },
    {
      kind: 'remark',
      title: 'Unicidad con pesos distintos',
      body: [
        t`Si todos los pesos son distintos, el MST es único. En efecto, sean $T\ne T'$ dos MST y sea $e$ la arista de menor peso en $T\triangle T'$; supongamos $e\in T\setminus T'$ (si no, se intercambian los papeles). El conjunto $T'\cup\{e\}$ contiene un ciclo que pasa por $e$; como $T$ no tiene ciclos, ese ciclo tiene una arista $f\notin T$, y $f\ne e$, luego $f\in T'\setminus T\subseteq T\triangle T'$. Por la elección de $e$ y por ser los pesos distintos, $w(e)<w(f)$. Pero $(T'\setminus\{f\})\cup\{e\}$ es un árbol de expansión (como en la demostración anterior) con peso menor que $w(T')$, lo que contradice que $T'$ sea mínimo.`,
        t`El grafo de ejemplo tiene pesos distintos, así que Kruskal y Prim obtienen exactamente el mismo árbol, aunque lo construyan en distinto orden. Con pesos repetidos puede haber varios MST, todos del mismo peso.`,
      ],
    },
  ],
};
