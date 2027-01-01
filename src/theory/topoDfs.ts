import { dagBasics } from './dagCommon';
import type { Theory } from './types';

const t = String.raw;

export const topoDfsTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'Se hace un DFS sobre todo el grafo y se apuntan los vértices en el orden en que terminan. Invirtiendo esa lista se obtiene un orden topológico: un vértice termina siempre después de todos los que son alcanzables desde él, así que ha de ir antes que ellos. Con tres colores, el mismo recorrido detecta los ciclos.',
        ],
      },
      {
        kind: 'definition',
        title: 'Colores',
        body: [
          t`Un vértice es WHITE si todavía no se ha visitado, GRAY si su llamada dfs está activa (está en la pila de recursión) y BLACK si su llamada ya terminó. Sea $\mathrm{tin}(v)$ el instante en que empieza dfs($v$) y $\mathrm{tout}(v)$ el instante en que termina. Una arista $u\to v$ examinada desde dfs($u$) es de retroceso si $v$ es GRAY en ese momento.`,
        ],
      },
    ],
  },
  dagBasics,
  {
    id: 'correctitud',
    title: 'Correctitud',
    items: [
      {
        kind: 'lemma',
        title: 'Colores al examinar una arista',
        body: [
          t`Sea $u\to v$ una arista examinada durante dfs($u$). Entonces: (i) si $v$ es WHITE, $v$ termina antes que $u$; (ii) si $v$ es BLACK, $v$ ya terminó, luego termina antes que $u$; (iii) si $v$ es GRAY, $v$ es ancestro de $u$ (o $v=u$) en el árbol DFS.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`(i) Se llama a dfs($v$) desde dfs($u$), así que es una llamada anidada: empieza y termina mientras dfs($u$) está activa. (ii) Es la definición de BLACK; dfs($u$) todavía no ha terminado. (iii) Los vértices GRAY son exactamente los de las llamadas activas, que forman la cadena de la raíz del árbol actual a $u$; $v$ está en esa cadena.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Los ciclos son aristas de retroceso',
        body: [
          t`$G$ tiene un ciclo si y solo si el DFS encuentra alguna arista de retroceso.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`($\Leftarrow$) Si $u\to v$ es de retroceso, $v$ es un ancestro de $u$ (o $v=u$), así que hay un camino de $v$ a $u$ por aristas del árbol, y junto con $u\to v$ forma un ciclo.`,
          t`($\Rightarrow$) Sea $c_0\to c_1\to\dots\to c_{k-1}\to c_0$ un ciclo y sea $c_i$ el primer vértice del ciclo en ser descubierto. En el instante $\mathrm{tin}(c_i)$ los demás vértices del ciclo no están visitados, y el camino $c_i\to c_{i+1}\to\dots\to c_{i-1}$ (índices módulo $k$) es un camino blanco. Por el teorema del camino blanco (página de DFS, que vale igual en grafos dirigidos y para un bosque DFS), todos son descendientes de $c_i$. En particular, $c_{i-1}$ es descendiente de $c_i$ y, cuando se examina su arista $c_{i-1}\to c_i$, la llamada dfs($c_i$) sigue activa: $c_i$ es GRAY y la arista es de retroceso.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Correctitud del orden',
        body: [
          t`Si $G$ es un DAG, para toda arista $u\to v$ se cumple $\mathrm{tout}(v)<\mathrm{tout}(u)$. Por tanto, order invertido es un orden topológico.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`La arista $u\to v$ se examina durante dfs($u$). Como $G$ no tiene ciclos, no hay aristas de retroceso (teorema anterior), así que $v$ no es GRAY: es WHITE o BLACK. En ambos casos, el lema da que $v$ termina antes que $u$.`,
          t`Todos los vértices terminan (el bucle principal inicia un DFS desde cada vértice WHITE), así que order contiene los $n$ vértices. Al invertirlo, el vértice que termina último queda primero y para cada arista $u\to v$, $u$ queda antes que $v$.`,
        ],
      },
      {
        kind: 'corollary',
        title: 'Resultado del algoritmo',
        body: [
          t`Si el DFS no encuentra aristas de retroceso, el orden invertido es un orden topológico; si encuentra una, $G$ tiene un ciclo y no existe orden topológico.`,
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
        title: 'Tiempo',
        body: [t`Con listas de adyacencia, el algoritmo se ejecuta en tiempo $O(|V|+|E|)$.`],
      },
      {
        kind: 'proof',
        body: [
          t`Es un DFS completo, con coste $O(1)$ por arista examinada (una comparación de colores) y por vértice (colorear y añadir a order). Invertir order cuesta $O(|V|)$. Como en la página de DFS, el total es $O(|V|+|E|)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Por qué hacen falta tres colores',
        body: [
          t`Con solo "visitado / no visitado" no se distingue una arista de retroceso de una arista hacia un vértice que ya terminó, y esta última es inofensiva en un grafo dirigido. Distinguir GRAY de BLACK es lo que permite detectar ciclos sin falsos positivos. (En grafos no dirigidos el criterio es otro, porque cada arista se recorre en ambos sentidos.)`,
        ],
      },
      {
        kind: 'remark',
        title: 'Memoria y recursión',
        body: [t`El espacio adicional es $O(|V|)$: colores, order y la pila de llamadas, que puede llegar a profundidad $|V|$.`],
      },
    ],
  },
];
