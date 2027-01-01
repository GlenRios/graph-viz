import { mstBasics } from './mstCommon';
import type { Theory } from './types';

const t = String.raw;

export const primTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'Prim hace crecer un único árbol desde el origen. En cada paso añade la arista más barata que conecta el árbol con un vértice que todavía no pertenece a él, y para encontrarla usa una cola de prioridad con eliminación perezosa.',
        ],
      },
      {
        kind: 'definition',
        title: 'Notación',
        body: [
          t`Sea $S$ el conjunto de vértices con $\mathrm{inTree}$ verdadero, $s$ el origen y $A=\{\,\mathrm{par}[v]\,v : v\in S,\ v\ne s\,\}$ el conjunto de aristas del árbol. Para $v\notin S$, $\mathrm{key}[v]$ es el peso de la arista más barata conocida entre $S$ y $v$ ($\infty$ si no hay ninguna).`,
          t`Las entradas de la cola son pares $(d,v)$ ordenados por $d$. Procesar un vértice $u$ es extraer una entrada $(d,u)$ con $u\notin S$ y añadirlo a $S$ (líneas 9–12); las entradas con $u\in S$ son obsoletas y se descartan en la línea 10. Después se examinan sus aristas (líneas 13–18).`,
        ],
      },
    ],
  },
  mstBasics,
  {
    id: 'correctitud',
    title: 'Correctitud',
    items: [
      {
        kind: 'lemma',
        title: 'Invariante de la cola',
        body: [
          t`Desde que se procesa el origen y mientras dura el algoritmo, al comenzar cada comprobación de la línea 8 se cumple:`,
          t`(I) para todo $v\notin S$, $\mathrm{key}[v]$ es el mínimo de $w(xv)$ con $x\in S$ y $xv\in E$ ($\infty$ si no hay tal arista); y si $\mathrm{key}[v]<\infty$, entonces $\mathrm{par}[v]\in S$ y $w(\mathrm{par}[v]\,v)=\mathrm{key}[v]$.`,
          t`(II) para todo $v\notin S$ con $\mathrm{key}[v]<\infty$, la cola contiene la entrada $(\mathrm{key}[v],v)$; y toda entrada $(d,v)$ con $v\notin S$ cumple $d\ge\mathrm{key}[v]$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por inducción sobre los vértices añadidos a $S$. Tras procesar $s$, es $S=\{s\}$ y el bucle de las líneas 13–18 pone $\mathrm{key}[v]=w(sv)$, $\mathrm{par}[v]=s$ e inserta $(w(sv),v)$ para cada vecino $v$ (no hay lazos): se cumplen (I) y (II).`,
          t`Supongamos (I) y (II) con el conjunto $S$ y que se procesa $u\notin S$, de modo que $S'=S\cup\{u\}$. Para $v\notin S'$, el mínimo sobre $S'$ es el mínimo entre el mínimo sobre $S$ y $w(uv)$ (si $uv\in E$). El bucle hace exactamente eso: si $w(uv)<\mathrm{key}[v]$, actualiza $\mathrm{key}[v]$, pone $\mathrm{par}[v]=u\in S'$ e inserta $(w(uv),v)$; si no, nada cambia y $\mathrm{par}[v]$ sigue en $S\subseteq S'$. Así se mantienen (I) y (II): la clave solo disminuye, y cada vez que cambia se inserta la entrada correspondiente, de modo que toda entrada antigua de $v$ tiene $d\ge\mathrm{key}[v]$.`,
          t`Extraer una entrada obsoleta (con $u\in S$) no cambia $S$, ni las claves, ni las entradas de vértices fuera de $S$.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Correctitud de Prim',
        body: [
          t`Si $G$ es conexo, al terminar $A$ es un árbol de expansión mínima, y el valor devuelto es su peso.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Probamos por inducción que $A$ está contenido en algún MST tras cada vértice añadido. Tras procesar $s$ es $A=\emptyset$ y se cumple. Sea ahora $u\ne s$ el vértice que se añade, extraído con la entrada $(d,u)$, $u\notin S$.`,
          t`Por (I), $\mathrm{key}[u]<\infty$ (hay una entrada para $u$), y por (II) la cola contiene $(\mathrm{key}[u],u)$ y $d\ge\mathrm{key}[u]$. Como la cola extrae la clave mínima, $d\le\mathrm{key}[u]$; luego $d=\mathrm{key}[u]$. Del mismo modo, para cualquier $v\notin S$ con $\mathrm{key}[v]<\infty$ la cola contiene $(\mathrm{key}[v],v)$, así que $d\le\mathrm{key}[v]$.`,
          t`Toda arista $xv$ que cruza el corte $(S,V\setminus S)$, con $x\in S$ y $v\notin S$, pesa al menos $\mathrm{key}[v]\ge d$ por (I). Y la arista $e=\mathrm{par}[u]\,u$ (con $\mathrm{par}[u]\in S$ por (I)) cruza el corte y pesa $\mathrm{key}[u]=d$. Por tanto $e$ es de peso mínimo entre las que cruzan el corte. Además $A$ solo tiene aristas con ambos extremos en $S$, así que el corte respeta $A$ (y $\emptyset\ne S\ne V$ porque $s\in S$ y $u\notin S$). La propiedad del corte da que $A\cup\{e\}$, que es el nuevo conjunto de aristas del árbol, está contenido en algún MST.`,
          t`Terminación. Si al vaciarse la cola fuera $S\ne V$, como $G$ es conexo habría una arista $xv$ con $x\in S$ y $v\notin S$; por (I), $\mathrm{key}[v]<\infty$ y por (II) la cola tendría una entrada, lo que contradice que esté vacía. Luego $S=V$ y $A$ tiene $n-1$ aristas (una por cada $v\ne s$), contenidas en un MST que también tiene $n-1$: $A$ es ese MST.`,
          t`Cada vértice $u\ne s$ se añade con $d=\mathrm{key}[u]=w(\mathrm{par}[u]\,u)$, y el valor $\mathrm{total}$ suma esos $d$ (y 0 para $s$), es decir, $w(A)$.`,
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
        body: [
          t`Con una cola de prioridad binaria y listas de adyacencia, Prim se ejecuta en tiempo $O(|E|\log|V|)$ (en un grafo simple y conexo).`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Cada vértice se añade a $S$ una sola vez, y solo entonces se recorre su lista de adyacencia, así que cada arista se examina dos veces como máximo (una por extremo). Cada examen hace a lo sumo una inserción, luego hay a lo sumo $2|E|+1$ inserciones y, por tanto, a lo sumo $2|E|+1$ extracciones.`,
          t`La cola tiene a lo sumo $2|E|+1$ entradas y $|E|\le|V|^2$, de modo que cada operación cuesta $O(\log|E|)=O(\log|V|)$. Eso da $O(|E|\log|V|)$. El recorrido de las listas cuesta $O(|V|+|E|)$ y la inicialización $O(|V|)$; como $G$ es conexo, $|V|\le|E|+1$. En total, $O(|E|\log|V|)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Otras estructuras',
        body: [
          t`Con un arreglo de claves y búsqueda lineal del mínimo, Prim cuesta $O(|V|^2)$, que es mejor en grafos densos. Con un montículo de Fibonacci baja a $O(|E|+|V|\log|V|)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Prim frente a Kruskal',
        body: [
          t`Ambos son $O(|E|\log|V|)$ con las estructuras habituales. Kruskal trabaja con una lista de aristas y se adapta bien a grafos dispersos; Prim usa listas de adyacencia y empieza desde un vértice. Además, Prim solo calcula el árbol de la componente del origen, mientras que Kruskal, tal como está escrito, recorre todas las aristas y en un grafo no conexo obtiene un bosque de expansión mínima (resultado conocido que no se demuestra aquí).`,
        ],
      },
      {
        kind: 'remark',
        title: 'Memoria',
        body: [
          t`El espacio adicional es $O(|V|+|E|)$: los arreglos $\mathrm{key}$, $\mathrm{par}$ e $\mathrm{inTree}$, y la cola, con a lo sumo $2|E|+1$ entradas.`,
        ],
      },
    ],
  },
];
