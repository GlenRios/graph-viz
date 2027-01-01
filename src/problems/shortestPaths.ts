import type { Problem } from './types';
import dijkstraRoute from './cpp/dijkstra-route.cpp?raw';
import bellmanFordScore from './cpp/bellman-ford-score.cpp?raw';
import floydWarshallCity from './cpp/floyd-warshall-city.cpp?raw';

const t = String.raw;

export const shortestPathProblems: Record<string, Problem[]> = {
  dijkstra: [
    {
      id: 'dijkstra-route',
      title: 'El mensajero: tiempo mínimo de entrega',
      statement: [
        t`Un mensajero sale del almacén, que es la ciudad 1, y debe llegar a la ciudad $n$. Hay $m$ carreteras bidireccionales y cada una tarda un tiempo $w$ en recorrerse. ¿Cuál es el menor tiempo total posible?`,
      ],
      input: [
        t`Una línea con $n$ y $m$, y después $m$ líneas con $u$, $v$ y $w$: una carretera entre $u$ y $v$ de duración $w$. Puede haber carreteras repetidas.`,
      ],
      output: [t`El tiempo mínimo, o -1 si no se puede llegar a la ciudad $n$.`],
      constraints: [
        t`$1\le n\le 10^5$, $0\le m\le 2\cdot10^5$.`,
        t`$1\le w\le 10^9$. Las distancias pueden llegar a $10^{14}$: hacen falta enteros de 64 bits.`,
      ],
      samples: [
        {
          input: '5 6\n1 2 4\n1 3 1\n3 2 2\n2 4 5\n3 4 8\n4 5 3\n',
          output: '11\n',
          explanation: [
            t`Se parte de la distancia 0 en la ciudad 1. Al extraerla se relajan sus dos carreteras: la ciudad 2 queda a 4 y la 3 a 1.`,
            t`Se extrae ahora la ciudad 3 (distancia 1, la menor de la cola). Por ella se mejora la ciudad 2, que baja de 4 a 3, y se descubre la ciudad 4 a 9. La entrada antigua $(4,2)$ sigue en la cola pero ya está obsoleta.`,
            t`Se extrae $(3,2)$. La ciudad 2 mejora a la 4: $3+5=8<9$. Se extrae $(4,2)$, obsoleta, y se descarta porque $4>3=\mathrm{dist}[2]$. Se extrae $(8,4)$, que fija la ciudad 4 en 8 y descubre la 5 a $8+3=11$. Las entradas $(9,4)$ y $(11,5)$ quedan al final: la primera se descarta por obsoleta y la segunda fija la ciudad 5. La respuesta es 11, con el camino $1\to3\to2\to4\to5$.`,
          ],
        },
      ],
      idea: [
        {
          kind: 'text',
          body: [
            t`Las ciudades son los vértices, las carreteras son aristas no dirigidas con peso $w>0$ y la respuesta es la distancia de 1 a $n$. Con pesos no negativos, Dijkstra calcula todas las distancias desde 1.`,
            t`Se usa una cola de prioridad con pares (distancia, ciudad). Cuando una distancia mejora, se inserta un par nuevo sin borrar el anterior; al extraer un par cuya distancia es mayor que la guardada, se sabe que está obsoleto y se ignora. Así no hace falta una operación de disminuir clave.`,
          ],
        },
      ],
      code: dijkstraRoute,
      correctness: [
        {
          kind: 'theorem',
          body: [
            t`Sea $\delta(v)$ la distancia mínima de la ciudad 1 a $v$. Cuando el programa extrae un par $(d,u)$ no obsoleto, se cumple $d=\mathrm{dist}[u]=\delta(u)$. Al terminar, $\mathrm{dist}[v]=\delta(v)$ para todo $v$ (con infinito si es inalcanzable).`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Primero, $\mathrm{dist}[v]$ siempre es el tiempo de algún recorrido real de 1 a $v$, así que $\mathrm{dist}[v]\ge\delta(v)$. Además, para cada ciudad con distancia finita todavía no cerrada, la cola contiene el par $(\mathrm{dist}[v],v)$, porque se inserta cada vez que la distancia mejora.`,
            t`Llamemos cerrada a una ciudad cuyo par no obsoleto ya se extrajo. Supongamos que alguna ciudad se cierra con $\mathrm{dist}[u]>\delta(u)$ y sea $u$ la primera en hacerlo. Tomemos un camino mínimo $1=p_0,p_1,\dots,p_r=u$ y sea $y=p_j$ la primera ciudad del camino que no estaba cerrada en ese momento ($j\ge1$ porque 1 se cierra con distancia 0 correcta). Su predecesora $x=p_{j-1}$ estaba cerrada, con $\mathrm{dist}[x]=\delta(x)$ por la elección de $u$, y al cerrarse relajó la arista $xy$, luego $\mathrm{dist}[y]\le\delta(x)+w(x,y)=\delta(y)$ (el prefijo de un camino mínimo es mínimo). Como los pesos no son negativos, $\delta(y)\le\delta(u)$. Encadenando, $\mathrm{dist}[y]\le\delta(y)\le\delta(u)<\mathrm{dist}[u]$.`,
            t`Pero entonces el par de $y$ en la cola es estrictamente menor que el de $u$, y $u$ no habría sido extraída antes que $y$: contradicción. Aquí se usa que los pesos son no negativos.`,
            t`Al terminar, la cola está vacía. Si $\delta(v)<\infty$, un camino mínimo hasta $v$ pasa por ciudades alcanzables, todas se cierran por el mismo argumento de inducción sobre el camino, y $\mathrm{dist}[v]=\delta(v)$. Si $v$ es inalcanzable, nunca recibe distancia finita, porque cada valor finito exhibe un camino.`,
          ],
        },
      ],
      bounds: [
        {
          kind: 'theorem',
          title: 'Tiempo y memoria',
          body: [
            t`Tiempo $O((n+m)\log m)=O(m\log n)$ si $m\ge n-1$, y memoria $O(n+m)$.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Cada ciudad cerrada recorre su lista de adyacencia una sola vez: una ciudad con varias entradas obsoletas solo expande la primera que se extrae, porque las demás cumplen $d>\mathrm{dist}[u]$. Así, cada arista dirigida (hay $2m$) se relaja a lo sumo una vez y la cola recibe a lo sumo $2m+1$ inserciones. Cada inserción o extracción cuesta $O(\log m)$, de donde el tiempo total es $O((n+m)\log m)$. Como $m\le n^2$, $\log m\le2\log n$, y la cota queda en $O(m\log n)$. La cola alberga a lo sumo $2m+1$ pares, y las listas de adyacencia ocupan $O(n+m)$.`,
          ],
        },
      ],
      links: [
        { label: '20C · Dijkstra?', url: 'https://codeforces.com/problemset/problem/20/C' },
        { label: '464E · The Classic Problem', url: 'https://codeforces.com/problemset/problem/464/E' },
      ],
    },
  ],
  'bellman-ford': [
    {
      id: 'bellman-ford-score',
      title: 'Ofertas y recargos: coste mínimo con ciclos negativos',
      statement: [
        t`Una red de rutas dirigidas asigna a cada trayecto un coste entero que puede ser negativo (una subvención). Se quiere ir de la ciudad 1 a la ciudad $n$ pagando lo menos posible. Si existe un ciclo de coste total negativo al que se puede llegar desde la ciudad 1 y desde el cual se puede alcanzar $n$, el coste no tiene mínimo, porque basta repetir el ciclo.`,
      ],
      input: [
        t`Una línea con $n$ y $m$, y después $m$ líneas con $u$, $v$ y $w$: un trayecto dirigido de $u$ a $v$ con coste $w$.`,
      ],
      output: [
        t`El coste mínimo si existe; -inf si se puede abaratar sin límite; unreachable si no hay camino de 1 a $n$.`,
      ],
      constraints: [
        t`$1\le n\le 2500$, $0\le m\le 5000$.`,
        t`$|w|\le10^9$. No hay desbordamiento con 64 bits: cada relajación alarga en una arista un recorrido real, por lo que $|\mathrm{dist}|\le n\,m\cdot10^9\approx1{,}25\cdot10^{16}$.`,
      ],
      samples: [
        {
          input: '4 4\n2 4 3\n1 2 5\n3 2 -4\n1 3 2\n',
          output: '1\n',
          explanation: [
            t`Las aristas se recorren siempre en el orden de la entrada. En la pasada 1: la arista $2\to4$ no se puede usar todavía (la ciudad 2 aún tiene distancia infinita); $1\to2$ da $\mathrm{dist}[2]=5$; $3\to2$ tampoco (la 3 es infinita); $1\to3$ da $\mathrm{dist}[3]=2$.`,
            t`En la pasada 2: $2\to4$ da $\mathrm{dist}[4]=5+3=8$; $3\to2$ mejora la ciudad 2 a $2-4=-2$. En la pasada 3: $2\to4$ mejora la ciudad 4 a $-2+3=1$. Con $n-1=3$ pasadas hechas, se comprueba si alguna arista aún se puede relajar: ninguna. La respuesta es 1, con el camino $1\to3\to2\to4$ de coste $2-4+3$.`,
            t`Este ejemplo muestra por qué hacen falta varias pasadas: el camino mínimo tiene 3 aristas y el orden de la lista es el peor posible, de modo que cada pasada avanza una arista.`,
          ],
        },
        {
          input: '4 4\n1 2 1\n2 3 -2\n3 2 1\n3 4 5\n',
          output: '-inf\n',
          explanation: [
            t`El ciclo $2\to3\to2$ cuesta $-2+1=-1<0$, y se llega a él desde 1 y se sale hacia la ciudad 4. En cada pasada las distancias de 2, 3 y 4 siguen bajando. Tras $n-1=3$ pasadas queda $\mathrm{dist}=[0,-2,-3,2]$ (ciudades 1 a 4).`,
            t`La arista $2\to3$ todavía se puede relajar ($-2-2=-4<-3$): su extremo, la ciudad 3, queda marcado como afectado. Desde 3 se alcanzan 2 y 4, que se marcan en la búsqueda siguiente. Como la ciudad 4 está afectada, la respuesta es -inf.`,
          ],
        },
      ],
      idea: [
        {
          kind: 'text',
          body: [
            t`Dijkstra no sirve con pesos negativos. Bellman–Ford relaja todas las aristas $n-1$ veces, y eso basta para fijar las distancias de las ciudades que no dependen de ningún ciclo negativo, porque sus caminos mínimos tienen a lo sumo $n-1$ aristas.`,
            t`Para detectar los ciclos negativos, tras las $n-1$ pasadas se examina cada arista que todavía se puede relajar: su extremo final está afectado por un ciclo negativo. Después se propaga esa marca a todo lo alcanzable desde él con un recorrido, porque si se puede abaratar el camino hasta una ciudad, también se puede abaratar hasta todas las que se alcanzan desde ella.`,
          ],
        },
        {
          kind: 'definition',
          body: [
            t`Una ciudad $v$ está afectada si es alcanzable desde un vértice de un ciclo de peso negativo que a su vez es alcanzable desde la ciudad 1.`,
          ],
        },
      ],
      code: bellmanFordScore,
      correctness: [
        {
          kind: 'lemma',
          title: 'Hechos sobre el coste mínimo',
          body: [
            t`(a) Si $v$ es alcanzable desde 1 y está afectada, no hay coste mínimo: $\delta(v)=-\infty$. (b) Si $v$ es alcanzable y no está afectada, existe un camino mínimo simple, con a lo sumo $n-1$ aristas, y $\delta(v)$ es finito.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`(a) Se llega al ciclo negativo, se le da $k$ vueltas y se continúa hasta $v$: el coste es $c-k\,|C|$ con $|C|>0$, que tiende a $-\infty$. (b) Todo recorrido de 1 a $v$ que repite un vértice contiene un ciclo; ese ciclo es alcanzable desde 1 y $v$ es alcanzable desde él, así que, al no estar $v$ afectada, el ciclo no es negativo y se puede suprimir sin aumentar el coste. Repitiendo, el mínimo se alcanza en un camino simple.`,
          ],
        },
        {
          kind: 'lemma',
          title: 'Invariantes de las pasadas',
          body: [
            t`(i) En todo momento $\mathrm{dist}[v]$, si es finita, es el coste de algún recorrido de 1 a $v$; en particular $\mathrm{dist}[v]\ge\delta(v)$. (ii) Tras la pasada $k$, $\mathrm{dist}[v]\le w(P)$ para todo camino $P$ de 1 a $v$ con a lo sumo $k$ aristas.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`(i) Inicialmente solo 1 tiene distancia finita y vale 0. Una relajación asigna $\mathrm{dist}[u]+w$, que es el coste del recorrido de $u$ extendido con la arista. (ii) Para $k=0$, es cierto con el único camino sin aristas. Si $P=(p_0,\dots,p_k)$ y por hipótesis $\mathrm{dist}[p_{k-1}]\le w(p_0..p_{k-1})$ tras la pasada $k-1$, durante la pasada $k$ se examina la arista $p_{k-1}p_k$ y, tras ella, $\mathrm{dist}[p_k]\le\mathrm{dist}[p_{k-1}]+w\le w(P)$. Las distancias solo bajan.`,
          ],
        },
        {
          kind: 'theorem',
          body: [
            t`El programa responde correctamente. Si $n$ no es alcanzable, imprime unreachable; si lo es y está afectada, -inf; si lo es y no está afectada, $\delta(n)$.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Las distancias finitas coinciden con la alcanzabilidad desde 1 (por (i) y por (ii) con caminos simples). Sea $v$ alcanzable y no afectada. Por (b), $\delta(v)$ lo alcanza un camino con a lo sumo $n-1$ aristas, y por (ii) tras $n-1$ pasadas $\mathrm{dist}[v]\le\delta(v)$; por (i), $\mathrm{dist}[v]=\delta(v)$.`,
            t`Marcado: (1) Todo vértice marcado inicialmente (extremo $v$ de una arista $uv$ con $\mathrm{dist}[u]$ finita y $\mathrm{dist}[u]+w<\mathrm{dist}[v]$) está afectado. En efecto, si $v$ no lo estuviera, $u$ tampoco lo estaría (si lo estuviera, $v$, que se alcanza desde $u$, también), así que $\mathrm{dist}[u]=\delta(u)$ y $\mathrm{dist}[v]=\delta(v)\le\delta(u)+w$ por lo anterior, y la arista no se podría relajar. (2) Todo vértice afectado es alcanzable desde un vértice marcado inicialmente. Sea $C$ un ciclo negativo alcanzable desde 1 del que $v$ es alcanzable. Todas las distancias de $C$ son finitas. Si ninguna arista $ab$ de $C$ se pudiera relajar tras las $n-1$ pasadas, se tendría $\mathrm{dist}[b]\le\mathrm{dist}[a]+w(a,b)$ en todas, y sumando a lo largo de $C$ quedaría $0\le w(C)<0$. Luego alguna arista $ab$ de $C$ se puede relajar: $b$ se marca y $v$ es alcanzable desde $b$.`,
            t`Con (1) y (2), el recorrido posterior marca exactamente los vértices afectados, y la salida es la anunciada.`,
          ],
        },
      ],
      bounds: [
        {
          kind: 'theorem',
          title: 'Tiempo y memoria',
          body: [
            t`Tiempo $O(nm)$ y memoria $O(n+m)$.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Hay a lo sumo $n-1$ pasadas de $m$ aristas, la comprobación final cuesta $O(m)$ y el recorrido de propagación $O(n+m)$. La salida anticipada cuando una pasada no cambia nada no modifica la cota del peor caso: un camino de $n-1$ aristas con las aristas dadas en orden inverso exige las $n-1$ pasadas.`,
          ],
        },
      ],
      links: [
        { label: '1450E · Capitalism', url: 'https://codeforces.com/problemset/problem/1450/E' },
      ],
    },
  ],
  'floyd-warshall': [
    {
      id: 'floyd-warshall-city',
      title: 'La ciudad más aislada',
      statement: [
        t`Hay $n$ ciudades y $m$ carreteras bidireccionales con longitud. Dado un umbral $T$, el vecindario de una ciudad es el conjunto de las otras ciudades a distancia (por carretera) a lo sumo $T$. Se busca la ciudad con el vecindario más pequeño; si hay empate, la de mayor índice.`,
      ],
      input: [
        t`Una línea con $n$, $m$ y $T$, y después $m$ líneas con $u$, $v$ y $w$. Puede haber carreteras repetidas entre el mismo par.`,
      ],
      output: [t`El índice de la ciudad buscada.`],
      constraints: [
        t`$1\le n\le 400$, $0\le m\le 10^5$.`,
        t`$1\le w\le10^6$, $1\le T\le10^9$.`,
      ],
      samples: [
        {
          input: '4 4 4\n1 2 3\n2 3 1\n3 4 2\n1 4 9\n',
          output: '4\n',
          explanation: [
            t`Con Floyd–Warshall se calculan todas las distancias. La carretera directa $1$–$4$ mide 9, pero el camino $1\to2\to3\to4$ mide $3+1+2=6$, así que $d(1,4)=6$. La matriz final es:`,
            t`$$\begin{array}{c|cccc} & 1&2&3&4\\\hline 1&0&3&4&6\\2&3&0&1&3\\3&4&1&0&2\\4&6&3&2&0\end{array}$$`,
            t`Con $T=4$, los vecindarios son: ciudad 1, $\{2,3\}$ (la 4 está a 6); ciudad 2, $\{1,3,4\}$; ciudad 3, $\{1,2,4\}$; ciudad 4, $\{2,3\}$ (la 1 está a 6). El mínimo, 2, se alcanza en las ciudades 1 y 4. Gana la de mayor índice: 4.`,
          ],
        },
      ],
      idea: [
        {
          kind: 'text',
          body: [
            t`Hay que comparar a todas las ciudades entre sí, así que conviene calcular todas las distancias a la vez: Floyd–Warshall con $n\le400$ cuesta $n^3\approx6{,}4\cdot10^7$ operaciones. Después se cuenta, para cada ciudad, cuántas otras caen dentro del umbral, y se elige la de menor cuenta recorriendo los índices de menor a mayor con la condición menor o igual, de modo que en un empate gane el índice más alto.`,
            t`Las carreteras repetidas se resuelven quedándose con la menor. Como infinito se usa un valor que permite sumar dos infinitos sin desbordar.`,
          ],
        },
      ],
      code: floydWarshallCity,
      correctness: [
        {
          kind: 'lemma',
          title: 'Invariante de Floyd–Warshall',
          body: [
            t`Tras terminar el paso $k$, $d[i][j]$ es el peso mínimo de un camino de $i$ a $j$ cuyos vértices intermedios pertenecen a $\{1,\dots,k\}$ (infinito si no existe).`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Para $k=0$ no hay intermedios: es el peso de la mejor arista directa, $0$ si $i=j$. Supongamos cierto el invariante tras el paso $k-1$. Un camino mínimo $P$ de $i$ a $j$ con intermedios en $\{1..k\}$ no pasa por $k$, y entonces ya es mínimo con intermedios en $\{1..k-1\}$, o pasa por $k$ una sola vez (si repitiera $k$ habría un ciclo de peso positivo que se puede quitar), y se parte en un camino de $i$ a $k$ y otro de $k$ a $j$, ambos con intermedios en $\{1..k-1\}$. Luego el mínimo es $\min(d[i][j],\,d[i][k]+d[k][j])$, que es lo que calcula el paso.`,
            t`Hacerlo sobre la misma matriz es seguro, porque durante el paso $k$ las entradas $d[i][k]$ y $d[k][j]$ no cambian: $d[k][k]=0$ y los pesos son positivos, de modo que $d[i][k]+d[k][k]=d[i][k]$ no mejora.`,
          ],
        },
        {
          kind: 'theorem',
          body: [
            t`El programa imprime la ciudad con el vecindario más pequeño, y en caso de empate la de mayor índice.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Tras el paso $n$ los intermedios pueden ser cualquiera, así que $d[i][j]$ es la distancia real. El valor $\mathrm{count}$ de la ciudad $i$ es exactamente el tamaño de su vecindario. Se recorre $i=1,\dots,n$ y se actualiza el mejor cuando $\mathrm{count}\le\mathrm{bestCount}$: al terminar, $\mathrm{bestCount}$ es el mínimo de los tamaños y $\mathrm{best}$ es el último $i$ que lo alcanzó, es decir, el mayor índice entre los empatados. Con infinito igual a $\mathrm{LLONG\_MAX}/4$ la suma de dos infinitos no desborda, y un infinito no puede quedar por debajo de $T$ porque $T\le10^9$.`,
          ],
        },
      ],
      bounds: [
        {
          kind: 'theorem',
          title: 'Tiempo y memoria',
          body: [
            t`Tiempo $\Theta(n^3+m)$ y memoria $\Theta(n^2)$.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Los tres bucles anidados ejecutan exactamente $n^3$ comparaciones, leer las carreteras cuesta $O(m)$ y contar los vecindarios, $O(n^2)$. La matriz de distancias ocupa $n^2$ enteros de 64 bits (unos 1,3 MB para $n=400$).`,
            t`Una alternativa es ejecutar Dijkstra desde cada ciudad, con coste $O(n\,m\log n)$; como el grafo puede ser denso ($m\approx n^2$) no mejora a Floyd–Warshall en el peor caso, que además es más corto de escribir.`,
          ],
        },
      ],
      links: [
        { label: '295B · Greg and Graph', url: 'https://codeforces.com/problemset/problem/295/B' },
        { label: '25C · Roads in Berland', url: 'https://codeforces.com/problemset/problem/25/C' },
        { label: '33B · String Problem', url: 'https://codeforces.com/problemset/problem/33/B' },
        { label: '21D · Traveling Graph', url: 'https://codeforces.com/problemset/problem/21/D' },
      ],
    },
  ],
};
