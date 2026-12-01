import type { TheorySection } from './types';

const t = String.raw;

/** Definiciones y hechos comunes a todas las páginas de árboles de búsqueda. */
export const treeBasics: TheorySection = {
  id: 'basicos',
  title: 'Árboles de búsqueda y rotaciones',
  items: [
    {
      kind: 'definition',
      title: 'Árbol binario de búsqueda',
      body: [
        t`Un árbol binario es vacío o un nodo con una clave y dos subárboles binarios (izquierdo y derecho). Es de búsqueda (BST) si para cada nodo $v$ todas las claves de su subárbol izquierdo son menores que la clave de $v$ y todas las del derecho son mayores. Suponemos claves distintas.`,
        t`La altura $h(T)$ de un árbol es el número de nodos del camino más largo de la raíz a una hoja, con $h(\emptyset)=0$ (una hoja tiene altura 1). Es la convención de los números que se dibujan sobre los nodos del AVL.`,
      ],
    },
    {
      kind: 'lemma',
      title: 'Recorrido inorden',
      body: [
        t`El recorrido inorden (izquierdo, nodo, derecho) de un BST lista sus claves en orden creciente. Todo árbol binario con esa propiedad es un BST.`,
      ],
    },
    {
      kind: 'proof',
      body: [
        t`Por inducción sobre el número de nodos. Si $T$ tiene raíz $v$ y subárboles $L$ y $R$, el inorden de $T$ es el de $L$, luego $v$, luego el de $R$. Por hipótesis de inducción el inorden de $L$ y el de $R$ están ordenados, y por la definición todas las claves de $L$ son menores que $v$ y todas las de $R$ mayores. Luego la concatenación está ordenada.`,
        t`Recíprocamente, si el inorden de $T$ está ordenado, las claves de $L$ aparecen antes que $v$ y las de $R$ después, es decir, son menores y mayores respectivamente; y $L$ y $R$ cumplen lo mismo por inducción.`,
      ],
    },
    {
      kind: 'lemma',
      title: 'Una rotación conserva el orden',
      body: [
        t`Sea $y$ un nodo con hijo izquierdo $x$. Sean $A$ el subárbol izquierdo de $x$, $B$ su derecho y $C$ el derecho de $y$. La rotación a la derecha en $y$ sustituye el subárbol $y(x(A,B),C)$ por $x(A,y(B,C))$. La rotación a la izquierda es la operación inversa. Ambas conservan el inorden, luego conservan la propiedad de BST, y solo modifican los punteros de $x$, $y$ y de su padre.`,
      ],
    },
    {
      kind: 'proof',
      body: [
        t`El inorden de $y(x(A,B),C)$ es $A,\,x,\,B,\,y,\,C$, y el de $x(A,y(B,C))$ es también $A,\,x,\,B,\,y,\,C$. El resto del árbol no ve ningún cambio, porque el subárbol rotado sigue conteniendo las mismas claves. Por el lema anterior el resultado sigue siendo un BST.`,
      ],
    },
  ],
};
