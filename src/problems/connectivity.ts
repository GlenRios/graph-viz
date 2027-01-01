import type { Problem } from './types';
import bridgesCables from './cpp/bridges-cables.cpp?raw';
import articulationRouters from './cpp/articulation-routers.cpp?raw';
import bridgeTreeLinks from './cpp/bridge-tree-links.cpp?raw';

const t = String.raw;

export const connectivityProblems: Record<string, Problem[]> = {
  bridges: [
    {
      id: 'bridges-cables',
      title: 'Cables críticos',
      statement: [
        t`Una red tiene $n$ nodos y $m$ cables, cada uno entre dos nodos. Un cable es crítico si, al cortarlo, algún par de nodos que antes podía comunicarse deja de poder hacerlo. Pueden existir varios cables entre el mismo par de nodos, y la red puede estar partida en varias componentes. ¿Cuántos cables son críticos?`,
      ],
      input: [t`Una línea con $n$ y $m$, y después $m$ líneas con $u$ y $v$: un cable entre $u$ y $v$.`],
      output: [t`El número de cables críticos.`],
      constraints: [
        t`$1\le n\le10^5$, $0\le m\le2\cdot10^5$.`,
        t`Se admiten cables paralelos y bucles. La DFS recursiva llega a profundidad $n$; si el juez limita la pila, hay que escribirla de forma iterativa.`,
      ],
      samples: [
        {
          input: '7 8\n1 2\n2 3\n3 1\n3 4\n4 5\n5 6\n6 4\n6 7\n',
          output: '2\n',
          explanation: [
            t`Hay dos triángulos, $\{1,2,3\}$ y $\{4,5,6\}$, unidos por el cable $3$–$4$, y el nodo 7 colgando del 6. Una DFS desde el 1 que visita los vecinos por orden da $\mathrm{tin}=[1,2,3,4,5,6,7]$ y $\mathrm{low}=[1,1,1,4,4,4,7]$.`,
            t`El cable $3$–$4$ es de árbol y $\mathrm{low}[4]=4>\mathrm{tin}[3]=3$: el subárbol del 4 no puede subir por encima del 3, luego es crítico. Lo mismo pasa con $6$–$7$, pues $\mathrm{low}[7]=7>\mathrm{tin}[6]=6$.`,
            t`Los cables de los triángulos tienen $\mathrm{low}\le\mathrm{tin}$ del padre gracias a la arista de retroceso, así que no son críticos. Respuesta: 2.`,
          ],
        },
      ],
      idea: [
        {
          kind: 'text',
          body: [
            t`Un cable crítico es exactamente un puente del grafo. En el bosque DFS, un puente tiene que ser una arista de árbol (una arista de retroceso cierra un ciclo con el árbol, así que nunca desconecta). Para la arista de árbol $(v,\mathrm{to})$ basta saber si algún vértice del subárbol de $\mathrm{to}$ tiene una arista de retroceso que llegue a $v$ o por encima: eso lo resume $\mathrm{low}$.`,
            t`Hay que saltarse la arista por la que se llegó, no el vértice padre: si hay dos cables entre $v$ y su padre, el segundo es una arista de retroceso legítima y ninguno de los dos es crítico. Por eso la DFS recibe el identificador de la arista de entrada.`,
          ],
        },
      ],
      code: bridgesCables,
      correctness: [
        {
          kind: 'definition',
          body: [
            t`$\mathrm{tin}[v]$ es el orden de llegada a $v$ en la DFS. $\mathrm{low}[v]$ es el menor $\mathrm{tin}$ de un vértice alcanzable desde el subárbol de $v$ usando aristas de árbol hacia abajo y como máximo una arista de retroceso, sin reutilizar la arista por la que se entró a $v$.`,
          ],
        },
        {
          kind: 'lemma',
          body: [
            t`Una arista de árbol $(v,c)$, con $v$ padre de $c$, es un puente si y solo si $\mathrm{low}[c]>\mathrm{tin}[v]$.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Sea $T_c$ el subárbol de $c$. En un grafo no dirigido todas las aristas que no son de árbol unen un vértice con un ancestro suyo, así que las únicas aristas entre $T_c$ y el resto del grafo, además de $(v,c)$, son de retroceso desde $T_c$ hacia ancestros de $c$, es decir, hacia $v$ o hacia vértices con $\mathrm{tin}\le\mathrm{tin}[v]$.`,
            t`Si $\mathrm{low}[c]\le\mathrm{tin}[v]$, existe una de esas aristas, luego quitar $(v,c)$ no separa $T_c$ del resto y no es puente. Si $\mathrm{low}[c]>\mathrm{tin}[v]$, no existe ninguna, $(v,c)$ es la única arista entre $T_c$ y el resto y al quitarla $T_c$ queda aislado: es puente.`,
            t`Las aristas de retroceso no son puentes porque cierran un ciclo con el árbol. Con aristas paralelas, saltar solo la arista de entrada (por id) hace que la copia paralela cuente como retroceso y $\mathrm{low}[c]\le\mathrm{tin}[v]$, que es lo correcto. Como se lanza una DFS desde cada vértice sin visitar, cubre todas las componentes.`,
          ],
        },
      ],
      bounds: [
        {
          kind: 'theorem',
          title: 'Tiempo y memoria',
          body: [t`Tiempo $O(n+m)$ y memoria $O(n+m)$.`],
        },
        {
          kind: 'proof',
          body: [
            t`Cada vértice se visita una vez y cada arista se examina dos veces (una por extremo), con trabajo constante en cada examen. La pila de recursión llega a $O(n)$.`,
          ],
        },
      ],
      links: [
        { label: '700C · Break Up', url: 'https://codeforces.com/contest/700/problem/C' },
        { label: '732F · Tourist Reform', url: 'https://codeforces.com/contest/732/problem/F' },
        { label: '1986F · Non-academic problem', url: 'https://codeforces.com/contest/1986/problem/F' },
      ],
    },
  ],
  'articulation-points': [
    {
      id: 'articulation-routers',
      title: 'Routers de los que depende la red',
      statement: [
        t`Una red tiene $n$ routers y $m$ enlaces. Un router es vital si, al apagarlo junto con sus enlaces, la red queda con más componentes conexas que antes. ¿Cuántos routers vitales hay? La red puede no ser conexa.`,
      ],
      input: [t`Una línea con $n$ y $m$, y después $m$ líneas con $u$ y $v$: un enlace entre $u$ y $v$. No hay enlaces paralelos ni bucles.`],
      output: [t`El número de routers vitales.`],
      constraints: [t`$1\le n\le10^5$, $0\le m\le2\cdot10^5$.`],
      samples: [
        {
          input: '6 6\n1 2\n2 3\n3 1\n3 4\n4 5\n4 6\n',
          output: '2\n',
          explanation: [
            t`Un triángulo $\{1,2,3\}$ con el 3 unido al 4, que tiene dos hojas, 5 y 6. La DFS desde el 1 da $\mathrm{tin}=[1,\dots,6]$ y $\mathrm{low}=[1,1,1,4,5,6]$.`,
            t`El 3 es vital: su hijo 4 cumple $\mathrm{low}[4]=4\ge\mathrm{tin}[3]=3$, así que el subárbol del 4 solo se conecta al resto a través de 3. El 4 también: su hijo 5 cumple $\mathrm{low}[5]=5\ge\mathrm{tin}[4]=4$ (y lo mismo el 6).`,
            t`La raíz 1 tiene un solo hijo DFS (el 2), luego no es vital. Respuesta: 2.`,
          ],
        },
      ],
      idea: [
        {
          kind: 'text',
          body: [
            t`Es la misma idea del puente con una condición algo más débil: un vértice no raíz $v$ es de articulación si algún hijo $c$ no puede subir por encima de $v$, es decir, $\mathrm{low}[c]\ge\mathrm{tin}[v]$ (la igualdad está permitida porque volver a $v$ no ayuda cuando se quita $v$).`,
            t`La raíz es un caso aparte: no tiene ancestros, así que separa si y solo si tiene al menos dos hijos en el árbol DFS.`,
          ],
        },
      ],
      code: articulationRouters,
      correctness: [
        {
          kind: 'theorem',
          body: [
            t`Un vértice no raíz $v$ es de articulación si y solo si tiene un hijo $c$ con $\mathrm{low}[c]\ge\mathrm{tin}[v]$. La raíz lo es si y solo si tiene al menos dos hijos DFS.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Si $v$ no es la raíz y $\mathrm{low}[c]\ge\mathrm{tin}[v]$, las únicas aristas que salen de $T_c$ van hacia $v$ o hacia descendientes de $v$ (las de retroceso llegan a vértices con $\mathrm{tin}\ge\mathrm{tin}[v]$ y ancestros de $c$, que son $v$ y sus descendientes). Al quitar $v$, $T_c$ queda separado del padre de $v$, que sigue en el grafo: hay una componente más.`,
            t`Recíprocamente, si todos los hijos cumplen $\mathrm{low}[c]<\mathrm{tin}[v]$, cada $T_c$ tiene una arista de retroceso a un ancestro propio de $v$; al quitar $v$ cada subárbol sigue unido a la parte superior del árbol y nada se separa.`,
            t`Raíz: sus hijos son subárboles sin aristas entre sí (no existen aristas cruzadas en una DFS no dirigida), así que al quitarla se separan exactamente en tantas componentes como hijos tenga. Con uno solo queda conexo; con dos o más, se separa.`,
          ],
        },
      ],
      bounds: [
        {
          kind: 'theorem',
          title: 'Tiempo y memoria',
          body: [t`Tiempo $O(n+m)$ y memoria $O(n+m)$.`],
        },
        {
          kind: 'proof',
          body: [t`Es una única DFS por componente con trabajo constante por arista examinada; las marcas ocupan $O(n)$.`],
        },
      ],
      links: [
        { label: '193A · Cutting Figure', url: 'https://codeforces.com/problemset/problem/193/A' },
      ],
    },
  ],
  'bridge-tree': [
    {
      id: 'bridge-tree-links',
      title: 'Red resistente a un fallo',
      statement: [
        t`Una red conexa de $n$ nodos y $m$ cables puede dejar de ser conexa si falla un solo cable. Se quiere añadir el menor número de cables nuevos (entre cualquier par de nodos) para que la red siga conexa tras el fallo de cualquier cable único. Puede haber cables paralelos.`,
      ],
      input: [t`Una línea con $n$ y $m$, y después $m$ líneas con $u$ y $v$. El grafo es conexo.`],
      output: [t`El número mínimo de cables a añadir.`],
      constraints: [t`$1\le n\le10^5$, $n-1\le m\le2\cdot10^5$.`],
      samples: [
        {
          input: '8 9\n1 2\n2 3\n3 1\n3 4\n4 5\n5 6\n6 7\n7 5\n4 8\n',
          output: '2\n',
          explanation: [
            t`Los puentes son $3$–$4$, $4$–$5$ y $4$–$8$. Al contraer las componentes sin puentes quedan los nodos $\{1,2,3\}$, $\{4\}$, $\{5,6,7\}$ y $\{8\}$: una estrella con centro $\{4\}$ y tres hojas.`,
            t`Con $L=3$ hojas hacen falta $\lceil L/2\rceil=2$ cables. Por ejemplo, $1$–$5$ y $8$–$2$ unen las hojas de dos en dos (la tercera se empareja con cualquiera) y no queda ningún puente.`,
          ],
        },
      ],
      idea: [
        {
          kind: 'text',
          body: [
            t`Se contrae cada componente 2-aristoconexa (sin puentes dentro) a un nodo; el resultado es un árbol, el árbol de puentes. Añadir un cable entre dos nodos de ese árbol cierra un ciclo con el camino entre ellos y elimina como puentes todas sus aristas.`,
            t`Cada hoja del árbol tiene exactamente un puente incidente y necesita al menos un cable nuevo que llegue a ella; un cable cubre como mucho dos hojas. Emparejar hojas lo alcanza: la respuesta es $\lceil L/2\rceil$, con $L$ el número de hojas, o $0$ si el árbol tiene un solo nodo.`,
          ],
        },
      ],
      code: bridgeTreeLinks,
      correctness: [
        {
          kind: 'lemma',
          title: 'El árbol de puentes es un árbol',
          body: [
            t`Al contraer las componentes conexas que quedan tras quitar los puentes, el grafo resultante es un árbol cuyas aristas son los puentes.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Es conexo porque el original lo es. Si tuviera un ciclo, sus aristas (puentes) estarían en un ciclo del grafo contraído y, expandiendo cada nodo por un camino interno, en un ciclo del grafo original, lo cual contradice que sean puentes.`,
          ],
        },
        {
          kind: 'theorem',
          body: [
            t`Si el árbol de puentes tiene $L\ge2$ hojas, el mínimo de cables a añadir es $\lceil L/2\rceil$. Si tiene un solo nodo, es $0$.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Cota inferior: una hoja tiene un puente incidente; para que deje de serlo, algún cable nuevo debe terminar en su componente. Cada cable nuevo tiene dos extremos, luego hacen falta al menos $\lceil L/2\rceil$ cables.`,
            t`Cota superior. Si $L$ es impar, se cuelga un nodo nuevo $w'$ de un nodo interno $w$ (que no sea hoja; existe porque $L\ge3$), con lo que hay $L+1$ hojas (par); si $L$ es par no se hace nada. Se enraíza el árbol en una hoja $\rho$ y se numeran las demás hojas $h_1,\dots,h_{L'-1}$ en el orden en que las visita una DFS, con $h_{L'}=\rho$ ($L'$ es el número de hojas, ya par). Se unen las hojas antipodales $h_i$ y $h_{i+L'/2}$, $i=1,\dots,L'/2$, lo que usa $L'/2$ cables.`,
            t`Cada arista $e$ del árbol queda en un ciclo. Quitando $e$, el lado inferior (el subárbol bajo $e$) contiene $k$ hojas con $1\le k\le L'-1$, y estas forman un intervalo de la numeración, porque una DFS visita los subárboles de forma contigua; el lado superior contiene a $\rho$. Si $k\le L'/2$, la primera hoja $a$ del intervalo está emparejada con la que dista $L'/2\ge k$ posiciones (módulo $L'$), que queda fuera del intervalo; si $k>L'/2$, se razona igual con el complemento, que es un intervalo cíclico de tamaño menor que $L'/2$. En ambos casos algún cable une una hoja de cada lado, luego el camino del árbol entre sus extremos pasa por $e$ y, con el cable, forma un ciclo que contiene a $e$.`,
            t`Si $L$ era impar, un cable terminaba en $w'$; se cambia ese extremo por $w$, y el camino entre los extremos solo pierde la arista $ww'$, que no es del árbol original, así que sigue cubriendo todas las aristas originales. Añadir aristas no crea puentes, y las aristas internas de las componentes ya no lo eran. Se usan $\lceil L/2\rceil$ cables y no queda ningún puente.`,
          ],
        },
      ],
      bounds: [
        {
          kind: 'theorem',
          title: 'Tiempo y memoria',
          body: [t`Tiempo $O(n+m)$ y memoria $O(n+m)$.`],
        },
        {
          kind: 'proof',
          body: [
            t`Buscar puentes es una DFS; etiquetar componentes es otra que no cruza puentes; los grados del árbol de puentes salen de recorrer las $m$ aristas una vez.`,
          ],
        },
      ],
    },
  ],
};
