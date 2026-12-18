import type { Theory } from './types';

const t = String.raw;

export const nearestMarkedTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          t`Se mantiene un conjunto $M$ de vértices marcados, inicialmente vacío, y se admiten dos operaciones: $\mathrm{mark}(v)$ añade $v$ a $M$, y $\mathrm{query}(v)$ devuelve $\min_{m\in M}d(v,m)$, donde $d$ es la distancia en el árbol (número de aristas). Recorrer el árbol en cada operación cuesta $\Theta(n)$.`,
          t`Con la descomposición por centroides, cada vértice $v$ tiene a lo sumo $\lfloor\log_2 n\rfloor+1$ antecesores $a$ en el árbol de centroides, y para cada uno se guarda $\mathrm{dist}[\mathrm{level}[a]][v]=d(v,a)$. Cada centroide $a$ guarda además $\mathrm{best}[a]$, la distancia desde $a$ al marcado más cercano de su componente. Una consulta combina, para cada antecesor $a$ de $v$, la distancia de $v$ a $a$ con $\mathrm{best}[a]$.`,
        ],
      },
      {
        kind: 'definition',
        title: 'Invariante',
        body: [
          t`Después de cada operación, para todo vértice $a$: $\mathrm{best}[a]=\min\{d(m,a):m\in M\cap\mathrm{comp}(a)\}$, con $\mathrm{best}[a]=\infty$ si el conjunto es vacío. Los antecesores de $v$ en el árbol de centroides (incluido $v$) son exactamente los $a$ con $v\in\mathrm{comp}(a)$.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'Lema del separador',
        body: [
          t`Si $a$ es el antecesor común más bajo de $u$ y $v$ en el árbol de centroides, $a$ está en el camino de $u$ a $v$ y $d(u,v)=d(u,a)+d(a,v)$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Se demuestra en la página de construcción: $u$ y $v$ están en $\mathrm{comp}(a)$, que es conexa, y o uno de los dos es $a$ o están en componentes distintas de $\mathrm{comp}(a)-a$, de modo que el camino entre ellos pasa por $a$.`,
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
        title: 'mark conserva el invariante',
        body: [
          t`Si el invariante se cumple para $M$, tras $\mathrm{mark}(v)$ se cumple para $M\cup\{v\}$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Al añadir $v$ solo cambia el conjunto $M\cap\mathrm{comp}(a)$ de los $a$ con $v\in\mathrm{comp}(a)$, que son los antecesores de $v$ en el árbol de centroides, exactamente los que recorre el bucle de $\mathrm{mark}$. Para cada uno, el nuevo mínimo es $\min(\mathrm{best}[a],d(v,a))$, que es lo que asigna la línea de actualización, con $d(v,a)=\mathrm{dist}[\mathrm{level}[a]][v]$. Los demás $\mathrm{best}$ no cambian.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'query devuelve la distancia al marcado más cercano',
        body: [
          t`Si el invariante se cumple, $\mathrm{query}(v)=\min_{m\in M}d(v,m)$, con resultado $\infty$ (en el código, un valor mayor o igual que $\mathrm{INF}$) si $M$ es vacío.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Sea $R=\min_{a}\bigl(\mathrm{best}[a]+d(v,a)\bigr)$ sobre los antecesores $a$ de $v$.`,
          t`$R\ge\min_m d(v,m)$: cada término finito corresponde a un marcado $m\in\mathrm{comp}(a)$ con $\mathrm{best}[a]=d(m,a)$, y por la desigualdad triangular $d(v,m)\le d(v,a)+d(a,m)$, de modo que el término es al menos $d(v,m)$.`,
          t`$R\le\min_m d(v,m)$: sea $m^*$ el marcado más cercano a $v$ y $a$ el antecesor común más bajo de $v$ y $m^*$. Es un antecesor de $v$, así que su término entra en $R$. Por el lema del separador, $d(v,m^*)=d(v,a)+d(a,m^*)$, y como $m^*\in M\cap\mathrm{comp}(a)$, $\mathrm{best}[a]\le d(a,m^*)$. Por tanto $\mathrm{best}[a]+d(v,a)\le d(v,m^*)$.`,
          t`Si $M$ es vacío, todos los $\mathrm{best}$ valen $\infty$ y ningún término es finito.`,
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
          t`La preparación cuesta $O(n\log n)$ en tiempo y memoria, y cada $\mathrm{mark}$ o $\mathrm{query}$ cuesta $O(\log n)$. Una secuencia de $q$ operaciones cuesta $O((n+q)\log n)$ en total.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`La preparación es la de la descomposición. Cada operación recorre los antecesores de $v$ en el árbol de centroides, a lo sumo $\lfloor\log_2 n\rfloor+1$, y en cada uno hace un acceso a una tabla y una comparación, en $O(1)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Qué hace falta de la operación',
        body: [
          t`El mismo esquema sirve para cualquier consulta en la que se puedan combinar, por un centroide $a$, una contribución que depende solo de $v$ y $a$ con un resumen que se mantiene por componente. Aquí es un mínimo con $\mathrm{best}$, pero también puede ser una cuenta o una suma de distancias. En este código $\mathrm{mark}$ solo añade marcas: desmarcar exigiría guardar en cada centroide una estructura que admita borrar, como un multiconjunto, en lugar del mínimo simple.`,
        ],
      },
    ],
  },
];
