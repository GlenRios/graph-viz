import type { Theory } from './types';

const t = String.raw;

export const suffixTreeTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'El árbol de sufijos de un texto es el trie de todos sus sufijos con los caminos sin ramificación comprimidos en una sola arista. Con él, saber si un patrón aparece en el texto cuesta lo que mide el patrón. Esta página construye el árbol con el algoritmo de Ukkonen, que lee el texto de izquierda a derecha y añade un carácter por fase.',
        ],
      },
      {
        kind: 'definition',
        title: 'Árbol de sufijos',
        body: [
          t`Sea $s$ una cadena de longitud $n$ cuyo último carácter es un terminador $\text{\textdollar}$ que no aparece en ningún otro lugar. Su árbol de sufijos es un árbol con raíz en el que: cada arista lleva una subcadena no vacía de $s$ (se guarda como un par de posiciones); las aristas que salen de un mismo nodo empiezan por caracteres distintos; todo nodo interno distinto de la raíz tiene al menos dos hijos; y las cadenas que se leen de la raíz a las hojas son exactamente los $n$ sufijos de $s$.`,
          t`La cadena de un nodo es la que se lee de la raíz hasta él. Como $\text{\textdollar}$ es único, ningún sufijo es prefijo de otro, y por eso cada sufijo acaba en una hoja y hay exactamente $n$ hojas (el número que se dibuja sobre cada hoja es la posición en que empieza su sufijo).`,
        ],
      },
      {
        kind: 'definition',
        title: 'Árbol implícito y punto activo',
        body: [
          t`El árbol implícito de $s[0..i]$ es el que se obtiene al quitar el terminador y al borrar los nodos que quedan sin ramificar o sin etiqueta; en él algunos sufijos acaban a mitad de una arista o en un nodo interno, y no en una hoja. Un sufijo así se llama pendiente.`,
          t`El punto activo es el lugar del árbol donde acaba el sufijo pendiente más largo; se guarda como tres números: un nodo (actNode), el carácter por el que sale su arista (actEdge) y cuántos caracteres hay que avanzar por ella (actLen). El contador pending es el número de sufijos pendientes. Un enlace de sufijo une el nodo de cadena $x\alpha$ con el nodo de cadena $\alpha$ ($x$ es un carácter).`,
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
        title: 'Tamaño',
        body: [
          t`El árbol de sufijos de $s$ tiene $n$ hojas, como mucho $n-1$ nodos internos (contando la raíz) y, por tanto, como mucho $2n-1$ nodos.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Sea $I$ el número de nodos internos (la raíz incluida). Si $n\ge2$, la raíz tiene al menos dos hijos: el sufijo $\text{\textdollar}$ empieza por $\text{\textdollar}$ y los demás no. Así todo nodo interno tiene al menos 2 hijos. Contando aristas de dos maneras, el árbol tiene $I+n-1$ aristas (una por nodo salvo la raíz) y al menos $2I$ (cada interno aporta $\ge2$ aristas salientes). Luego $I+n-1\ge 2I$, es decir $I\le n-1$, y el total de nodos es $I+n\le 2n-1$.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Búsqueda de subcadenas',
        body: [
          t`Un patrón $P$ es subcadena de $s$ si y solo si se puede leer $P$ a partir de la raíz (el camino puede acabar a mitad de una arista). Por tanto decidirlo cuesta $O(|P|)$ con una tabla de hijos por carácter.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`$P$ es subcadena de $s$ si y solo si es prefijo de algún sufijo de $s$. Y todos los sufijos se leen desde la raíz hasta una hoja, de modo que los prefijos de sufijos son exactamente las cadenas que se leen desde la raíz y se detienen en cualquier punto.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'Los enlaces de sufijo existen',
        body: [
          t`Si $x\alpha$ es la cadena de un nodo interno (con $x$ un carácter), $\alpha$ es la cadena de un nodo interno, o $\alpha=\varepsilon$ y es la raíz.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Un nodo interno es un punto donde dos subcadenas del texto se separan: existen caracteres $b\ne c$ tales que $x\alpha b$ y $x\alpha c$ son subcadenas. Entonces $\alpha b$ y $\alpha c$ también son subcadenas, así que $\alpha$ tiene dos continuaciones y, en el árbol, es un nodo con al menos dos hijos.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Correctitud del algoritmo de Ukkonen',
        body: [
          t`Tras la fase $i$ (al insertar $s_i$), el árbol es el árbol implícito de $s[0..i]$, y pending es el número de sufijos pendientes. Tras la última fase, con el terminador, no queda ningún sufijo pendiente y el árbol es el de sufijos de $s$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Sea $T_{i-1}$ el árbol implícito de $s[0..i-1]$. El árbol de $s[0..i]$ se obtiene extendiendo con $s_i$ cada sufijo $s[j..i-1]$, para $j=0..i$ (el último es el vacío), de acuerdo con una de tres reglas según dónde acabe en $T_{i-1}$: (1) si acaba en una hoja, la hoja crece: se consigue gratis, porque el extremo de las hojas es INF; (2) si acaba en un punto desde el cual no sale $s_i$, hay que crear una hoja nueva, dividiendo la arista si el punto está a mitad de ella; (3) si $s_i$ continúa desde ese punto, el sufijo $s[j..i]$ ya está y no hay que hacer nada.`,
          t`Las extensiones se hacen en orden decreciente de longitud. Los sufijos más largos de $s[0..i-1]$ ya acaban en hojas (regla 1) y no hay que tocarlos: sus hojas crecen solas porque su extremo es INF. El primer sufijo que hay que mirar es el más largo que no acaba en hoja, y su lugar es el punto activo.`,
          t`Si en algún $j$ se aplica la regla 3, se aplica también para todo $j'>j$: $s[j..i]$ ya aparece en el texto, y las subcadenas de una subcadena también. Por eso la fase termina en la primera regla 3 (el break), y los sufijos que quedan por tratar pasan a ser pendientes (pending). Ese es el invariante que recoge pending: los pendientes son los sufijos más cortos de $s[0..i]$, y el punto activo es el de $s[i-\text{pending}+2..i]$ (el pendiente más largo, sin su último carácter).`,
          t`Cuando la regla 2 se aplica, se crea la hoja y hay que pasar al siguiente sufijo pendiente, que es el anterior sin su primer carácter. Si el punto activo cuelga de la raíz, su nuevo lugar está en la misma arista, un carácter más adelante (actLen disminuye y actEdge pasa a $i-\text{pending}+1$). Si cuelga de un nodo con cadena $x\alpha$, el enlace de sufijo lleva al nodo de cadena $\alpha$, y desde ahí se baja con los mismos actEdge y actLen. La bajada compara actLen con la longitud de cada arista y avanza de nodo en nodo (walk) hasta quedarse dentro de una arista.`,
          t`Enlaces. Cuando la regla 2 divide una arista y crea un nodo interno de cadena $x\alpha$, el siguiente sufijo pendiente es $\alpha s_i$ y su lugar es $[\alpha]$. En el árbol anterior $x\alpha$ continuaba con un carácter $c\ne s_i$ (por eso hubo que dividir), luego $\alpha c$ es subcadena. Si en $[\alpha]$ no sale $s_i$ (regla 2 en el siguiente paso), se crea ahí una hoja y $[\alpha]$ es un nodo interno (o ya lo era), y se enlaza el nodo recién creado con él; si $s_i$ sí sale (regla 3), $\alpha$ tiene dos continuaciones, $c$ y $s_i$, así que es un nodo explícito (por el lema anterior) y también se enlaza. Si la siguiente regla 2 divide otra arista, el nodo que se crea es precisamente $[\alpha]$, y se enlaza con él (last). Así todo nodo interno recibe su enlace antes de que acabe la fase siguiente a su creación, y los enlaces que no se asignan (porque $[\alpha]$ es la raíz) apuntan a la raíz.`,
          t`Después de la fase con el terminador $\text{\textdollar}$, que no aparece antes, la regla 3 no puede cumplirse nunca, así que pending baja hasta 0: todos los sufijos tienen hoja propia y el árbol implícito es el de sufijos.`,
        ],
      },
    ],
  },
  {
    id: 'complejidad',
    title: 'Complejidad',
    items: [
      {
        kind: 'lemma',
        title: 'Un enlace baja como mucho un nivel',
        body: [
          t`Si $v$ es un nodo interno a profundidad $d$ (número de aristas desde la raíz), el nodo $\mathrm{link}(v)$ tiene profundidad al menos $d-1$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Sean $u_1,\dots,u_{d-1}$ los antepasados de $v$ distintos de la raíz y de $v$, ordenados de arriba abajo, con cadenas $x\beta_1,\dots,x\beta_{d-1}$ (todas empiezan por el mismo $x$, porque son prefijos de la cadena de $v$) y $|\beta_1|<\dots<|\beta_{d-1}|$. Por el lema de existencia, existen los nodos $[\beta_j]$, que son distintos entre sí y son antepasados de $\mathrm{link}(v)$ (porque $\beta_j$ es prefijo de la cadena de $\mathrm{link}(v)$) o la raíz si $\beta_j=\varepsilon$. Contando la raíz, $\mathrm{link}(v)$ tiene al menos $d-1$ antepasados propios distintos, luego su profundidad es al menos $d-1$.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Tiempo lineal',
        body: [
          t`El algoritmo de Ukkonen construye el árbol de sufijos de un texto de longitud $n$ (con el terminador) con $O(n)$ iteraciones del bucle interno, y cada una cuesta $O(1)$ con un arreglo de hijos por carácter, $O(\log|\Sigma|)$ con un mapa.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Cada iteración del bucle es de uno de tres tipos: (a) regla 2, que crea una hoja y reduce pending en 1; (b) regla 3, que termina la fase; (c) bajada por una arista hacia un nodo (walk), que aumenta en 1 la profundidad del nodo activo.`,
          t`pending sube exactamente una vez por fase, es decir $n$ veces en total, y nunca es negativo; luego las iteraciones de tipo (a) son como mucho $n$. Las de tipo (b) son como mucho una por fase, $\le n$. Para las de tipo (c): la profundidad del nodo activo solo baja al seguir un enlace de sufijo (en cada regla 2, y en $\le1$ por el lema) o se queda igual (activo en la raíz). Así, la profundidad total que se pierde es $\le n$, y la que se gana, que es el número de bajadas, es como mucho lo perdido más la profundidad final, $\le n+n$. En total hay $O(n)$ iteraciones.`,
          t`Cada iteración hace $O(1)$ trabajo: comparar caracteres, crear como mucho dos nodos y seguir un enlace. Las aristas se guardan como pares de posiciones y no como cadenas, así que dividir una arista es $O(1)$ y el árbol ocupa $O(n)$ por el lema de tamaño.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Lo que no se cubre',
        body: [
          t`Esta página no trata los otros algoritmos clásicos de construcción (Weiner, McCreight) ni los árboles de sufijos generalizados para varias cadenas. El peor caso con alfabeto no acotado cuesta un factor $\log|\Sigma|$ por la estructura que guarda los hijos.`,
        ],
      },
    ],
  },
];
