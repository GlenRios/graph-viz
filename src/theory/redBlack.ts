import { treeBasics } from './treeBasics';
import type { Theory } from './types';

const t = String.raw;

export const redBlackTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'Un árbol rojinegro es un BST cuyos nodos están coloreados de rojo o negro de forma que ningún camino pueda ser más del doble de largo que otro. No guarda alturas: guarda un bit de color por nodo. Al insertar o borrar se rompe a lo sumo una de las reglas, y se repara subiendo hacia la raíz con recoloreos y unas pocas rotaciones. Esta página sigue la versión de Cormen, Leiserson, Rivest y Stein (CLRS).',
        ],
      },
      {
        kind: 'definition',
        title: 'Propiedades rojinegras',
        body: [
          t`Un puntero nulo se sustituye por un único nodo centinela $\mathrm{NIL}$, negro. El árbol cumple: (1) cada nodo es rojo o negro; (2) la raíz es negra; (3) $\mathrm{NIL}$ es negro; (4) los hijos de un nodo rojo son negros (no hay dos rojos seguidos); (5) para cada nodo $v$, todos los caminos descendentes de $v$ a $\mathrm{NIL}$ tienen el mismo número de nodos negros, sin contar a $v$. A ese número lo llamamos altura negra $bh(v)$.`,
          t`En el dibujo, los nodos $\mathrm{NIL}$ se dibujan a trazos cuando hacen falta para entender una rotación o una corrección. En las correcciones, el anillo destaca el nodo $z$ (inserción) o $x$ (borrado) que se está arreglando.`,
        ],
      },
    ],
  },
  treeBasics,
  {
    id: 'correctitud',
    title: 'Correctitud',
    items: [
      {
        kind: 'theorem',
        title: 'Inserción',
        body: [
          t`Si el árbol cumple (1)–(5), tras insertar $z$ con las instrucciones de la página y llamar a la reparación $\mathrm{insertFix}$, el árbol cumple (1)–(5) y es un BST con las claves de antes más $k$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`La parte de BST es la de la inserción ordinaria más rotaciones, que conservan el orden. El nodo $z$ se inserta rojo, con hijos $\mathrm{NIL}$. Esto no cambia ninguna cuenta de nodos negros, así que (5) se cumple; (1) y (3) también. Solo pueden fallar (2), si $z$ es la raíz, y (4), si el padre de $z$ es rojo.`,
          t`Invariante del bucle de $\mathrm{insertFix}$: (a) $z$ es rojo; (b) si el padre de $z$ es la raíz, es negro; (c) se cumplen todas las propiedades salvo, como mucho, una de estas dos: la raíz es roja (y es $z$), o $z$ y su padre son rojos. Se cumple al entrar: $z$ es rojo; si su padre es la raíz, es negro por (2), que valía antes de insertar; y la única violación posible es (4) en $z$ y su padre, o (2) si $z$ es la raíz (árbol vacío), caso en que el bucle no entra.`,
          t`El bucle entra mientras el padre $p$ de $z$ es rojo. Entonces $p$ no es la raíz (la raíz es negra por (b)), así que existe el abuelo $g$, que es negro por (4). Supongamos que $p$ es hijo izquierdo de $g$ (el otro caso es el espejo) y sea $u$ el tío.`,
          t`Caso 1, $u$ rojo: se pintan $p$ y $u$ de negro y $g$ de rojo, y $z$ pasa a ser $g$. Los caminos que pasan por $g$ siguen teniendo los mismos nodos negros (se ha quitado un negro, $g$, y se ha añadido uno, $p$ o $u$, en cada camino); $p$ y $u$ ya no violan (4) con $z$. Puede aparecer una violación nueva entre $g$ y su padre, o que $g$ sea la raíz roja; es el estado del invariante con el $z$ nuevo.`,
          t`Caso 2, $u$ negro y $z$ hijo derecho de $p$: se rota a la izquierda en $p$ y $z$ pasa a ser $p$. Es una rotación que no cambia colores ni alturas negras, y deja $z$ rojo con su padre rojo como hijo izquierdo: es el caso 3.`,
          t`Caso 3, $u$ negro y $z$ hijo izquierdo de $p$: se pinta $p$ de negro, $g$ de rojo y se rota a la derecha en $g$. La nueva raíz del subárbol es $p$, negra. Sus hijos son $z$ y $g$, rojos, y $g$ recibe como hijos al antiguo hijo derecho de $p$ (negro, porque $p$ era rojo) y a $u$ (negro). Se cumple (4) en todo el subárbol, y cualquier camino que lo atraviese tiene los mismos nodos negros que antes, pues antes pasaba por $g$ negro y ahora por $p$ negro. El padre de $p$ es el padre anterior de $g$, y como $p$ es negro no hay violación. El bucle termina.`,
          t`Al salir, $z$ no tiene padre rojo, y la asignación $\mathrm{root.color}\leftarrow\text{negro}$ final corrige la única violación posible (raíz roja) sin alterar las cuentas de nodos negros, porque suma un negro a todos los caminos por igual.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Borrado',
        body: [
          t`Si el árbol cumple (1)–(5), tras borrar la clave $k$ y llamar a $\mathrm{eraseFix}$, el árbol cumple (1)–(5) y es un BST con las claves de antes menos $k$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Sea $z$ el nodo con clave $k$. El borrado es el de CLRS: si $z$ tiene a lo sumo un hijo, $z$ se sustituye por ese hijo; si tiene dos, el sucesor $y$ (mínimo del subárbol derecho) ocupa su lugar y toma su color. Llamamos $y$ al nodo que se elimina o se mueve, $y_c$ a su color original y $x$ al nodo (posiblemente $\mathrm{NIL}$) que ocupa el lugar que dejó $y$. La parte de BST es la del borrado ordinario con el sucesor.`,
          t`Si $y_c$ es rojo no se rompe ninguna propiedad: no cambia ninguna cuenta de negros (un rojo no cuenta), ningún rojo pasa a tener padre rojo (si $y$ solo se elimina, sus hijos y su padre eran negros; si se mueve, toma el color de $z$ y sus nuevos vecinos son los de $z$), y la raíz sigue negra (si $z$ era la raíz y $y$ lo sustituye, $y$ toma su color negro).`,
          t`Si $y_c$ es negro, los caminos que pasaban por $y$ pierden un negro. Para compensar, imaginamos que $x$ carga un negro extra, y $\mathrm{eraseFix}$ lo hace desaparecer. Invariante del bucle: $x$ no es la raíz y es negro (“doblemente negro”), y las cuentas de negros de cada camino son las correctas si se cuenta el extra de $x$. Además el hermano $w$ de $x$ no es $\mathrm{NIL}$: los caminos por $x$ tienen al menos dos negros contando el extra, así que los caminos por $w$ también.`,
          t`Caso 1, $w$ rojo: se pinta $w$ de negro y el padre $p$ de $x$ de rojo y se rota en $p$ hacia el lado de $x$. Las cuentas no cambian y $x$ tiene ahora un hermano negro, con $p$ rojo: pasamos a los casos 2, 3 o 4.`,
          t`Caso 2, $w$ negro y sus dos hijos negros: se pinta $w$ de rojo y $x$ pasa a ser $p$. Los caminos por $w$ pierden un negro y quedan iguales a los de $x$ sin contar el extra; el extra sube a $p$, que pasa a ser $x$. Si $p$ era rojo (siempre ocurre tras el caso 1), el bucle termina.`,
          t`Caso 3, $w$ negro con el hijo del lado lejano negro y el del lado cercano rojo: se pinta el cercano de negro, $w$ de rojo y se rota en $w$ alejándolo de $x$. Las cuentas no cambian y el nuevo hermano de $x$ es negro con el hijo lejano rojo: caso 4.`,
          t`Caso 4, $w$ negro con el hijo lejano rojo: $w$ toma el color $c$ de $p$, $p$ y el hijo lejano se pintan de negro, y se rota en $p$ hacia el lado de $x$. Comparando los caminos antes y después: por $x$, antes $c$ (de $p$) más $1$ ($x$ negro) más el extra, y después $c$ ($w$) más $1$ ($p$) más $1$ ($x$), sin extra; por el hijo lejano, antes $c+1+0$ (con $w$ negro y él rojo) y después $c+1$ ($w$ de color $c$ y él negro); por el hijo cercano, antes $c+1$ y después $c+1$ ($w$ de color $c$ y $p$ negro). Todas coinciden, el extra desaparece y el bucle termina con $x\leftarrow\text{raíz}$.`,
          t`Al terminar el bucle, o bien $x$ es la raíz, y el extra se descarta restando uno a todos los caminos por igual, o bien $x$ es rojo, y pintarlo de negro (la última instrucción) absorbe el extra. En ambos casos se cumplen (1)–(5).`,
        ],
      },
      {
        kind: 'corollary',
        title: 'Número de rotaciones',
        body: [
          t`Una inserción hace como mucho 2 rotaciones y un borrado como mucho 3.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`En la inserción solo el caso 1 repite el bucle y no rota; los casos 2 y 3 se dan como mucho una vez, juntos, porque el caso 3 termina: 2 rotaciones como mucho. En el borrado, el caso 2 repite el bucle sin rotar; el caso 1 puede darse una vez y deja $p$ rojo, luego el caso siguiente es el 2 (y se acaba), el 3 o el 4; el 3 va seguido del 4, que termina. El peor camino es 1, 3, 4, con 3 rotaciones.`,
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
        title: 'Tamaño mínimo según la altura negra',
        body: [
          t`El subárbol de un nodo $v$ contiene al menos $2^{bh(v)}-1$ nodos internos (no centinela).`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por inducción sobre la altura de $v$. Si $v=\mathrm{NIL}$, $bh=0$ y hay $0=2^0-1$ nodos. Si no, cada hijo de $v$ tiene altura negra $bh(v)$ (si es rojo) o $bh(v)-1$ (si es negro), así que al menos $bh(v)-1$. Por inducción cada hijo tiene al menos $2^{bh(v)-1}-1$ nodos internos, y el subárbol de $v$ tiene al menos $1+2(2^{bh(v)-1}-1)=2^{bh(v)}-1$.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Altura logarítmica',
        body: [
          t`Un árbol rojinegro con $n$ nodos internos tiene altura $h\le 2\log_2(n+1)$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Sea $h$ el mayor número de nodos internos de un camino de la raíz a $\mathrm{NIL}$. Por (4), entre dos nodos consecutivos del camino no puede haber dos rojos, y por (2) la raíz es negra, así que al menos $\lceil h/2\rceil$ de esos nodos son negros. Por (5), $bh(\text{raíz})\ge h/2$. Por el lema, $n\ge 2^{h/2}-1$, es decir, $h\le 2\log_2(n+1)$.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Coste de las operaciones',
        body: [
          t`Buscar, insertar y borrar cuestan $O(\log n)$ en el peor caso, con $O(1)$ rotaciones por operación.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`La bajada cuesta $O(h)=O(\log n)$. En cada iteración de $\mathrm{insertFix}$ o de $\mathrm{eraseFix}$ que repite el bucle, $z$ o $x$ sube al menos un nivel haciendo trabajo $O(1)$, así que hay como mucho $O(h)$ iteraciones (solo recoloreos). El número de rotaciones es constante por el corolario anterior.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Variante usada',
        body: [
          t`Esta es la versión de CLRS, con centinela y punteros al padre. Existen otras variantes (por ejemplo, el árbol rojinegro inclinado a la izquierda) con otro código y otros casos; no se tratan aquí.`,
        ],
      },
    ],
  },
];
