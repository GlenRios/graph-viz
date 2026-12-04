import type { Theory } from './types';

const t = String.raw;

export const lcaBinaryLiftingTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'El ancestro común más bajo (LCA) de dos vértices u y v de un árbol enraizado es el vértice más profundo que es antecesor de los dos (un vértice cuenta como antecesor de sí mismo). Subir de uno en uno desde u y v cuesta O(n) por consulta en el peor caso. Binary lifting guarda, para cada vértice, sus antecesores a distancia 1, 2, 4, 8…, y con ellos cualquier subida se hace con O(log n) saltos, uno por bit del número de niveles.',
        ],
      },
      {
        kind: 'definition',
        title: 'Antecesor a j pasos y tabla de saltos',
        body: [
          t`Para un vértice $v$ y $j\ge0$, sea $\mathrm{anc}(v,j)$ el antecesor de $v$ a $j$ pasos hacia la raíz; si $j>\mathrm{depth}(v)$ se define como la raíz (la raíz es su propio padre). Con esa convención, $\mathrm{anc}(\mathrm{anc}(v,a),b)=\mathrm{anc}(v,a+b)$.`,
          t`La tabla es $\mathrm{up}[k][v]=\mathrm{anc}(v,2^k)$ para $0\le k<\mathrm{LOG}$, con $2^{\mathrm{LOG}}>$ la profundidad máxima (basta $\mathrm{LOG}=\lceil\log_2 n\rceil$, con al menos 1). Escribimos $\mathrm{lca}(u,v)$ para el LCA.`,
        ],
      },
    ],
  },
  {
    id: 'correctitud',
    title: 'Correctitud',
    items: [
      {
        kind: 'lemma',
        title: 'La tabla se llena bien',
        body: [
          t`El dfs calcula $\mathrm{up}[0][v]=\mathrm{parent}(v)$ y $\mathrm{up}[k][v]=\mathrm{up}[k-1][\mathrm{up}[k-1][v]]$, y cada celda que lee ya está calculada.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por la definición, $\mathrm{anc}(v,2^k)=\mathrm{anc}(\mathrm{anc}(v,2^{k-1}),2^{k-1})$, que es la recurrencia. Para leer $\mathrm{up}[k-1][x]$ con $x=\mathrm{up}[k-1][v]$ hace falta que la columna $x$ ya esté completa: $x$ es un antecesor de $v$ (o la raíz, si $v$ es la raíz), y el dfs completa un vértice antes de entrar en sus hijos. Si $v$ es la raíz, $x=v$ y la celda $\mathrm{up}[k-1][v]$ se escribió en la iteración anterior del bucle sobre $k$.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'Igualar profundidades',
        body: [
          t`Si $\mathrm{depth}(u)\ge\mathrm{depth}(v)$ y $\Delta=\mathrm{depth}(u)-\mathrm{depth}(v)$, el primer bucle deja $u=\mathrm{anc}(u,\Delta)$, que está a la profundidad de $v$ y es antecesor de $u$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Como $\Delta<2^{\mathrm{LOG}}$, se escribe $\Delta=\sum_{k\in B}2^k$ con $B$ el conjunto de bits encendidos. Cada salto aplica $\mathrm{anc}(\cdot,2^k)$, y por la propiedad de composición la suma de los saltos es $\mathrm{anc}(u,\Delta)$, sin importar el orden. Ese vértice está a profundidad $\mathrm{depth}(u)-\Delta=\mathrm{depth}(v)$.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Correctitud de la consulta',
        body: [
          t`$\mathrm{lca}(u,v)$ devuelve el LCA de $u$ y $v$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Sea $u_0$ el $u$ original, $u'=\mathrm{anc}(u_0,\Delta)$ el $u$ tras igualar profundidades y $w=\mathrm{lca}(u_0,v)$. Como $w$ es antecesor de $u_0$ y $\mathrm{depth}(w)\le\mathrm{depth}(v)=\mathrm{depth}(u')$, también es antecesor de $u'$; y todo antecesor común de $u'$ y $v$ lo es de $u_0$ y $v$, porque $u'$ es antecesor de $u_0$. Luego $\mathrm{lca}(u',v)=w$. Si $u'=v$, el LCA es $u'$ (es decir, $v$ era antecesor de $u_0$). En otro caso $u\ne v$ están a la misma profundidad y llamamos $h=\mathrm{depth}(u)-\mathrm{depth}(w)\ge1$.`,
          t`Para $j\ge0$, $\mathrm{anc}(u,j)=\mathrm{anc}(v,j)$ si y solo si $j\ge h$: si $j\ge h$, ambos son $\mathrm{anc}(w,j-h)$; si $j<h$, ambos están estrictamente por debajo de $w$ y en subárboles distintos de $w$ (si estuvieran en el mismo subárbol hijo, ese hijo sería un antecesor común más profundo que $w$), luego son distintos.`,
          t`Invariante del segundo bucle: antes de la iteración $k$, $u\ne v$, están a la misma profundidad, $w$ es su LCA y $1\le h\le 2^{k+1}$. Al empezar, $k=\mathrm{LOG}-1$ y $h\le\mathrm{depth}(u)<2^{\mathrm{LOG}}$. En la iteración $k$, la condición $\mathrm{up}[k][u]\ne\mathrm{up}[k][v]$ equivale a $2^k<h$. Si se cumple, se salta y el nuevo $h'=h-2^k$ cumple $1\le h'\le 2^{k+1}-2^k=2^k$, y $w$ sigue siendo el LCA. Si no, $h\le 2^k$ y el invariante vale para $k-1$. Al terminar ($k=-1$) queda $1\le h\le 2^0$, es decir $h=1$: $u$ y $v$ son hijos distintos de $w$ y $\mathrm{up}[0][u]=w$.`,
        ],
      },
    ],
  },
  {
    id: 'complejidad',
    title: 'Complejidad',
    items: [
      {
        kind: 'theorem',
        title: 'Coste',
        body: [
          t`El preprocesamiento cuesta $\Theta(n\log n)$ en tiempo y en memoria; cada consulta cuesta $O(\log n)$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`El dfs visita cada vértice una vez y calcula $\mathrm{LOG}$ celdas en $O(1)$ cada una: $O(n\,\mathrm{LOG})=O(n\log n)$, y la tabla tiene $n\cdot\mathrm{LOG}$ celdas. Una consulta hace dos bucles de $\mathrm{LOG}$ iteraciones con trabajo constante.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Lo que ofrece y lo que cuesta',
        body: [
          t`La columna de un vértice solo depende de sus antecesores, así que se puede añadir una hoja nueva calculando su columna en $O(\log n)$ sin tocar el resto, y la misma tabla responde en $O(\log n)$ el antecesor a $j$ pasos de cualquier vértice. A cambio, la consulta es logarítmica y la memoria es $n\log n$; el recorrido de Euler con tabla dispersa de la página siguiente tiene la misma memoria pero responde en $O(1)$, aunque exige conocer el árbol entero de antemano.`,
        ],
      },
    ],
  },
];
