import type { Theory } from './types';

const t = String.raw;

export const lcaEulerTourTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'El LCA se puede ver como una consulta de mínimo de rango. Se recorre el árbol en profundidad escribiendo un vértice cada vez que se entra a él y cada vez que se vuelve a él desde un hijo. Entre la primera aparición de u y la de v, el vértice de menor profundidad es exactamente el LCA. Con una tabla dispersa sobre las profundidades del recorrido, la consulta es una lectura de dos celdas.',
        ],
      },
      {
        kind: 'definition',
        title: 'Recorrido de Euler',
        body: [
          t`El recorrido $E$ es la sucesión que escribe el dfs: $v$ al entrar, y de nuevo $v$ al volver de cada hijo. $\mathrm{first}[v]$ es la posición de la primera aparición de $v$. Para un vértice $v$ llamamos bloque de $v$ a $B_v=E[\mathrm{first}[v]..\mathrm{last}[v]]$, que va desde que se entra a $v$ hasta que se sale de él.`,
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
        title: 'Longitud y bloques',
        body: [
          t`$|E|=2n-1$. El bloque $B_v$ contiene exactamente los vértices del subárbol de $v$, y las apariciones de $v$ son las únicas entradas de $B_v$ con profundidad $\mathrm{depth}(v)$; las demás son más profundas.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Un vértice $v$ aparece $1+(\text{número de hijos})$ veces, y la suma de hijos es $n-1$, luego $|E|=n+(n-1)$. Entre que el dfs entra a $v$ y sale de él visita exactamente los vértices de su subárbol, y los de ese subárbol distintos de $v$ tienen profundidad mayor que $\mathrm{depth}(v)$.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'El rango contiene al LCA',
        body: [
          t`Sean $u,v$ con $\mathrm{first}[u]\le\mathrm{first}[v]$ y $w=\mathrm{lca}(u,v)$. Entonces $E[\mathrm{first}[u]..\mathrm{first}[v]]$ contiene una aparición de $w$, está dentro de $B_w$, y por tanto $w$ es el único vértice de profundidad mínima del rango, con profundidad $\mathrm{depth}(w)$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Como $u,v$ están en el subárbol de $w$, sus primeras apariciones están en $B_w$, y el rango entre ellas también (un bloque es contiguo). Si $w=u$, la entrada $E[\mathrm{first}[u]]$ ya es $w$ (y si $w=v$ se tendría $\mathrm{first}[v]\le\mathrm{first}[u]$, con lo que $u=v=w$). En otro caso $u$ y $v$ están en subárboles de dos hijos distintos $c_1,c_2$ de $w$, y como $\mathrm{first}[u]\le\mathrm{first}[v]$ el dfs visita primero $c_1$; al volver de $c_1$ escribe $w$, y esa entrada queda entre las dos posiciones. Todas las entradas del rango pertenecen al subárbol de $w$, así que tienen profundidad $\ge\mathrm{depth}(w)$, y las que la igualan son $w$ por el lema anterior.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Correctitud de la consulta',
        body: [
          t`Con $l=\min(\mathrm{first}[u],\mathrm{first}[v])$, $r=\max(\cdot)$ y $k=\lfloor\log_2(r-l+1)\rfloor$, la consulta devuelve $\mathrm{better}(\mathrm{sp}[k][l],\mathrm{sp}[k][r-2^k+1])=\mathrm{lca}(u,v)$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Cada celda $\mathrm{sp}[j][i]$ guarda un vértice de profundidad mínima en $E[i..i+2^j-1]$ (misma recurrencia que la tabla dispersa, con $\mathrm{better}$ como mínimo por profundidad). Los dos bloques de longitud $2^k$ están dentro de $[l,r]$ y su unión es $[l,r]$ (porque $r-l+1<2^{k+1}$). Al menos uno contiene la entrada de $w$ que da el lema, así que su mínimo tiene profundidad $\mathrm{depth}(w)$ y es $w$; el otro bloque tiene profundidad $\ge\mathrm{depth}(w)$, y si la iguala es también $w$. Luego $\mathrm{better}$ devuelve $w$. Que los bloques se solapen no afecta, porque el mínimo es idempotente.`,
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
          t`El recorrido cuesta $O(n)$, la tabla $\Theta(n\log n)$ en tiempo y en memoria, y cada consulta $O(1)$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`El dfs escribe $2n-1$ entradas con trabajo constante. La tabla tiene $\lfloor\log_2(2n-1)\rfloor+1$ filas de a lo sumo $2n-1$ celdas, cada una con una comparación. La consulta lee $\mathrm{first}$ dos veces, $\mathrm{lg}$ una vez y dos celdas de la tabla.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Equivalencia con RMQ',
        body: [
          t`Esta página reduce LCA a RMQ. Entradas consecutivas del recorrido difieren exactamente en 1 en profundidad (se baja a un hijo o se vuelve a un padre); esa restricción es la que permite mejorar el preprocesamiento a $O(n)$ con consulta $O(1)$, y no se cubre aquí. A cambio de la consulta en $O(1)$, el método necesita el árbol completo de antemano, mientras que binary lifting admite añadir hojas.`,
        ],
      },
    ],
  },
];
