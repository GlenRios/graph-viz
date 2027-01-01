import type { Problem } from './types';
import kruskalFiber from './cpp/kruskal-fiber.cpp?raw';
import primCables from './cpp/prim-cables.cpp?raw';

const t = String.raw;

export const spanningTreeProblems: Record<string, Problem[]> = {
  kruskal: [
    {
      id: 'kruskal-fiber',
      title: 'Fibra óptica entre oficinas',
      statement: [
        t`Una empresa tiene $n$ oficinas y quiere conectarlas con fibra óptica de manera que cualquier oficina pueda comunicarse con cualquier otra, directamente o a través de otras. Hay $m$ tendidos posibles, cada uno entre dos oficinas y con un coste. ¿Cuánto cuesta, como mínimo, conectar todas?`,
      ],
      input: [
        t`Una línea con $n$ y $m$, y después $m$ líneas con $u$, $v$ y $c$: un posible tendido entre $u$ y $v$ de coste $c$.`,
      ],
      output: [t`El coste mínimo, o IMPOSIBLE si los tendidos disponibles no bastan para conectar todo.`],
      constraints: [
        t`$1\le n\le2\cdot10^5$, $0\le m\le4\cdot10^5$.`,
        t`$1\le c\le10^9$. El total puede llegar a $2\cdot10^{14}$: hacen falta 64 bits.`,
      ],
      samples: [
        {
          input: '5 7\n1 2 6\n1 3 1\n2 3 5\n2 4 3\n3 4 6\n3 5 4\n4 5 2\n',
          output: '10\n',
          explanation: [
            t`Se ordenan los tendidos por coste: $(1,3,1)$, $(4,5,2)$, $(2,4,3)$, $(3,5,4)$, $(2,3,5)$, $(1,2,6)$, $(3,4,6)$. Se parte de cinco componentes unitarias.`,
            t`Se aceptan, en orden, el $(1,3)$ de coste 1 (une las oficinas 1 y 3), el $(4,5)$ de coste 2 y el $(2,4)$ de coste 3, que une la 2 con $\{4,5\}$. El siguiente, $(3,5)$ de coste 4, une $\{1,3\}$ con $\{2,4,5\}$: se acepta y ya hay una sola componente con 4 tendidos, que es $n-1$.`,
            t`Los tres restantes, $(2,3)$, $(1,2)$ y $(3,4)$, unirían oficinas ya conectadas y se rechazan. El coste es $1+2+3+4=10$.`,
          ],
        },
      ],
      idea: [
        {
          kind: 'text',
          body: [
            t`Con costes positivos, la red más barata que conecta todo no tiene ciclos (se podría quitar un tendido del ciclo y seguir conectada gastando menos), luego es un árbol de expansión mínimo del grafo de tendidos posibles. Kruskal lo construye: se ordenan los tendidos por coste y se toma cada uno que no forme un ciclo con los ya tomados, lo cual se comprueba con una estructura de conjuntos disjuntos.`,
            t`Si el grafo no es conexo, no existe árbol de expansión y Kruskal acaba con menos de $n-1$ aristas: es la señal de IMPOSIBLE.`,
          ],
        },
      ],
      code: kruskalFiber,
      correctness: [
        {
          kind: 'lemma',
          title: 'Propiedad de corte',
          body: [
            t`Sea $A$ un conjunto de aristas contenido en algún árbol de expansión mínimo $T$, y sea $(S,V\setminus S)$ un corte que ninguna arista de $A$ cruza. Si $e$ es una arista de coste mínimo entre las que cruzan el corte, entonces $A\cup\{e\}$ está contenido en algún árbol de expansión mínimo.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Si $e\in T$ no hay nada que probar. Si no, $T\cup\{e\}$ contiene un ciclo, que cruza el corte al menos otra vez por una arista $f\in T$ distinta de $e$. Como $e$ es de coste mínimo entre las que cruzan, $c(f)\ge c(e)$. El grafo $T'=T\cup\{e\}\setminus\{f\}$ es un árbol de expansión con $c(T')\le c(T)$, luego mínimo, y contiene a $A\cup\{e\}$ porque $f\notin A$ (las aristas de $A$ no cruzan el corte).`,
          ],
        },
        {
          kind: 'theorem',
          body: [
            t`Si el grafo es conexo, el bosque que construye el programa es un árbol de expansión mínimo y el coste impreso es el mínimo de una conexión. Si no lo es, se acepta menos de $n-1$ aristas y se imprime IMPOSIBLE.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Invariante: el bosque $A$ aceptado hasta ahora está contenido en algún árbol de expansión mínimo, y sus componentes son las componentes conexas del grafo formado por todas las aristas ya examinadas (una arista rechazada une vértices que ya estaban conectados, así que no cambia las componentes).`,
            t`Al examinar $e=(u,v)$ con $u$ y $v$ en componentes distintas de $A$, sea $S$ la componente de $u$. Ninguna arista de $A$ cruza el corte $(S,V\setminus S)$. Cualquier arista que lo cruce y sea más barata que $e$ ya fue examinada, y sus extremos están en componentes distintas de $A$ en ese momento y en todos los posteriores (las componentes solo crecen al aceptar aristas, y $S$ es hoy una componente), luego habría sido aceptada, lo cual contradice que cruce el corte. Entonces $e$ es de coste mínimo entre las que cruzan el corte y, por el lema, $A\cup\{e\}$ sigue contenido en un árbol de expansión mínimo.`,
            t`Al terminar, las componentes de $A$ son las del grafo completo. Si es conexo, $A$ es un árbol con $n-1$ aristas contenido en un árbol de expansión mínimo, es decir, igual a uno. Como los costes son positivos, toda red conexa de coste mínimo es un árbol (si tuviera un ciclo se podría quitar una arista y bajar el coste), y su coste es el del árbol de expansión mínimo. Si no es conexo, ningún conjunto de aristas conecta todo y $A$ tiene menos de $n-1$ aristas.`,
          ],
        },
      ],
      bounds: [
        {
          kind: 'theorem',
          title: 'Tiempo y memoria',
          body: [
            t`Tiempo $O(m\log m)$ y memoria $O(n+m)$.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`La ordenación cuesta $O(m\log m)$. La ordenación cuesta $O(m\log m)$. Con compresión de caminos (aquí, división de caminos) cada búsqueda cuesta $O(\log n)$ amortizado, y hay $2m$ búsquedas: $O(m\log n)$. Como $\log n\le\log m+1$ cuando $m\ge n-1$, este término no supera al de la ordenación, y si $m<n-1$ el grafo no es conexo y el coste sigue siendo $O(m\log m)$ más $O(n)$ de inicialización. Con unión por tamaño bajaría a $O(m\,\alpha(n))$, pero el total seguiría dominado por la ordenación.`,
          ],
        },
      ],
      links: [
        { label: '160D · Edges in MST', url: 'https://codeforces.com/problemset/problem/160/D' },
        { label: '17B · Hierarchy', url: 'https://codeforces.com/problemset/problem/17/B' },
        { label: '1513D · GCD and MST', url: 'https://codeforces.com/problemset/problem/1513/D' },
      ],
    },
  ],
  prim: [
    {
      id: 'prim-cables',
      title: 'Cableado de antenas en una ciudad en cuadrícula',
      statement: [
        t`Hay $n$ antenas en los puntos $(x_i,y_i)$ de una ciudad con calles en cuadrícula, así que un cable entre dos antenas cuesta tanto como su distancia Manhattan, $|x_i-x_j|+|y_i-y_j|$. Se quieren conectar todas las antenas entre sí, directamente o a través de otras, con el menor coste total.`,
      ],
      input: [t`Una línea con $n$ y después $n$ líneas con $x_i$ y $y_i$.`],
      output: [t`El coste total mínimo.`],
      constraints: [
        t`$1\le n\le5000$, $|x_i|,|y_i|\le10^9$.`,
        t`El grafo completo tiene hasta $1{,}25\cdot10^7$ aristas, que no conviene almacenar.`,
      ],
      samples: [
        {
          input: '4\n0 0\n2 1\n5 1\n1 4\n',
          output: '10\n',
          explanation: [
            t`Las distancias entre pares son: $d(0,1)=3$, $d(0,2)=6$, $d(0,3)=5$, $d(1,2)=3$, $d(1,3)=4$, $d(2,3)=7$. Prim empieza en la antena 0 con $\mathrm{best}=[0,3,6,5]$.`,
            t`Primero entra la antena 1 (coste 3), la más barata de unir. Se actualizan las demás: la 2 baja de 6 a $d(1,2)=3$ y la 3 baja de 5 a $d(1,3)=4$. Después entra la 2 (coste 3) y la 3 sigue en 4 porque $d(2,3)=7$ no mejora. Por último entra la 3 (coste 4).`,
            t`El total es $3+3+4=10$, con los cables $0$–$1$, $1$–$2$ y $1$–$3$.`,
          ],
        },
      ],
      idea: [
        {
          kind: 'text',
          body: [
            t`Es un árbol de expansión mínimo sobre un grafo completo. Con hasta 12,5 millones de aristas, Kruskal tendría que generar y ordenar todas. Prim en su versión densa, que mantiene el árbol y para cada vértice fuera la mejor arista hacia él, necesita solo un vector de $n$ elementos y calcula las distancias al vuelo.`,
            t`En cada paso se añade al árbol el vértice exterior con menor $\mathrm{best}$, se suma ese coste y se actualiza $\mathrm{best}$ del resto con la distancia al vértice recién incorporado.`,
          ],
        },
      ],
      code: primCables,
      correctness: [
        {
          kind: 'theorem',
          body: [
            t`El valor impreso es el coste de un árbol de expansión mínimo del grafo completo con distancias Manhattan.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Invariante: tras cada paso, el conjunto $S$ de vértices incorporados y las aristas elegidas forman un árbol contenido en algún árbol de expansión mínimo, y para todo $v\notin S$ se cumple $\mathrm{best}[v]=\min_{u\in S}d(u,v)$. Inicialmente $S=\{0\}$ y $\mathrm{best}[v]=d(0,v)$ tras la primera actualización (el primer paso incorpora 0 con coste 0).`,
            t`El vértice $u$ elegido minimiza $\mathrm{best}$ entre los exteriores, así que la arista que lo une al árbol es de coste mínimo entre las que cruzan el corte $(S,V\setminus S)$. Ninguna arista del árbol cruza ese corte, porque todas tienen ambos extremos en $S$. Por la propiedad de corte (véase el problema de Kruskal), el árbol ampliado sigue contenido en un árbol de expansión mínimo. Tras incorporar $u$, la actualización mantiene la segunda parte del invariante.`,
            t`Como el grafo es completo, siempre hay arista de $S$ a $V\setminus S$ y el proceso ejecuta exactamente $n$ pasos (el primero suma 0). Al final el árbol tiene $n-1$ aristas y está contenido en un árbol de expansión mínimo: es uno de ellos.`,
          ],
        },
      ],
      bounds: [
        {
          kind: 'theorem',
          title: 'Tiempo y memoria',
          body: [
            t`Tiempo $\Theta(n^2)$ y memoria $\Theta(n)$.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Cada uno de los $n$ pasos recorre los $n$ vértices dos veces (buscar el mínimo y actualizar), con coste constante por vértice: $\Theta(n^2)$. Solo se guardan las coordenadas, el vector $\mathrm{best}$ y las marcas. Kruskal, en cambio, necesitaría $\Theta(n^2)$ memoria para las aristas y $O(n^2\log n)$ de tiempo para ordenarlas.`,
            t`La cota $\Theta(n^2)$ es óptima para esta entrada si hay que mirar todos los pares, aunque para distancias en el plano existen algoritmos más rápidos que aprovechan la geometría.`,
          ],
        },
      ],
      links: [
        { label: '1245D · Shichikuji and Power Grid', url: 'https://codeforces.com/problemset/problem/1245/D' },
        { label: '472D · Design Tutorial: Inverse the Problem', url: 'https://codeforces.com/problemset/problem/472/D' },
      ],
    },
  ],
};
