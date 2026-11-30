import type { Theory } from './types';

const t = String.raw;

export const hungarianTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'El problema de asignación: dada una matriz de costos $a$ de $n$ filas y $m\\ge n$ columnas, asignar a cada fila una columna distinta de modo que el costo total sea mínimo. El algoritmo húngaro mantiene unos potenciales $u_i$ (filas) y $v_j$ (columnas) y solo considera las aristas «ajustadas», aquellas con $a_{ij}=u_i+v_j$. Inserta las filas de una en una; para cada una busca un camino de aumento entre las aristas ajustadas y, si no lo hay, modifica los potenciales por la cantidad mínima $\\delta$ que ajusta una arista nueva.',
        ],
      },
      {
        kind: 'definition',
        title: 'Potenciales y holgura',
        body: [
          t`Un par $(u,v)$ es factible si $u_i+v_j\le a_{ij}$ para todo $i,j$. La holgura de $(i,j)$ es $a_{ij}-u_i-v_j\ge 0$, y la arista es ajustada si la holgura es 0. En el código las columnas se numeran $1..m$, la columna 0 es ficticia (representa a la fila que se inserta), p[j] es la fila asignada a la columna $j$ (0 si está libre) y minv[j] es la menor holgura entre las filas del árbol alternante y la columna $j$. Aquí $n\le m$.`,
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
        title: 'Cota inferior por dualidad',
        body: [
          t`Sea $(u,v)$ factible con $v_j\le 0$ para todo $j\ge1$. Entonces toda asignación $\sigma$ (filas $\to$ columnas distintas) cumple $\sum_i a_{i\sigma(i)}\ \ge\ \sum_i u_i+\sum_{j\ge1} v_j$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por factibilidad, $a_{i\sigma(i)}\ge u_i+v_{\sigma(i)}$. Sumando, $\sum_i a_{i\sigma(i)}\ge\sum_i u_i+\sum_{j\in\sigma}v_j$, donde $j\in\sigma$ recorre las columnas usadas. Las columnas no usadas tienen $v_j\le0$, así que sumarlas a $\sum_{j\in\sigma}v_j$ no lo aumenta: $\sum_{j\in\sigma}v_j\ge\sum_{j\ge1}v_j$.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'Invariantes',
        body: [
          t`Al principio de cada iteración de la línea 2 (y también al terminar) se cumple: (I1) $u_i+v_j\le a_{ij}$ para todo $i,j\ge1$; (I2) toda arista asignada ($p[j]=i\ne0$) es ajustada; (I3) $v_j\le 0$ para todo $j$, y $v_j=0$ si la columna $j$ nunca ha estado asignada; (I4) $\sum_i u_i+\sum_{j\ge1}v_j=-v_0$. Dentro del bucle de la línea 7, (I1) y (I3) se mantienen, y los potenciales de las filas del árbol y las columnas usadas cambian de modo que las aristas del árbol siguen ajustadas.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Al principio todo es 0 y no hay asignaciones: los invariantes valen. Consideremos una iteración del bucle de la línea 7 con el árbol formado por las columnas usadas (incluida la 0) y sus filas $p[j]$ (distintas entre sí, porque la fila insertada $p[0]=i$ aún no está asignada). Supongamos $\mathrm{minv}[j]=\min$ de las holguras entre filas del árbol y la columna $j$ (se mantiene en la línea 13 al añadir la fila $i_0$, y en la 18 al cambiar los potenciales). Entonces $\delta=\min_{j\text{ no usada}}\mathrm{minv}[j]\ge0$ por (I1), y se alcanza en $j_1$.`,
          t`La actualización de las líneas 16–18 suma $\delta$ a $u_i$ para las filas del árbol y resta $\delta$ a $v_j$ para las columnas usadas. (i) Fila del árbol y columna usada: $u_i+v_j$ no cambia. (ii) Fila fuera del árbol: $u_i$ no cambia y $v_j$ solo baja, así que la holgura no disminuye. (iii) Fila del árbol y columna no usada: la holgura baja en $\delta\le\mathrm{minv}[j]$, que sigue siendo $\ge0$; y para $j_1$ llega a 0. Así (I1) se mantiene, y también (I3), porque $\delta\ge0$ solo hace bajar $v$. Las aristas asignadas del árbol (de tipo (i)) siguen ajustadas.`,
          t`Cambio en (I4): si el árbol tiene $t$ columnas usadas distintas de la 0, tiene $t+1$ filas; $\sum u$ sube $(t+1)\delta$, $\sum_{j\ge1}v_j$ baja $t\delta$ y $v_0$ baja $\delta$. Por tanto $\sum u+\sum_{j\ge1}v_j+v_0$ no cambia y, como vale $0$ al principio, siempre es $0$.`,
          t`El bucle termina: en cada iteración se usa una columna nueva, y las columnas usadas son 0 más columnas asignadas, de las que hay a lo sumo $i-1$; como $i\le n\le m$, siempre queda una columna no usada, y se sale al elegir una libre. Toda columna $j$ que entra en el camino de $\mathrm{way}$ fue elegida como $j_1$: en ese momento la arista $(p[\mathrm{way}[j]],j)$ tiene holgura 0, y sigue ajustada después porque su fila y su columna pasan a estar en el árbol (caso (i)); la columna libre final la tiene tras la última actualización. El bucle de las líneas 21–25 reasigna cada columna del camino a la fila que la alcanzó, es decir, invierte un camino de aumento entre aristas ajustadas: la fila $i$ queda asignada, cada fila del camino tiene una única columna, y (I2) se cumple. (I3): una columna solo cambia $v$ cuando está usada, y las columnas usadas distintas de 0 están asignadas; las nunca asignadas conservan 0. Las asignaciones nunca se pierden, solo se reubican.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Correctitud del algoritmo húngaro',
        body: [
          t`Al terminar, $p$ es una asignación óptima de todas las filas y su costo es $-v_0$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por la prueba anterior cada fila queda asignada a una columna distinta. Por (I2), el costo es $\sum_{p[j]\ne0}a_{p[j]\,j}=\sum_{p[j]\ne0}(u_{p[j]}+v_j)=\sum_i u_i+\sum_{j\text{ asignada}}v_j$. Por (I3), las columnas no asignadas tienen $v_j=0$, así que esta suma es $\sum_i u_i+\sum_{j\ge1}v_j=-v_0$ por (I4). Como $(u,v)$ es factible (I1) y $v_j\le0$ (I3), el lema de dualidad dice que toda asignación cuesta al menos $\sum u+\sum_{j\ge1}v=-v_0$. Luego la nuestra es óptima.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Qué se ve en la animación',
        body: [
          t`El dibujo muestra solo las aristas ajustadas. Cuando $\delta>0$ aparecen aristas nuevas y las de las filas del árbol suben su $u$. Al final, el emparejamiento (aristas marcadas) es una asignación de aristas ajustadas, y $\sum u+\sum v$ coincide con su costo: los potenciales son un certificado de optimalidad que se puede comprobar sin repetir el algoritmo.`,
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
        title: 'Tiempo y espacio',
        body: [t`El algoritmo se ejecuta en tiempo $O(n^2m)$ ($O(n^3)$ si $n=m$) y usa espacio $O(n+m)$ además de la matriz.`],
      },
      {
        kind: 'proof',
        body: [
          t`Por cada fila insertada, el bucle de la línea 7 hace a lo sumo $i\le n$ iteraciones (una columna usada nueva cada vez, y hay $i-1$ asignadas). Cada iteración recorre las $m$ columnas dos veces: $O(m)$. La reconstrucción del camino cuesta $O(n)$. Total por fila, $O(nm)$; por las $n$ filas, $O(n^2m)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Variantes',
        body: [
          t`Para maximizar se cambia el signo de los costos. Si $n>m$ basta transponer la matriz. Con costos enteros todos los $\delta$ y potenciales son enteros.`,
        ],
      },
    ],
  },
];
