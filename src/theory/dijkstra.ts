import type { Theory } from './types';

const t = String.raw;

export const dijkstraTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'Dijkstra mantiene para cada vértice una distancia provisional y siempre procesa el vértice pendiente con menor distancia provisional. Con pesos no negativos, esa distancia ya es la definitiva, así que cada vértice se procesa una sola vez.',
        ],
      },
      {
        kind: 'definition',
        title: 'Notación',
        body: [
          t`Sea $G=(V,E)$ un grafo con pesos $w(u,v)\ge 0$ y origen $s$. El peso de un camino es la suma de los pesos de sus aristas, y $\delta(s,v)$ es el mínimo peso de un camino de $s$ a $v$ ($\infty$ si no existe ninguno).`,
          t`$\mathrm{dist}[v]$ es la distancia provisional y $\mathrm{par}[v]$ el vértice desde el que se obtuvo. Relajar la arista $uv$ es reemplazar $\mathrm{dist}[v]$ por $\mathrm{dist}[u]+w(u,v)$ cuando esta cantidad es menor (líneas 10–13).`,
          t`La cola contiene entradas $(d,v)$ ordenadas por $d$. Una entrada es obsoleta si $d>\mathrm{dist}[v]$. Procesar un vértice $u$ es extraer una entrada $(d,u)$ con $d=\mathrm{dist}[u]$ y relajar todas las aristas que salen de $u$ (líneas 9–15); las entradas obsoletas se descartan en la línea 8.`,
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
        title: 'Cota superior',
        body: [
          t`En todo momento, $\mathrm{dist}[v]=\infty$ o $\mathrm{dist}[v]$ es el peso de algún recorrido de $s$ a $v$ (una sucesión de aristas consecutivas, que puede repetir vértices). En particular $\mathrm{dist}[v]\ge\delta(s,v)$, y $\mathrm{dist}[v]$ nunca aumenta.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Al principio $\mathrm{dist}[s]=0$ es el peso del recorrido vacío y el resto vale $\infty$. Cada vez que cambia $\mathrm{dist}[v]$ se hace con un valor estrictamente menor, igual a $\mathrm{dist}[u]+w(u,v)$ con $\mathrm{dist}[u]$ finito; es el peso del recorrido hasta $u$ seguido de la arista $uv$.`,
          t`Si hay un recorrido de $s$ a $v$ de peso $c$, al quitarle los ciclos (cuyos pesos son $\ge 0$) queda un camino de peso $\le c$. Luego $c\ge\delta(s,v)$.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Distancias definitivas',
        body: [
          t`Si todos los pesos son no negativos, cuando un vértice $u$ se procesa se cumple $\mathrm{dist}[u]=\delta(s,u)$, y a partir de ese momento $\mathrm{dist}[u]$ no vuelve a cambiar.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`La segunda parte se deduce de la primera: $\mathrm{dist}[u]$ solo puede disminuir y, por la cota superior, nunca baja de $\delta(s,u)$; si ya vale $\delta(s,u)$, no cambia más.`,
          t`Probamos la primera parte por contradicción. Sea $u$ el primer vértice, en orden cronológico, que se procesa con $\mathrm{dist}[u]\ne\delta(s,u)$; por la cota superior, $\mathrm{dist}[u]>\delta(s,u)$. Sea $S$ el conjunto de vértices procesados antes que $u$. La única entrada inicial de la cola es $(0,s)$, así que $s$ es el primer vértice que se procesa y $s\in S$ (si $u=s$ se tendría $\mathrm{dist}[s]=0=\delta(s,s)$, que no es una violación).`,
          t`Como $\mathrm{dist}[u]<\infty$, también $\delta(s,u)<\infty$; sea $P$ un camino mínimo de $s$ a $u$. Como $s\in S$ y $u\notin S$, existe una primera arista $xy$ de $P$ con $x\in S$ e $y\notin S$. Por la elección de $u$, cuando se procesó $x$ ya era $\mathrm{dist}[x]=\delta(s,x)$, y entonces se relajó la arista $xy$: $\mathrm{dist}[y]\le\delta(s,x)+w(x,y)$. Todo prefijo de un camino mínimo es un camino mínimo, así que $\delta(s,y)=\delta(s,x)+w(x,y)$ y, junto con la cota superior, $\mathrm{dist}[y]=\delta(s,y)$.`,
          t`Como los pesos son no negativos, el tramo de $P$ desde $y$ hasta $u$ no pesa menos que 0, de modo que $$\mathrm{dist}[y]=\delta(s,y)\le\delta(s,u)<\mathrm{dist}[u].$$`,
          t`Si $y=u$, esto dice $\mathrm{dist}[u]<\mathrm{dist}[u]$, imposible. Si $y\ne u$: en el instante en que se extrae la entrada de $u$, la cola contiene una entrada $(\mathrm{dist}[y],y)$. En efecto, la última relajación que modificó $\mathrm{dist}[y]$ la insertó, y no ha sido extraída, porque su extracción habría procesado a $y$ (su clave coincide con $\mathrm{dist}[y]$) y entonces $y\in S$. Esa entrada tiene clave $\mathrm{dist}[y]<\mathrm{dist}[u]$, que es la clave de la entrada que se está extrayendo, pero la cola extrae siempre la clave mínima. Contradicción.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'Cada vértice se procesa una sola vez',
        body: [
          t`Cada vértice se procesa a lo sumo una vez, y cada arista se relaja a lo sumo una vez (al procesar su origen). Por tanto, el número total de inserciones en la cola es a lo sumo $|E|+1$ y el algoritmo termina.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Las claves de las entradas insertadas para un mismo vértice $v$ son estrictamente decrecientes en el tiempo, porque solo se inserta cuando $\mathrm{dist}[v]$ disminuye. Cuando $u$ se procesa, su entrada tiene como clave el valor actual de $\mathrm{dist}[u]$; por el teorema, después ya no se inserta ninguna entrada para $u$, y las insertadas antes tienen claves mayores, es decir, son obsoletas. Así que $u$ no vuelve a procesarse.`,
          t`Las relajaciones solo ocurren al procesar un vértice y este recorre sus aristas una vez, de modo que hay a lo sumo $|E|$ relajaciones y, con la inserción inicial, a lo sumo $|E|+1$ inserciones. Cada iteración del while extrae una entrada, así que hay a lo sumo $|E|+1$ iteraciones.`,
        ],
      },
      {
        kind: 'corollary',
        title: 'Resultado final',
        body: [
          t`Al terminar, $\mathrm{dist}[v]=\delta(s,v)$ para todo vértice $v$ alcanzable desde $s$, y $\mathrm{dist}[v]=\infty$ para los demás. Además, las aristas $\mathrm{par}[v]\,v$ forman un árbol de caminos mínimos.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Si $\mathrm{dist}[v]=\infty$ al terminar, por la cota superior no existe ningún camino de $s$ a $v$. Recíprocamente, sea $v$ alcanzable y supongamos $\mathrm{dist}[v]=\infty$; sea $s=x_0,\dots,x_k=v$ un camino y $x_i$ el primer vértice con $\mathrm{dist}[x_i]=\infty$ ($i\ge1$). Como $\mathrm{dist}[x_{i-1}]$ es finito, la última entrada insertada para $x_{i-1}$ no es obsoleta, así que se extrae y $x_{i-1}$ se procesa, lo que relaja $x_{i-1}x_i$ y hace finito $\mathrm{dist}[x_i]$. Contradicción.`,
          t`Todo vértice alcanzable se procesa (acabamos de ver que lo hace) y, por el teorema, su distancia en ese momento ya es $\delta(s,v)$ y no cambia más. Para el árbol, $\mathrm{par}[v]=u$ implica $\mathrm{dist}[v]=\mathrm{dist}[u]+w(u,v)$ con ambas distancias definitivas, luego $\delta(s,v)=\delta(s,u)+w(u,v)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Pesos negativos',
        body: [
          t`La demostración usa $w\ge0$ en el paso $\delta(s,y)\le\delta(s,u)$. Con pesos negativos el teorema de distancias definitivas deja de valer: un vértice ya procesado puede mejorar después, y esta implementación lo reprocesaría, de modo que ya no se garantiza el lema anterior (a lo sumo $|E|+1$ inserciones). Para pesos negativos se usa Bellman–Ford.`,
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
          t`Con una cola de prioridad binaria, listas de adyacencia, pesos no negativos y un grafo sin aristas paralelas, Dijkstra se ejecuta en tiempo $O\big((|V|+|E|)\log|V|\big)$ (con $|V|\ge2$).`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por el lema anterior hay a lo sumo $|E|+1$ inserciones y, por tanto, a lo sumo $|E|+1$ extracciones. La cola nunca tiene más de $|E|+1$ entradas, y como $|E|\le|V|^2$ en un grafo sin aristas paralelas, cada operación de la cola cuesta $O(\log(|E|+1))=O(\log|V|)$. Eso da $O(|E|\log|V|)$ en total.`,
          t`La lista de adyacencia de $u$ solo se recorre cuando se procesa $u$, una vez por vértice, con coste total $O(|V|+|E|)$. La inicialización cuesta $O(|V|)$. Sumando, el tiempo es $O\big((|V|+|E|)\log|V|\big)$. En un grafo no dirigido, cada arista cuenta dos veces, lo que solo cambia una constante.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Otras estructuras',
        body: [
          t`Con un montículo de Fibonacci el tiempo baja a $O(|E|+|V|\log|V|)$. Con un simple arreglo de distancias, buscando el mínimo en cada paso, es $O(|V|^2)$, que puede ser mejor en grafos densos.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Memoria',
        body: [
          t`El espacio adicional es $O(|V|+|E|)$: los arreglos $\mathrm{dist}$ y $\mathrm{par}$, y la cola, que tiene a lo sumo $|E|+1$ entradas.`,
        ],
      },
    ],
  },
];
