import type { Problem } from './types';
import tarjanRumor from './cpp/tarjan-rumor.cpp?raw';
import kosarajuCapitals from './cpp/kosaraju-capitals.cpp?raw';
import twoSatShifts from './cpp/two-sat-shifts.cpp?raw';

const t = String.raw;

export const sccProblems: Record<string, Problem[]> = {
  tarjan: [
    {
      id: 'tarjan-rumor',
      title: 'Cuántos deben conocer el rumor',
      statement: [
        t`En una red social de $n$ personas, la persona $u$ reenvía todo lo que sabe a la persona $v$ si hay una relación dirigida $u\to v$. Se quiere que un rumor llegue a todo el mundo. ¿A cuántas personas, como mínimo, hay que contárselo directamente al empezar?`,
      ],
      input: [t`Una línea con $n$ y $m$, y después $m$ líneas con $u$ y $v$: $u$ reenvía a $v$.`],
      output: [t`El número mínimo de personas a las que hay que informar.`],
      constraints: [
        t`$1\le n\le10^5$, $0\le m\le2\cdot10^5$.`,
        t`La DFS recursiva llega a profundidad $n$; con una pila pequeña habría que hacerla iterativa.`,
      ],
      samples: [
        {
          input: '8 10\n1 2\n2 3\n3 1\n3 4\n4 5\n5 4\n6 7\n7 6\n6 4\n8 7\n',
          output: '2\n',
          explanation: [
            t`Las componentes fuertemente conexas son $\{1,2,3\}$, $\{4,5\}$, $\{6,7\}$ y $\{8\}$. Tarjan las numera al cerrarlas: primero $\{4,5\}$, luego $\{1,2,3\}$, luego $\{6,7\}$ y por último $\{8\}$.`,
            t`Las aristas entre componentes son $3\to4$ (de $\{1,2,3\}$ a $\{4,5\}$), $6\to4$ (de $\{6,7\}$ a $\{4,5\}$) y $8\to7$ (de $\{8\}$ a $\{6,7\}$). Reciben aristas de otras las componentes $\{4,5\}$ y $\{6,7\}$.`,
            t`Quedan sin entradas $\{1,2,3\}$ y $\{8\}$, así que hay que informar a una persona de cada una (por ejemplo a la 1 y a la 8): el rumor llega a $\{1,2,3\}$, de ahí a $\{4,5\}$, y de $\{8\}$ a $\{6,7\}$. Respuesta: 2.`,
          ],
        },
      ],
      idea: [
        {
          kind: 'text',
          body: [
            t`Dentro de una componente fuertemente conexa todos se alcanzan entre sí, así que informar a uno equivale a informar a toda la componente. Al contraer las componentes queda un grafo acíclico; el rumor debe empezar en todas las componentes sin aristas entrantes (nadie más puede enviárselo) y, con eso, llega a todas las demás.`,
            t`Tarjan calcula las componentes en una sola DFS con la pila de vértices y $\mathrm{low}$; luego se marcan las componentes que reciben alguna arista desde otra y se cuentan las que no.`,
          ],
        },
      ],
      code: tarjanRumor,
      correctness: [
        {
          kind: 'lemma',
          title: 'Corrección de Tarjan',
          body: [
            t`Un vértice $v$ cumple $\mathrm{low}[v]=\mathrm{tin}[v]$ si y solo si es la raíz de una componente fuertemente conexa, y en ese momento los vértices de la pila por encima de $v$ (incluido él) son exactamente esa componente.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Los vértices de la pila son los visitados aún sin asignar a una componente. $\mathrm{low}[v]$ es el menor $\mathrm{tin}$ alcanzable desde el subárbol de $v$ pasando por un solo arco hacia un vértice que sigue en la pila. Si $\mathrm{low}[v]<\mathrm{tin}[v]$, desde $v$ se llega a un vértice $x$ de la pila con $\mathrm{tin}[x]<\mathrm{tin}[v]$; como $x$ sigue en la pila, desde $x$ se llega a un vértice aún abierto, ancestro de $v$, que a su vez alcanza a $v$: $v$ y ese ancestro están en la misma componente y $v$ no es la raíz.`,
            t`Si $\mathrm{low}[v]=\mathrm{tin}[v]$, ningún vértice del subárbol de $v$ llega a un vértice de la pila anterior a $v$. Todo vértice $w$ por encima de $v$ en la pila es descendiente de $v$ y alcanzable desde él; y $w$ llega a $v$, pues si no, su componente se habría cerrado antes y no estaría en la pila. Luego los de encima de $v$ forman una componente con $v$, y ningún otro vértice puede unirse a ella: los de la pila anteriores a $v$ no son alcanzables desde el subárbol de $v$ y los ya cerrados no alcanzan al subárbol.`,
          ],
        },
        {
          kind: 'theorem',
          body: [
            t`El número mínimo de personas a informar es el número de componentes fuertemente conexas sin arista entrante desde otra componente.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Suficiencia: el grafo de componentes es un DAG, así que todo vértice es alcanzable desde alguna componente fuente (subiendo por aristas entrantes, que no pueden ciclar, se llega a una sin entradas). Informar a una persona de cada fuente informa a todos.`,
            t`Necesidad: si $C$ es fuente, ninguna persona fuera de $C$ puede reenviar algo a $C$, luego alguien de $C$ debe ser informado directamente. Como las fuentes son componentes distintas, hace falta al menos una persona por fuente.`,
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
            t`Cada vértice entra y sale una vez de la pila y cada arco se examina una vez. Marcar las componentes con entradas recorre otra vez las $m$ aristas.`,
          ],
        },
      ],
      links: [
        { label: '427C · Checkposts', url: 'https://codeforces.com/problemset/problem/427/C' },
        { label: '22E · Scheme', url: 'https://codeforces.com/contest/22/problem/E' },
      ],
    },
  ],
  kosaraju: [
    {
      id: 'kosaraju-capitals',
      title: 'Ciudades capaces de llegar a todas',
      statement: [
        t`Un país tiene $n$ ciudades y $m$ carreteras de un solo sentido. Una ciudad puede ser capital si desde ella se llega a todas las demás siguiendo carreteras. ¿Cuántas ciudades pueden ser capital?`,
      ],
      input: [t`Una línea con $n$ y $m$, y después $m$ líneas con $u$ y $v$: una carretera de $u$ hacia $v$.`],
      output: [t`El número de ciudades desde las que se alcanzan todas las demás.`],
      constraints: [t`$1\le n\le10^5$, $0\le m\le2\cdot10^5$.`],
      samples: [
        {
          input: '6 7\n1 2\n2 3\n3 1\n3 4\n4 5\n5 4\n4 6\n',
          output: '3\n',
          explanation: [
            t`Primera pasada, sobre el grafo original, anotando el orden de salida: la DFS desde el 1 visita 2, 3, 4, 5 (el 5 vuelve al 4, ya abierto) y 6. Las salidas son $5,6,4,3,2,1$.`,
            t`Segunda pasada, sobre el grafo traspuesto y en orden de salida decreciente (1, 2, 3, 4, 6, 5): desde el 1 se alcanzan $\{1,3,2\}$, y esa es una componente; el 4 alcanza $\{4,5\}$; el 6 queda solo.`,
            t`Las aristas entre componentes son $3\to4$ y $4\to6$: $\{1,2,3\}$ no recibe ninguna, así que es la única componente fuente. Desde ella se llega a todo, y la respuesta es su tamaño, 3.`,
          ],
        },
        {
          input: '5 5\n1 2\n2 1\n3 2\n4 5\n5 4\n',
          output: '0\n',
          explanation: [
            t`Las componentes son $\{1,2\}$, $\{3\}$ y $\{4,5\}$. Sin aristas entrantes de otras quedan $\{3\}$ y $\{4,5\}$: hay dos fuentes, así que ninguna ciudad alcanza todas las demás y la respuesta es 0.`,
          ],
        },
      ],
      idea: [
        {
          kind: 'text',
          body: [
            t`Kosaraju obtiene las componentes con dos pasadas: una DFS sobre $G$ que anota el orden de salida, y otra DFS sobre el grafo traspuesto $G^T$ que toma los vértices por salida decreciente; cada árbol de la segunda pasada es una componente.`,
            t`Una ciudad alcanza todas si y solo si su componente alcanza todas las componentes, y en el DAG de componentes eso ocurre exactamente cuando es la única fuente. Entonces todas las ciudades de esa componente son capitales; si hay dos o más fuentes, ninguna lo es.`,
          ],
        },
      ],
      code: kosarajuCapitals,
      correctness: [
        {
          kind: 'lemma',
          title: 'Orden de salida entre componentes',
          body: [
            t`Si hay un arco entre dos componentes distintas, de $C$ a $C'$, entonces el mayor instante de salida de $C$ es mayor que el mayor de $C'$.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Si la DFS entra primero en $C$, en el vértice $x$: llega a todo $C'$ (por el arco y por la alcanzabilidad) antes de salir de $x$, así que $x$ sale después que todos los de $C'$. Si entra primero en $C'$, ninguna salida de $C'$ puede llegar a $C$ (si no, estarían en la misma componente), de modo que $C'$ se cierra entero antes de que se visite cualquier vértice de $C$.`,
          ],
        },
        {
          kind: 'theorem',
          body: [
            t`La segunda pasada produce exactamente las componentes fuertemente conexas, y el programa imprime el tamaño de la única componente fuente, o 0 si no hay exactamente una.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Sea $v$ el vértice con mayor salida aún sin asignar; por el lema, su componente $C$ es una fuente del DAG restante (ningún arco entra desde otra componente no asignada). En $G^T$ los arcos se invierten, así que la DFS desde $v$ no sale de $C$ salvo hacia componentes ya asignadas, que se ignoran; y visita todo $C$, pues sus vértices se alcanzan en $G^T$ desde $v$. Por inducción sobre las componentes, cada árbol de la segunda pasada es una componente completa.`,
            t`Una ciudad $x$ alcanza todas si y solo si la componente de $x$ alcanza todas las demás. Si $C$ es fuente, todo vértice es alcanzable desde alguna fuente (siguiendo arcos entrantes en el DAG de componentes, que no puede ciclar, se termina en una), así que, cuando es la única fuente, alcanza todo. Si $C$ no es fuente, otra componente $D\ne C$ tiene un arco hacia ella; como el DAG no tiene ciclos, $C$ no alcanza a $D$, y las ciudades de $C$ no son capitales. Si hay dos fuentes, ninguna alcanza a la otra.`,
            t`Por tanto los capitales son exactamente las ciudades de la única fuente, cuando existe; en otro caso no hay ninguno.`,
          ],
        },
      ],
      bounds: [
        {
          kind: 'theorem',
          title: 'Tiempo y memoria',
          body: [t`Tiempo $O(n+m)$ y memoria $O(n+m)$ (se guardan $G$ y $G^T$).`],
        },
        {
          kind: 'proof',
          body: [
            t`Son dos DFS completas, cada vértice y arco se tratan una vez por pasada, más un recorrido de las aristas para marcar las componentes con entradas.`,
          ],
        },
      ],
      links: [
        { label: '999E · Reachability from the Capital', url: 'https://codeforces.com/problemset/problem/999/E' },
        { label: '427C · Checkposts', url: 'https://codeforces.com/problemset/problem/427/C' },
      ],
    },
  ],
  '2-sat': [
    {
      id: 'two-sat-shifts',
      title: 'Turnos con preferencias',
      statement: [
        t`Hay $n$ personas y cada una debe hacer el turno 0 o el turno 1. Se conocen $m$ condiciones, cada una de la forma «la persona $u$ hace el turno $s_u$ o la persona $v$ hace el turno $s_v$» (se cumple si al menos una de las dos cosas ocurre). ¿Se puede asignar un turno a cada persona satisfaciendo todas las condiciones? Si sí, muestra una asignación.`,
      ],
      input: [t`Una línea con $n$ y $m$, y después $m$ líneas con $u$, $s_u$, $v$, $s_v$.`],
      output: [
        t`NO si es imposible. Si es posible, YES y en la línea siguiente los turnos de las personas $1,\dots,n$. Cualquier asignación válida es correcta; el ejemplo muestra la que da el programa.`,
      ],
      constraints: [
        t`$1\le n\le10^5$, $0\le m\le2\cdot10^5$, $s_u,s_v\in\{0,1\}$.`,
        t`El grafo de implicaciones tiene $2n$ nodos; la recursión llega a profundidad $2n$.`,
      ],
      samples: [
        {
          input: '3 4\n1 0 2 0\n1 1 2 1\n2 1 3 0\n3 1 1 1\n',
          output: 'YES\n0 1 1\n',
          explanation: [
            t`Cada cláusula $(a\lor b)$ da dos implicaciones, $\lnot a\Rightarrow b$ y $\lnot b\Rightarrow a$. Llamando $x_i=s$ al literal «la persona $i$ hace el turno $s$», el grafo es: $x_1{=}0\to x_2{=}1,\ x_3{=}1$; $x_1{=}1\to x_2{=}0$; $x_2{=}0\to x_1{=}1,\ x_3{=}0$; $x_2{=}1\to x_1{=}0$; $x_3{=}0\to x_1{=}1$; $x_3{=}1\to x_2{=}1$.`,
            t`Tarjan encuentra dos componentes: $\{x_1{=}0,\ x_2{=}1,\ x_3{=}1\}$ (la primera en cerrarse, número 0) y $\{x_1{=}1,\ x_2{=}0,\ x_3{=}0\}$ (número 1). Ninguna persona tiene sus dos literales en la misma componente, así que es satisfacible.`,
            t`Se toma verdadero el literal con menor número de componente, que es el más cercano a un sumidero: $x_1{=}0$, $x_2{=}1$, $x_3{=}1$. Comprobación: $(1{,}0)\lor(2{,}0)$ vale por la persona 1; $(1{,}1)\lor(2{,}1)$, por la 2; $(2{,}1)\lor(3{,}0)$, por la 2; $(3{,}1)\lor(1{,}1)$, por la 3. (También valdría $(1,0,0)$.)`,
          ],
        },
        {
          input: '3 6\n1 0 2 0\n1 1 2 1\n2 0 3 0\n2 1 3 1\n1 0 3 0\n1 1 3 1\n',
          output: 'NO\n',
          explanation: [
            t`Las cláusulas $(1{,}0)\lor(2{,}0)$ y $(1{,}1)\lor(2{,}1)$ obligan a que las personas 1 y 2 hagan turnos distintos; lo mismo pasa con 2 y 3 y con 1 y 3. Tres personas no pueden hacer pares de turnos distintos con solo dos turnos.`,
            t`En el grafo: $x_1{=}0\to x_2{=}1\to x_3{=}0\to x_1{=}1$ y $x_1{=}1\to x_2{=}0\to x_3{=}1\to x_1{=}0$. Esos dos caminos forman un ciclo que pasa por $x_1{=}0$ y $x_1{=}1$: están en la misma componente y el sistema es insatisfacible.`,
          ],
        },
      ],
      idea: [
        {
          kind: 'text',
          body: [
            t`Cada cláusula $(a\lor b)$ equivale a dos implicaciones: si $a$ es falso, $b$ debe ser cierto, y viceversa. Con un nodo por literal ($2n$ nodos) y esas aristas se obtiene el grafo de implicaciones, simétrico: $a\Rightarrow b$ está si y solo si $\lnot b\Rightarrow\lnot a$ está.`,
            t`El sistema es satisfacible si y solo si ninguna variable está en la misma componente fuertemente conexa que su negación. Para construir una asignación, se pone cierto el literal cuya componente aparece más cerca de los sumideros, es decir, el de menor número en la numeración de Tarjan (que numera en orden topológico inverso).`,
          ],
        },
      ],
      code: twoSatShifts,
      correctness: [
        {
          kind: 'theorem',
          body: [
            t`El sistema tiene solución si y solo si para ninguna variable $x$ están $x$ y $\lnot x$ en la misma componente fuertemente conexa. En ese caso, tomar $x$ cierto cuando $\mathrm{comp}[x]<\mathrm{comp}[\lnot x]$ (numeración de Tarjan) da una solución.`,
          ],
        },
        {
          kind: 'proof',
          body: [
            t`Necesidad. Si $x$ y $\lnot x$ están en la misma componente, hay caminos $x\leadsto\lnot x$ y $\lnot x\leadsto x$. Cada arista es una implicación que toda solución respeta, luego $x$ cierto fuerza $\lnot x$ cierto, y $x$ falso fuerza $x$ cierto: contradicción en ambos casos.`,
            t`Suficiencia. Con la regla dada, para cada variable se elige exactamente un literal, pues $\mathrm{comp}[x]\ne\mathrm{comp}[\lnot x]$. Basta ver que ninguna arista $a\to b$ tiene $a$ cierto y $b$ falso. Como las componentes se numeran en orden topológico inverso, $a\to b$ implica $\mathrm{comp}[a]\ge\mathrm{comp}[b]$. Por simetría, también existe $\lnot b\to\lnot a$, luego $\mathrm{comp}[\lnot b]\ge\mathrm{comp}[\lnot a]$. Si $a$ fuese cierto, $\mathrm{comp}[a]<\mathrm{comp}[\lnot a]$, y entonces $\mathrm{comp}[b]\le\mathrm{comp}[a]<\mathrm{comp}[\lnot a]\le\mathrm{comp}[\lnot b]$, es decir $\mathrm{comp}[b]<\mathrm{comp}[\lnot b]$: $b$ es cierto. Por tanto todas las implicaciones, y con ellas todas las cláusulas, se cumplen.`,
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
            t`El grafo tiene $2n$ nodos y $2m$ aristas, y Tarjan lo recorre una vez. Comprobar las variables y construir la asignación cuesta $O(n)$.`,
          ],
        },
      ],
      links: [
        { label: '776D · The Door Problem', url: 'https://codeforces.com/contest/776/problem/D' },
        { label: '1215F · Radio Stations', url: 'https://codeforces.com/problemset/problem/1215/F' },
        { label: '1971H · +-1', url: 'https://codeforces.com/contest/1971/problem/H' },
      ],
    },
  ],
};
