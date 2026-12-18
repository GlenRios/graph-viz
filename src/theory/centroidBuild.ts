import type { Theory } from './types';

const t = String.raw;

export const centroidBuildTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          t`Un árbol puede tener altura $n-1$, y entonces recorrerlo para cada consulta cuesta $\Theta(n)$. La descomposición por centroides construye otro árbol sobre los mismos vértices, el árbol de centroides, cuya altura es $O(\log n)$ y que conserva una propiedad que basta para responder consultas de distancia: dos vértices cualesquiera están separados por un antecesor común de ambos en él.`,
          t`La construcción es recursiva: se elige un vértice que parte el árbol en trozos de a lo sumo la mitad del tamaño, ese vértice será la raíz, se retira, y se repite en cada trozo que queda; el centroide de cada trozo cuelga del centroide que lo creó.`,
        ],
      },
      {
        kind: 'definition',
        title: 'Centroide, componente y árbol de centroides',
        body: [
          t`Sea $T$ un árbol con $m$ vértices. Un vértice $c$ es un centroide de $T$ si cada componente conexa de $T-c$ tiene a lo sumo $\lfloor m/2\rfloor$ vértices.`,
          t`La descomposición asigna a cada vértice $c$ una componente $\mathrm{comp}(c)$ (el trozo en el que se eligió como centroide), un nivel $\mathrm{level}[c]$ (la profundidad de la recursión) y un padre $\mathrm{cpar}[c]$ (el centroide de la componente de la que $\mathrm{comp}(c)$ es un trozo; la raíz tiene $-1$). El árbol de centroides es el que forman esos padres.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'Todo árbol tiene un centroide (Jordan, 1869)',
        body: [t`Todo árbol con al menos un vértice tiene un centroide.`],
      },
      {
        kind: 'proof',
        body: [
          t`Se parte de un vértice $v$ cualquiera. Si todas las componentes de $T-v$ tienen a lo sumo $m/2$ vértices, $v$ es centroide. Si no, hay una componente $C$ con más de $m/2$ vértices; es única, porque dos juntas superarían $m$. Sea $u$ el vecino de $v$ en $C$. La componente de $T-u$ que contiene a $v$ es $V\setminus C$, que tiene menos de $m/2$ vértices, y las demás componentes de $T-u$ están contenidas en $C\setminus\{u\}$. Así, si $u$ no es centroide, su componente grande es más pequeña que $C$. Repitiendo el paso, el tamaño de la componente grande disminuye estrictamente, de modo que el proceso termina, y solo puede terminar en un centroide.`,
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
        title: 'findCentroid devuelve un centroide',
        body: [
          t`Sea $\mathrm{sz}$ el tamaño de los subárboles de la componente enraizada en $v$, con $\mathrm{total}=\mathrm{sz}[v]$. Entonces $\mathrm{findCentroid}(v,-1,\mathrm{total})$ devuelve un centroide de la componente.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`La función desciende del vértice actual a un hijo $u$ con $\mathrm{sz}[u]>\lfloor\mathrm{total}/2\rfloor$, es decir, con $\mathrm{sz}[u]>\mathrm{total}/2$, y se detiene en un vértice $c$ cuyos hijos tienen todos $\mathrm{sz}\le\mathrm{total}/2$. Esas son las componentes de $T-c$ que cuelgan de $c$. La que queda por encima de $c$ (la que contiene a la raíz $v$) tiene $\mathrm{total}-\mathrm{sz}[c]$ vértices: si $c=v$ está vacía, y si no, se entró en $c$ porque $\mathrm{sz}[c]>\mathrm{total}/2$, así que tiene menos de $\mathrm{total}/2$. Todas las componentes miden a lo sumo $\mathrm{total}/2$ y, al ser enteras, a lo sumo $\lfloor\mathrm{total}/2\rfloor$. La búsqueda termina porque cada paso baja un nivel.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'Estructura de la descomposición',
        body: [
          t`(a) Las componentes $\mathrm{comp}(c)$ son subárboles conexos, y $\mathrm{comp}(c)$ es el conjunto de descendientes de $c$ en el árbol de centroides (incluido $c$). (b) Los hijos de $c$ en ese árbol son los centroides de las componentes de $\mathrm{comp}(c)-c$, y la componente de cada hijo $c'$ es exactamente esa componente. (c) Cada vértice es centroide de exactamente una componente.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por inducción sobre el tamaño. La primera componente es todo $T$, conexa. Si $\mathrm{comp}(c)$ es conexa, sus partes tras retirar $c$ son conexas por definición, y la llamada recursiva sobre cada una elige un único centroide, cuyo padre es $c$: eso es (b), y (a) sale de unir (b) con la hipótesis. Para (c), $\mathrm{decompose}$ marca $\mathrm{removed}[c]=\mathrm{true}$ al elegir $c$, y cada llamada solo trabaja con vértices no marcados. Los trozos de una componente son disjuntos, así que un vértice no se elige dos veces, y la recursión no termina hasta que todos los trozos se agotan, de modo que ningún vértice se queda sin elegir.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Lema del separador',
        body: [
          t`Sean $u,v$ vértices y $a$ su antecesor común más bajo en el árbol de centroides. Entonces $a$ está en el camino de $u$ a $v$ en $T$, y por tanto $d(u,v)=d(u,a)+d(a,v)$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por (a), $u$ y $v$ están en $\mathrm{comp}(a)$, que es conexa, así que el camino único entre ellos queda dentro de $\mathrm{comp}(a)$. Si $a=u$ o $a=v$ no hay nada que probar. Si no, $u$ y $v$ están en subárboles de hijos distintos de $a$ (si estuvieran en el mismo hijo $c'$, este sería un antecesor común más bajo), y por (b) esos subárboles son componentes distintas de $\mathrm{comp}(a)-a$. Un camino entre dos componentes distintas de $\mathrm{comp}(a)-a$ tiene que pasar por $a$.`,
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
        title: 'La altura es logarítmica',
        body: [
          t`Una componente de nivel $k$ tiene a lo sumo $\lfloor n/2^k\rfloor$ vértices. En consecuencia, el nivel máximo es a lo sumo $\lfloor\log_2 n\rfloor$ y cada vértice tiene a lo sumo $\lfloor\log_2 n\rfloor+1$ antecesores en el árbol de centroides, contado él mismo.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por inducción sobre $k$. En el nivel $0$ la componente tiene $n$ vértices. Una componente de nivel $k+1$ es una componente de $\mathrm{comp}(c)-c$ con $\mathrm{comp}(c)$ de nivel $k$, y como $c$ es centroide, tiene a lo sumo $\lfloor\lfloor n/2^k\rfloor/2\rfloor=\lfloor n/2^{k+1}\rfloor$ vértices. Una componente tiene al menos un vértice, de modo que $n/2^k\ge1$, es decir, $k\le\log_2 n$.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Coste de la construcción',
        body: [
          t`La descomposición cuesta $O(n\log n)$ en tiempo y $O(n\log n)$ en memoria (la tabla $\mathrm{dist}$ guarda una distancia por vértice y nivel).`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`En cada llamada, $\mathrm{calcSize}$, $\mathrm{findCentroid}$ y $\mathrm{collect}$ recorren la componente una cantidad constante de veces, y el trabajo en un vértice es proporcional a su grado. Las componentes de un mismo nivel son disjuntas, así que el trabajo de un nivel es $O\bigl(\sum_x(1+\deg x)\bigr)=O(n)$. Hay a lo sumo $\lfloor\log_2 n\rfloor+1$ niveles, lo que da $O(n\log n)$. La memoria sale de la tabla de distancias: $n$ entradas por nivel.`,
        ],
      },
      {
        kind: 'remark',
        title: 'La cota de altura se alcanza',
        body: [
          t`En un camino de $2^k$ vértices el centroide parte el camino en trozos de $2^{k-1}$ y $2^{k-1}-1$ vértices, y el nivel máximo es exactamente $k=\log_2 n$, como en el ejemplo del camino de 8 vértices. Se sabe que el árbol de centroides puede construirse en $O(n)$ con algoritmos más elaborados; el de esta página es el sencillo, de $O(n\log n)$.`,
        ],
      },
    ],
  },
];
