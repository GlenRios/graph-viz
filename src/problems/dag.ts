import type { Problem } from './types';
import kahnSemesters from './cpp/kahn-semesters.cpp?raw';
import topologicalDfsPaths from './cpp/topological-dfs-paths.cpp?raw';
import dagShortestPathsCost from './cpp/dag-shortest-paths-cost.cpp?raw';

const t = String.raw;

export const dagProblems: Record<string, Problem[]> = {
  kahn: [
    {
      id: 'kahn-semesters',
      title: 'Semestres mínimos para terminar la carrera',
      statement: [
        t`Una carrera tiene $n$ asignaturas y $m$ requisitos: «$a$ b» significa que $a$ debe estar aprobada antes de cursar $b$ (en un semestre anterior). En cada semestre se puede cursar cualquier cantidad de asignaturas cuyos requisitos ya estén aprobados. ¿Cuál es el menor número de semestres para cursarlas todas? Si los requisitos son circulares y es imposible, imprime $-1$.`,
      ],
      input: [t`Una línea con $n$ y $m$, y después $m$ líneas con $a$ y $b$.`],
      output: [t`El número mínimo de semestres, o $-1$ si no es posible.`],
      constraints: [t`$1\le n\le10^5$, $0\le m\le2\cdot10^5$.`],
      samples: [
        {
          input: '6 6\n1 3\n2 3\n3 4\n3 5\n4 6\n5 6\n',
          output: '4\n',
          explanation: [
            t`Sin requisitos pendientes empiezan la 1 y la 2: primer semestre. Al aprobarlas, el grado de entrada de la 3 baja a cero: segundo semestre. Al cursar la 3 se liberan la 4 y la 5: tercer semestre. Con ambas aprobadas se libera la 6: cuarto semestre.`,
            t`Respuesta: 4. Ese número coincide con la longitud (en asignaturas) del camino más largo, por ejemplo $1\to3\to4\to6$.`,
          ],
        },
        {
          input: '3 3\n1 2\n2 3\n3 2\n',
          output: '-1\n',
          explanation: [
            t`Solo la 1 empieza sin requisitos. Al cursarla, la 2 sigue esperando a la 3 y la 3 a la 2: no se libera nada y quedan 2 asignaturas sin cursar. Hay un ciclo, la respuesta es $-1$.`,
          ],
        },
      ],
      idea: [
        {
          kind: 'text',
          body: [
            t`El algoritmo de Kahn por capas encaja exactamente: cada capa es un semestre. Se cursan a la vez todas las asignaturas con grado de entrada cero; al aprobarlas, se descuenta una unidad al grado de cada sucesora, y las que llegan a cero forman la capa siguiente.`,
            t`Si al terminar se han cursado menos de $n$ asignaturas, las restantes tienen siempre algún requisito pendiente: contienen un ciclo y es imposible.`,
          ],
        },
      ],
      code: kahnSemesters,
      correctness: [
        {
          kind: 'lemma',
          body: [
            t`La asignatura $v$ se cursa en la capa $\ell(v)=1+\max_{u\to v}\ell(u)$ (con $\ell=1$ si no tiene requisitos), es decir, la longitud en vértices del camino más largo que termina en $v$.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Por inducción sobre las capas. $v$ entra en la capa $k+1$ cuando su último requisito sale, en la capa $k$: su grado de entrada llega a cero justo cuando se procesa la última predecesora, la de mayor capa. Luego $\ell(v)=1+\max\ell(u)$.`,
          ],
        },
        {
          kind: 'theorem',
          body: [
            t`Si el grafo es acíclico, el mínimo de semestres es la longitud del camino más largo, que es el número de capas. Si tiene un ciclo, es imposible y el programa imprime $-1$.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Cota inferior: las asignaturas de un camino $v_1\to\dots\to v_k$ deben cursarse en semestres estrictamente crecientes, luego hacen falta $k$ semestres. Cota superior: la asignación por capas es válida, porque cada requisito de una asignatura está en una capa anterior (lema), y usa tantos semestres como la capa más alta, que es $\max_v\ell(v)$ = longitud del camino más largo.`,
            t`Si el grafo es acíclico, el proceso procesa todos los vértices: un grafo acíclico no vacío siempre tiene un vértice sin entradas (si no, retrocediendo por aristas entrantes se repetiría un vértice y habría ciclo), y quitar vértices mantiene la aciclicidad. Si hay un ciclo, ninguno de sus vértices llega nunca a grado cero, porque cada uno conserva el arco entrante de su predecesor en el ciclo hasta que este se procese; por tanto se procesan menos de $n$ y se imprime $-1$.`,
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
            t`Cada vértice entra una vez en alguna capa y cada arista se descuenta una vez al procesar su origen; las capas suman en total $n$ elementos.`,
          ],
        },
      ],
      links: [
        { label: '510C · Fox and Names', url: 'https://codeforces.com/problemset/problem/510/C' },
        { label: '919D · Substring', url: 'https://codeforces.com/contest/919/problem/D' },
        { label: '1385E · Directing Edges', url: 'https://codeforces.com/contest/1385/problem/E' },
      ],
    },
  ],
  'topological-dfs': [
    {
      id: 'topological-dfs-paths',
      title: 'Cuántos caminos de la primera a la última ciudad',
      statement: [
        t`Hay $n$ ciudades y $m$ vuelos de un solo sentido; se garantiza que no hay ciclos, aunque los números de las ciudades no siguen ningún orden especial. ¿De cuántas formas distintas se puede ir de la ciudad $1$ a la ciudad $n$? Dos formas son distintas si usan un vuelo distinto en algún punto. Imprime el resultado módulo $10^9+7$.`,
      ],
      input: [t`Una línea con $n$ y $m$, y después $m$ líneas con $u$ y $v$: un vuelo de $u$ a $v$. Puede haber vuelos repetidos, que cuentan por separado.`],
      output: [t`El número de caminos de $1$ a $n$ módulo $10^9+7$.`],
      constraints: [
        t`$2\le n\le10^5$, $0\le m\le2\cdot10^5$. El grafo es acíclico.`,
        t`La DFS recursiva llega a profundidad $n$.`,
      ],
      samples: [
        {
          input: '5 7\n1 4\n1 2\n4 3\n2 3\n4 2\n3 5\n2 5\n',
          output: '5\n',
          explanation: [
            t`La DFS desde el 1 sigue 4, luego 3 y 5 (el 5 no tiene salidas) y vuelve; después 2, que ya llega a 3 y 5 visitados. Los vértices se anotan al terminar: $5,3,2,4,1$. Invertido, el orden topológico es $[1,4,2,3,5]$: todas las aristas van de izquierda a derecha.`,
            t`Se recorre en ese orden: $\mathrm{ways}[1]=1$. Al procesar el 1 se suman a 4 y 2: $\mathrm{ways}[4]=1$, $\mathrm{ways}[2]=1$. El 4 aporta a 3 y a 2: $\mathrm{ways}[3]=1$, $\mathrm{ways}[2]=2$. El 2, ya con sus dos caminos, aporta a 3 y a 5: $\mathrm{ways}[3]=3$, $\mathrm{ways}[5]=2$. El 3 aporta a 5: $\mathrm{ways}[5]=2+3=5$.`,
            t`Respuesta: 5.`,
          ],
        },
      ],
      idea: [
        {
          kind: 'text',
          body: [
            t`El número de caminos hasta $v$ es la suma de los de sus predecesores, pero solo se puede sumar cuando ya están completos. El orden topológico lo garantiza: se obtiene con una DFS que anota cada vértice al terminar (después de todos sus sucesores) y se invierte.`,
            t`Se recorre ese orden propagando $\mathrm{ways}[v]$ a los sucesores. Cuando llega el turno de $v$ ya se han procesado todos sus predecesores, luego $\mathrm{ways}[v]$ está completo.`,
          ],
        },
      ],
      code: topologicalDfsPaths,
      correctness: [
        {
          kind: 'lemma',
          title: 'La salida invertida es un orden topológico',
          body: [
            t`En un grafo acíclico, para cada arista $u\to v$ el vértice $v$ termina (sale de la DFS) antes que $u$.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Se considera el momento en que la DFS examina $u\to v$. Si $v$ no ha sido visitado, se visita desde $u$ y termina antes de que termine $u$. Si $v$ ya está terminado, termina antes por definición. Si $v$ está abierto (en la pila), $u$ sería un descendiente de $v$ y $v\leadsto u\to v$ formaría un ciclo, imposible. Así $v$ siempre sale antes que $u$, y al invertir queda $u$ antes que $v$.`,
          ],
        },
        {
          kind: 'theorem',
          body: [
            t`Al procesar $v$ en el orden topológico, $\mathrm{ways}[v]$ vale el número de caminos de $1$ a $v$ módulo $10^9+7$, y por tanto se imprime $\mathrm{ways}[n]$.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Por inducción en el orden. Todo camino de 1 a $v$ (con $v\ne1$) termina en una arista $u\to v$ precedida de un camino de 1 a $u$, y $u$ va antes que $v$ en el orden; esa descomposición es única, así que $\#(1\leadsto v)=\sum_{u\to v}\#(1\leadsto u)$, contando cada arista repetida por separado. Cuando se procesa cada $u$, su valor ya es definitivo (inducción) y se suma a cada sucesor, de modo que al llegar a $v$ ha recibido la contribución de todos sus predecesores. Para $v=1$, el camino vacío da $\mathrm{ways}[1]=1$; ninguna arista llega a 1 desde un vértice alcanzable desde 1, por la aciclicidad.`,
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
            t`La DFS visita cada vértice y arista una vez; el recorrido en orden topológico examina cada arista una vez con una suma y un módulo. Los valores caben en 64 bits porque se reducen módulo $10^9+7$ tras cada suma.`,
          ],
        },
      ],
      links: [
        { label: '510C · Fox and Names', url: 'https://codeforces.com/problemset/problem/510/C' },
        { label: '1385E · Directing Edges', url: 'https://codeforces.com/contest/1385/problem/E' },
        { label: '919D · Substring', url: 'https://codeforces.com/contest/919/problem/D' },
      ],
    },
  ],
  'dag-shortest-paths': [
    {
      id: 'dag-shortest-paths-cost',
      title: 'Ruta de coste mínimo con subvenciones',
      statement: [
        t`Una red de $n$ puntos de entrega tiene $m$ trayectos dirigidos; ningún trayecto vuelve atrás (no hay ciclos). Cada trayecto tiene un coste, que puede ser negativo si hay una subvención. ¿Cuál es el menor coste total para ir del punto $1$ al punto $n$? Si no hay ruta, imprime unreachable.`,
      ],
      input: [t`Una línea con $n$ y $m$, y después $m$ líneas con $u$, $v$ y $w$: un trayecto de $u$ a $v$ de coste $w$.`],
      output: [t`El coste mínimo, o unreachable.`],
      constraints: [
        t`$2\le n\le10^5$, $0\le m\le2\cdot10^5$, $|w|\le10^9$. El grafo es acíclico.`,
        t`Las distancias llegan a $10^{14}$ en valor absoluto: hacen falta 64 bits.`,
      ],
      samples: [
        {
          input: '5 6\n1 2 4\n1 3 2\n3 2 -3\n2 4 5\n3 4 8\n4 5 -1\n',
          output: '3\n',
          explanation: [
            t`El orden topológico por Kahn es $1,3,2,4,5$. Se parte de $\mathrm{dist}[1]=0$.`,
            t`Al procesar el 1: $\mathrm{dist}[2]=4$ y $\mathrm{dist}[3]=2$. Al procesar el 3: $\mathrm{dist}[2]=\min(4,\,2-3)=-1$ y $\mathrm{dist}[4]=10$. Al procesar el 2, ya con su valor final: $\mathrm{dist}[4]=\min(10,\,-1+5)=4$. Al procesar el 4: $\mathrm{dist}[5]=4-1=3$.`,
            t`Respuesta: 3, por $1\to3\to2\to4\to5$. Si se hubiera procesado el 2 antes que el 3, habría propagado el valor provisional 4 y se obtendría un coste peor.`,
          ],
        },
      ],
      idea: [
        {
          kind: 'text',
          body: [
            t`Dijkstra no sirve con costes negativos y Bellman–Ford es más lento de lo necesario. En un grafo acíclico basta ordenar los vértices topológicamente y relajar las aristas salientes de cada vértice una sola vez, en ese orden.`,
            t`Cuando llega el turno de $v$, todas las aristas que entran en él ya se relajaron (sus orígenes iban antes), así que $\mathrm{dist}[v]$ es definitivo y puede propagarse.`,
          ],
        },
      ],
      code: dagShortestPathsCost,
      correctness: [
        {
          kind: 'theorem',
          body: [
            t`Tras relajar las aristas salientes de cada vértice en orden topológico, $\mathrm{dist}[v]$ es la distancia mínima de $1$ a $v$ (o infinito si no es alcanzable), aunque haya aristas negativas.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Por inducción en el orden. Sea $v$ procesado en su turno y supongamos cierto el resultado para todos los anteriores. Un camino mínimo de $1$ a $v$ termina en una arista $u\to v$, y $u$ precede a $v$ en el orden. Su prefijo hasta $u$ es un camino mínimo a $u$ (subestructura óptima, que no depende del signo de los pesos al no haber ciclos). Al procesar $u$, su distancia ya era definitiva por hipótesis y se relajó $u\to v$, de modo que $\mathrm{dist}[v]\le d(u)+w(u,v)=d(v)$. Además $\mathrm{dist}[v]$ nunca baja del valor real porque corresponde siempre a un camino existente. Luego es exacto.`,
            t`Los vértices no alcanzables desde 1 conservan infinito, y se omiten para no sumar sobre el valor centinela.`,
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
            t`Kahn recorre cada vértice y arista una vez y la pasada de relajación otra vez. Es más rápido que Dijkstra ($O(m\log n)$) y que Bellman–Ford ($O(nm)$), y es válido con pesos negativos, que Dijkstra no admite.`,
          ],
        },
      ],
      links: [
        { label: '919D · Substring', url: 'https://codeforces.com/contest/919/problem/D' },
      ],
    },
  ],
};
