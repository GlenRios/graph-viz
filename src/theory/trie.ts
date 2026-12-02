import type { Theory } from './types';

const t = String.raw;

export const trieTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'Un trie guarda un conjunto de cadenas en un árbol cuyas aristas llevan un carácter. Cada camino que baja desde la raíz deletrea un prefijo, y las palabras que comparten un prefijo comparten también ese tramo del camino. Los nodos no guardan la palabra: está escrita en el camino que lleva a ellos.',
        ],
      },
      {
        kind: 'definition',
        title: 'Trie de un conjunto de palabras',
        body: [
          t`Sea $W$ un conjunto de palabras sobre un alfabeto $\Sigma$. Para una cadena $p$, escribimos $[p]$ para el nodo al que se llega desde la raíz leyendo $p$, si existe. El trie de $W$ cumple tres invariantes:`,
          t`(I1) $[p]$ existe si y solo si $p$ es prefijo de alguna palabra de $W$ (la raíz es $[\varepsilon]$). Desde cada nodo sale como mucho una arista por cada carácter.`,
          t`(I2) $[p]$ está marcado como fin de palabra si y solo si $p\in W$.`,
          t`(I3) Toda hoja del trie está marcada como fin de palabra (no hay ramas muertas), salvo la raíz si $W=\emptyset$.`,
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
        title: 'Recorrido de una cadena',
        body: [
          t`Si el trie cumple (I1), $\mathrm{walk}(s)$ devuelve $[s]$ cuando $s$ es prefijo de alguna palabra y devuelve nulo en otro caso.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Invariante del bucle: tras leer los $i$ primeros caracteres, $t=[s_1\dots s_i]$. Es cierto con $i=0$ ($t$ es la raíz). Si el hijo por $s_{i+1}$ existe, $t$ pasa a ser ese hijo, que es $[s_1\dots s_{i+1}]$. Si no existe, por (I1) $s_1\dots s_{i+1}$ no es prefijo de ninguna palabra, y entonces $s$ tampoco lo es; el recorrido devuelve nulo. Si se leen todos los caracteres, $t=[s]$ existe, y por (I1) $s$ es prefijo de alguna palabra.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Operaciones de consulta e inserción',
        body: [
          t`$\mathrm{search}(w)$ devuelve verdadero si y solo si $w\in W$; $\mathrm{prefix}(p)$ devuelve verdadero si y solo si $p$ es prefijo de alguna palabra de $W$. Tras $\mathrm{insert}(w)$ el trie cumple (I1)–(I3) para $W\cup\{w\}$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Para $\mathrm{prefix}$ basta el lema anterior. Para $\mathrm{search}$: $\mathrm{walk}(w)$ devuelve $[w]$ o nulo; en el primer caso $w\in W$ si y solo si $[w]$ está marcado (I2), y en el segundo $w$ no es ni prefijo, luego tampoco palabra.`,
          t`Inserción: el bucle recorre $w$ creando solo los hijos que faltan, así que al terminar existen los nodos $[w_1\dots w_i]$ para todo $i$ (y los que ya existían no cambian). Los nuevos nodos corresponden a prefijos de $w$, así que (I1) se cumple para $W\cup\{w\}$. Marcar $[w]$ da (I2). Las hojas nuevas solo pueden ser $[w]$, que queda marcada, luego se cumple (I3). Si $w$ ya estaba, no cambia nada.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Borrado',
        body: [
          t`Si el trie cumple (I1)–(I3) para $W$, tras $\mathrm{erase}(w)$ los cumple para $W\setminus\{w\}$. La función devuelve verdadero para un nodo exactamente cuando no está marcado y no le quedan hijos.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Si el camino de $w$ no existe, no se cambia nada y $w\notin W$. Si existe, la llamada a $\mathrm{erase}$ en el nodo $[w_1\dots w_i]$ se resuelve por inducción sobre $|w|-i$. En $i=|w|$ se quita la marca de $[w]$, así que (I2) se cumple para $W\setminus\{w\}$ (si $w\notin W$, no estaba marcado y no cambia nada).`,
          t`Al volver, un hijo se desengancha cuando la llamada recursiva devolvió verdadero, es decir, cuando no está marcado y no tiene hijos. Un nodo así no es prefijo de ninguna palabra restante: no es una palabra (no está marcado) y ninguna palabra restante lo extiende (no tiene hijos, y por (I1) todas las palabras que lo extendieran estarían debajo). Quitarlo mantiene (I1). En cambio, todos los nodos que no se quitan siguen siendo prefijo de alguna palabra restante: o están marcados, o tienen un hijo, y por (I3) hay debajo una hoja marcada. Luego (I1) se cumple para $W\setminus\{w\}$ y (I3) se mantiene: si tras podar un nodo se queda sin hijos y sin marca, también se poda al volver.`,
        ],
      },
    ],
  },
  {
    id: 'complejidad',
    title: 'Complejidad',
    items: [
      {
        kind: 'theorem',
        title: 'Coste',
        body: [
          t`Insertar, buscar, buscar un prefijo y borrar una cadena de longitud $m$ cuestan $O(m)$ pasos de árbol, sin depender del número de palabras guardadas. Con una tabla de $|\Sigma|$ punteros por nodo, cada paso cuesta $O(1)$; con un mapa ordenado, $O(\log|\Sigma|)$. El número de nodos es $1+|\{\text{prefijos no vacíos de palabras de }W\}|\le 1+\sum_{w\in W}|w|$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Cada operación baja a lo sumo $m$ niveles y hace trabajo constante (o logarítmico en $|\Sigma|$) por nivel; el borrado vuelve a subir otros $m$. Por (I1) hay un nodo por cada prefijo, contando el vacío, y una palabra de longitud $m$ aporta como mucho $m$ prefijos no vacíos.`,
        ],
      },
      {
        kind: 'remark',
        title: 'El precio',
        body: [
          t`Con tabla de $|\Sigma|$ punteros por nodo el espacio es $O(|\Sigma|\cdot\sum|w|)$, mucho mayor que el de guardar las palabras. Eso motiva los tries comprimidos, de los que el árbol de sufijos de la página siguiente es un ejemplo.`,
        ],
      },
    ],
  },
];
