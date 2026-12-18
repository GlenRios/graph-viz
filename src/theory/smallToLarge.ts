import type { Theory } from './types';

const t = String.raw;

export const smallToLargeTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          t`Tenemos un árbol enraizado con $n$ vértices y un color en cada uno, y queremos, para cada vértice $v$, una respuesta que depende solo de los colores de su subárbol. Aquí la respuesta es la del problema 600E de Codeforces: la suma de los colores más frecuentes del subárbol (si hay empate, se suman todos los empatados).`,
          t`Calcular cada subárbol desde cero cuesta $\Theta(n^2)$ en un camino. La idea es que cada vértice conserve un mapa de colores a frecuencias, tome prestado el mapa de un hijo y le inserte lo que falta. Si el mapa que se conserva es siempre el mayor, lo que hay que insertar es poco.`,
        ],
      },
      {
        kind: 'definition',
        title: 'Frecuencias y respuesta',
        body: [
          t`Sea $T_v$ el subárbol de $v$ (con $v$) y $\mathrm{sz}(v)=|T_v|$. Para un color $x$, $f_v(x)$ es el número de vértices de $T_v$ de color $x$. Se define $\mathrm{best}(v)=\max_x f_v(x)$ y $S(v)=\sum_{x:\,f_v(x)=\mathrm{best}(v)} x$. El problema pide $S(v)$ para todo $v$.`,
          t`Una terna $(M,b,s)$ formada por un mapa $M$ (color a frecuencia, solo con frecuencias positivas), un entero $b$ y un entero $s$ es consistente con un multiconjunto $A$ de colores si $M(x)$ es la multiplicidad de $x$ en $A$, $b$ es la mayor multiplicidad y $s$ es la suma de los colores que la alcanzan. El mapa vacío con $b=s=0$ es consistente con el multiconjunto vacío.`,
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
        title: 'La rutina add conserva la consistencia',
        body: [
          t`Sea $(M,b,s)$ consistente con $A$. Si se sube en $k\ge 1$ la frecuencia de un color $x$, llamando a $\mathrm{add}(v,x,k)$, la terna resultante es consistente con $A\uplus\{x^k\}$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Sea $f=M(x)+k$ la nueva frecuencia. Las demás frecuencias no cambian y la de $x$ era $f-k<f$. Hay tres casos.`,
          t`Si $f>b$: el nuevo máximo es $f$ y solo $x$ lo alcanza, porque los demás colores tenían como mucho $b<f$. La rutina pone $b=f$ y $s=x$.`,
          t`Si $f=b$: el máximo sigue siendo $b$. Antes $x$ no lo alcanzaba, porque tenía $f-k<b$, y ahora sí, así que la suma crece en $x$. La rutina hace $s=s+x$.`,
          t`Si $f<b$: el máximo $b$ lo alcanzan los mismos colores de antes, entre los que no está $x$. La rutina no cambia $b$ ni $s$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Por qué basta con un máximo',
        body: [
          t`Como solo se insertan colores, las frecuencias solo crecen y $b$ nunca baja, de modo que no hace falta ninguna estructura para recuperar el segundo máximo. Es la razón por la que esta técnica es una buena pareja de la fusión de mapas.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Invariante de dfs',
        body: [
          t`Cuando termina $\mathrm{dfs}(v,p)$, la terna $(\mathrm{cnt}[v],\mathrm{best}[v],\mathrm{sum}[v])$ es consistente con el multiconjunto de colores de $T_v$, y $\mathrm{res}[v]=S(v)$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por inducción sobre $\mathrm{sz}(v)$. Los arreglos globales $\mathrm{best}$ y $\mathrm{sum}$ empiezan en 0, y nada los toca para $v$ antes de que $\mathrm{dfs}(v,p)$ empiece, así que la terna de $v$ parte de ($\mathrm{nullptr}$, 0, 0), que representa el multiconjunto vacío.`,
          t`Sea $A_j$ la unión de los colores de los subárboles de los primeros $j$ hijos. Probamos que tras tratar el hijo $j$-ésimo la terna de $v$ es consistente con $A_j$. Para $j=0$ es el caso vacío. Al volver $\mathrm{dfs}(u,v)$, por hipótesis de inducción $(\mathrm{cnt}[u],\mathrm{best}[u],\mathrm{sum}[u])$ es consistente con $T_u$. Si se intercambian, se intercambian las dos ternas completas, así que cada una sigue siendo consistente con su multiconjunto, y ahora la terna de $v$ es la de mapa mayor. El bucle pasa cada entrada $(x,k)$ de la terna de $u$ a la de $v$ con $\mathrm{add}(v,x,k)$; por el lema, tras recorrer todas las entradas la terna de $v$ es consistente con $A_{j-1}\uplus T_u=A_j$, y el orden de las entradas no importa porque la unión de multiconjuntos es conmutativa. Si $\mathrm{cnt}[v]$ era $\mathrm{nullptr}$, el intercambio le da la terna de $u$ y el bucle no se ejecuta ($\mathrm{cnt}[u]$ queda en $\mathrm{nullptr}$): la terna de $v$ es consistente con $T_u=A_1$.`,
          t`Al acabar los hijos, si $\mathrm{cnt}[v]$ sigue siendo $\mathrm{nullptr}$ ($v$ es una hoja) se crea un mapa vacío, consistente con el vacío. Después $\mathrm{add}(v,\mathrm{col}[v],1)$ añade el propio color de $v$ y la terna queda consistente con $\{\mathrm{col}[v]\}\uplus A_{\text{todos}}$, que es el multiconjunto de $T_v$. Por la definición de consistencia, $\mathrm{sum}[v]=S(v)$, y la última línea lo copia a $\mathrm{res}[v]$.`,
        ],
      },
    ],
  },
  {
    id: 'complejidad',
    title: 'Complejidad',
    items: [
      {
        kind: 'text',
        body: [
          t`Contamos las llamadas a $\mathrm{add}$. Cada una cuesta $O(\log n)$ con un mapa ordenado (los mapas tienen como mucho $n$ entradas), y el resto de lo que hace el programa (intercambiar punteros, comparar tamaños, liberar) cuesta $O(1)$ por vértice y por hijo.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'Una fusión cuesta como mucho el menor de los dos tamaños',
        body: [
          t`Al tratar el hijo $u$, sean $A$ el multiconjunto acumulado en $v$ y $T_u$ el del hijo, con $a=|A|$ vértices (puede ser 0) y $b=\mathrm{sz}(u)$. El bucle de fusión hace como mucho $\min(a,b)$ llamadas a $\mathrm{add}$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`El intercambio deja en $\mathrm{cnt}[v]$ el mapa con más entradas, así que el bucle recorre el mapa con menos entradas, que son $\min(e_A,e_{T_u})$. Un mapa tiene como mucho una entrada por vértice del multiconjunto que resume, de modo que $e_A\le a$ y $e_{T_u}\le b$, y por tanto $\min(e_A,e_{T_u})\le\min(a,b)$.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'La suma de los mínimos es n log n',
        body: [
          t`La suma de $\min(a,b)$ sobre todas las fusiones es como mucho $n\log_2 n$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`En cada fusión se carga una unidad a cada vértice del lado más pequeño (el de $\min(a,b)$ vértices). El conjunto resultante tiene $a+b\ge 2\min(a,b)$ vértices, así que cada vez que se carga a un vértice $x$, el conjunto que lo contiene al menos duplica su tamaño. Los conjuntos que contienen a $x$ solo crecen (el acumulado de $v$ se convierte más tarde en $T_v$, que forma parte del acumulado de su padre), empiezan con al menos 1 vértice y nunca superan $n$. Por tanto a $x$ se le carga como mucho $\log_2 n$ veces, y la suma total es como mucho $n\log_2 n$.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Coste total',
        body: [
          t`El algoritmo cuesta $O(n\log^2 n)$ y usa $O(n)$ de memoria.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por los dos lemas, las llamadas a $\mathrm{add}$ dentro de los bucles de fusión son como mucho $n\log_2 n$, y hay otras $n$ para los colores propios. Cada una cuesta $O(\log n)$, lo que da $O(n\log^2 n)$. El resto es $O(n)$. En cuanto a la memoria: $\mathrm{dfs}$ fusiona cada hijo en cuanto vuelve y libera el mapa que sobra, de modo que los mapas vivos resumen multiconjuntos de vértices disjuntos (los acumulados de los vértices de la pila de llamadas) y en total no pueden tener más de $n$ entradas.`,
        ],
      },
      {
        kind: 'remark',
        title: 'De dónde sale el segundo logaritmo y cómo quitarlo',
        body: [
          t`Un factor $\log n$ viene de mover cada vértice $O(\log n)$ veces, el mismo argumento que acota la altura en la unión por tamaño del DSU. El otro es el coste de insertar en un mapa ordenado. Con una tabla hash de inserción esperada $O(1)$ la misma cuenta daría $O(n\log n)$ en esperanza, y la página del sack llega a $O(n\log n)$ de forma determinista sustituyendo el mapa por un arreglo global indexado por color.`,
        ],
      },
    ],
  },
];
