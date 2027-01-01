import type { Problem } from './types';
import bfsMaze from './cpp/bfs-maze.cpp?raw';
import dfsIslands from './cpp/dfs-islands.cpp?raw';

const t = String.raw;

export const traversalProblems: Record<string, Problem[]> = {
  bfs: [
    {
      id: 'bfs-maze',
      title: 'Laberinto: camino más corto',
      statement: [
        t`Un robot está en la celda S de un laberinto rectangular y debe llegar a la celda T. En cada paso puede moverse a una celda contigua (arriba, abajo, izquierda o derecha) que no sea un muro. ¿Cuántos pasos necesita como mínimo?`,
      ],
      input: [
        t`Una línea con $n$ y $m$, y después $n$ líneas de $m$ caracteres: el punto indica una celda libre, # un muro, y hay exactamente una S y una T.`,
      ],
      output: [t`El número mínimo de pasos, o -1 si no existe ningún camino de S a T.`],
      constraints: [t`$1\le n,m\le 1000$ y $n\cdot m\ge 2$.`],
      samples: [
        {
          input: '4 5\nS.#..\n.##.#\n...#.\n#.T..\n',
          output: '5\n',
          explanation: [
            t`Se explora por capas desde S, que está a distancia 0. A distancia 1 quedan sus dos vecinos libres: la celda de la derecha y la de abajo. La celda de la derecha está encerrada (arriba no hay nada, a su derecha y debajo hay muros), así que de ella no sale nada nuevo. La de abajo da la celda siguiente hacia abajo, a distancia 2; de ahí se llega a la celda de su derecha, a distancia 3.`,
            t`Desde esa celda se descubren dos nuevas, ambas a distancia 4: la que está a su derecha y la que está debajo. Las dos tienen a T como vecina (T está debajo de la primera y a la derecha de la segunda), así que T recibe distancia 5. La respuesta es 5, y el camino es: abajo, abajo, derecha, abajo, derecha.`,
            t`Como BFS asigna distancias por capas, no hace falta seguir explorando: ninguna celda descubierta después puede estar más cerca de S que las de la capa 5.`,
          ],
        },
      ],
      idea: [
        {
          kind: 'text',
          body: [
            t`Cada celda libre es un vértice y dos celdas contiguas libres forman una arista. Un movimiento es recorrer una arista, así que el número de pasos de un recorrido es la longitud, en aristas, del camino correspondiente. Todas las aristas pesan lo mismo, de modo que el problema es hallar un camino más corto en un grafo sin pesos, justo lo que resuelve BFS.`,
            t`La matriz de distancias hace de conjunto de visitados: una celda está descubierta si y solo si su distancia es distinta de -1. No hace falta construir el grafo, porque los vecinos se calculan con cuatro desplazamientos.`,
          ],
        },
      ],
      code: bfsMaze,
      correctness: [
        {
          kind: 'lemma',
          title: 'Invariante de la cola',
          body: [
            t`En todo momento la cola contiene celdas cuyas distancias asignadas son no decrecientes de la cabeza a la cola y toman a lo sumo dos valores consecutivos, $D$ y $D+1$.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Inicialmente la cola solo contiene a S con distancia 0. Al extraer la cabeza, de distancia $D$, se insertan al final celdas de distancia $D+1$. Si la cola tenía valores en $\{D, D+1\}$ antes de extraer, después tiene valores en $\{D, D+1\}$ o, si se extrajo el último de distancia $D$, en $\{D+1\}$, y los nuevos elementos (con valor $D+1$) respetan el orden. En el segundo caso el rango sigue siendo de a lo sumo dos valores consecutivos.`,
          ],
        },
        {
          kind: 'theorem',
          body: [
            t`Sea $\delta(c)$ la longitud de un camino más corto de S a la celda $c$ (o $\infty$ si no existe). Al terminar, $\mathrm{dist}[c]=\delta(c)$ para toda celda libre $c$, con $-1$ equivalente a $\infty$. En particular el programa imprime el número mínimo de pasos, o $-1$ si T es inalcanzable.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Cada valor asignado es la longitud de un camino real de S a la celda (por inducción: si $\mathrm{dist}[nr][nc]$ se fija desde $(r,c)$, es $\mathrm{dist}[r][c]+1$), luego $\mathrm{dist}[c]\ge\delta(c)$ siempre que esté definida.`,
            t`Demostramos por inducción sobre $k$ que toda celda con $\delta(c)=k$ recibe $\mathrm{dist}[c]=k$. Para $k=0$ solo está S. Sea $\delta(c)=k\ge 1$ y $u$ la penúltima celda de un camino mínimo: $\delta(u)=k-1$, así que por hipótesis $u$ se encola con distancia $k-1$ y alguna vez se extrae. En ese momento $c$ es vecina libre de $u$. O bien ya estaba descubierta, o bien se descubre ahora con distancia $k$. Si ya estaba descubierta, lo hizo otra celda $w$ extraída antes que $u$; por el invariante, las distancias se extraen en orden no decreciente, luego $\mathrm{dist}[w]\le k-1$ y $\mathrm{dist}[c]=\mathrm{dist}[w]+1\le k$. Junto con $\mathrm{dist}[c]\ge\delta(c)=k$ resulta $\mathrm{dist}[c]=k$.`,
            t`Una celda con $\delta(c)=\infty$ nunca se descubre, porque cada descubrimiento exhibe un camino desde S. Por tanto su distancia queda en $-1$.`,
          ],
        },
      ],
      bounds: [
        {
          kind: 'theorem',
          title: 'Tiempo y memoria',
          body: [
            t`El programa se ejecuta en tiempo $\Theta(nm)$ y usa memoria $\Theta(nm)$.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Una celda se encola a lo sumo una vez (se marca en el mismo instante en que se descubre), así que hay a lo sumo $nm$ extracciones, y cada una examina cuatro vecinos en tiempo constante: $O(nm)$ en total. Leer la entrada ya cuesta $\Theta(nm)$, de modo que la cota es ajustada. La matriz de distancias y la cola ocupan $O(nm)$.`,
          ],
        },
      ],
      links: [
        { label: '59E · Shortest Path', url: 'https://codeforces.com/problemset/problem/59/E' },
        { label: '796D · Police Stations', url: 'https://codeforces.com/problemset/problem/796/D' },
        { label: '769C · Cycle in Maze', url: 'https://codeforces.com/problemset/problem/769/C' },
      ],
    },
  ],
  dfs: [
    {
      id: 'dfs-islands',
      title: 'Archipiélago: islas y área de la mayor',
      statement: [
        t`Un mapa rectangular marca con # las celdas de tierra y con un punto las de agua. Una isla es un conjunto maximal de celdas de tierra conectadas por lados. Hay que contar las islas y averiguar el área (número de celdas) de la mayor.`,
      ],
      input: [t`Una línea con $n$ y $m$, y después $n$ líneas de $m$ caracteres (# tierra, punto agua).`],
      output: [t`Dos enteros: el número de islas y el área de la mayor (0 0 si no hay tierra).`],
      constraints: [t`$1\le n,m\le 1000$.`],
      samples: [
        {
          input: '5 6\n##..#.\n#...##\n..#.#.\n.##.#.\n....##\n',
          output: '3 7\n',
          explanation: [
            t`Se recorren las celdas por filas. La primera tierra es la esquina superior izquierda: un DFS desde ella llega a la celda de su derecha y a la de abajo, y no encuentra más. Gasta 3 celdas, así que es la isla 1, de área 3.`,
            t`Se sigue el barrido hasta la siguiente tierra sin marcar, en la columna 5 de la primera fila. Su DFS recorre la celda de debajo, la de la derecha, y sigue hacia abajo por la columna 5 hasta el fondo, donde gira a la derecha. Reúne 7 celdas: isla 2, de área 7.`,
            t`Por último queda la tierra del centro-izquierda, que forma una isla en forma de L de 3 celdas. Hay 3 islas y la mayor tiene área 7. Observa que las celdas visitadas se borran del mapa, de modo que el barrido por filas nunca vuelve a lanzar un DFS dentro de una isla ya contada.`,
          ],
        },
      ],
      idea: [
        {
          kind: 'text',
          body: [
            t`Las celdas de tierra con adyacencia por lados forman un grafo no dirigido, y las islas son sus componentes conexas. Se recorren todas las celdas en orden; cuando se encuentra una tierra aún sin marcar, pertenece a una isla nueva, se cuenta y se lanza un recorrido en profundidad que marca toda la isla y mide su área.`,
            t`Con $nm$ hasta $10^6$ celdas, una isla en serpentina puede tener un camino de $10^6$ celdas, y un DFS recursivo desbordaría la pila de llamadas. Por eso el recorrido usa una pila explícita y marca cada celda al apilarla.`,
          ],
        },
        {
          kind: 'remark',
          body: [
            t`Marcar al apilar, en lugar de al extraer, hace que el orden de visita no coincida con el de un DFS recursivo. Para este problema no importa: la demostración solo usa qué celdas se alcanzan, no en qué orden.`,
          ],
        },
      ],
      code: dfsIslands,
      correctness: [
        {
          kind: 'lemma',
          title: 'El recorrido marca exactamente una componente',
          body: [
            t`Si se lanza el recorrido desde una celda de tierra $s$, al terminar quedan marcadas exactamente las celdas de la componente de $s$, y el contador de áreas vale el tamaño de esa componente.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Toda celda apilada es vecina de una extraída, que a su vez fue apilada antes, así que hay una cadena de adyacencias hasta $s$: las celdas marcadas pertenecen a la componente de $s$.`,
            t`Recíprocamente, supongamos que existe una celda $x$ de la componente que queda sin marcar, y sea $s=v_0,v_1,\dots,v_r=x$ un camino de tierra. Sea $v_i$ la primera celda sin marcar del camino ($i\ge1$). Entonces $v_{i-1}$ está marcada, es decir, fue apilada, y la pila termina vacía, así que fue extraída. Al extraerla se examinó a su vecina $v_i$, que era tierra sin marcar, y se apiló: contradicción.`,
            t`Cada celda se apila una sola vez (se marca al apilarla) y todas las apiladas se extraen, y cada extracción suma 1 a la área, luego el área es el número de celdas de la componente.`,
          ],
        },
        {
          kind: 'theorem',
          body: [
            t`El programa imprime el número de islas y el área de la mayor.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Invariante del barrido: tras procesar una celda, toda isla que contenga alguna celda ya vista está completamente marcada. Se cumple al lanzar un recorrido, por el lema, y no se rompe después. Por tanto una tierra sin marcar encontrada por el barrido pertenece a una isla que no se ha recorrido, y se lanza exactamente un recorrido por isla (después de él, todas sus celdas quedan marcadas y el barrido no vuelve a lanzar otro desde ellas). El contador cuenta, entonces, una unidad por isla, y el máximo de las áreas, por el lema, es el área de la mayor.`,
          ],
        },
      ],
      bounds: [
        {
          kind: 'theorem',
          title: 'Tiempo y memoria',
          body: [
            t`Tiempo $\Theta(nm)$ y memoria $O(nm)$.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`El barrido visita cada celda una vez. Cada celda de tierra se apila y extrae exactamente una vez y examina cuatro vecinos, de modo que el trabajo total es $O(nm)$. En el peor caso (todo tierra) la pila puede llegar a contener $\Theta(nm)$ celdas, por eso la memoria extra es lineal en el tamaño del mapa.`,
          ],
        },
      ],
      links: [
        { label: '598D · Igor In the Museum', url: 'https://codeforces.com/problemset/problem/598/D' },
        { label: '744A · Hongcow Builds a Nation', url: 'https://codeforces.com/problemset/problem/744/A' },
      ],
    },
  ],
};
