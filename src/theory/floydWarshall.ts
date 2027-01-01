import type { Theory } from './types';

const t = String.raw;

export const floydWarshallTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'Floyd–Warshall calcula la distancia entre todos los pares de vértices. Para k = 0, 1, …, n−1 permite usar el vértice k como intermedio y comprueba, para cada par (i, j), si pasar por k mejora el mejor camino conocido.',
        ],
      },
      {
        kind: 'definition',
        title: 'Notación',
        body: [
          t`Sea $G=(V,E)$ un grafo dirigido con $V=\{0,\dots,n-1\}$ y pesos reales. Suponemos que no tiene ciclos de peso negativo. Un camino es una sucesión de vértices sin repetir; sus vértices intermedios son todos menos los dos extremos. $\delta(i,j)$ es el mínimo peso de un camino de $i$ a $j$ ($\infty$ si no existe), y $\delta(i,i)=0$.`,
          t`Para $0\le k\le n$, $D^{(k)}[i][j]$ es el mínimo peso de un camino de $i$ a $j$ cuyos vértices intermedios están todos en $\{0,\dots,k-1\}$ ($\infty$ si no existe). $D^{(0)}$ es la matriz inicial del algoritmo (diagonal 0, peso mínimo de la arista $ij$ si existe, $\infty$ en otro caso) y, como todo camino tiene sus intermedios en $\{0,\dots,n-1\}$, $D^{(n)}[i][j]=\delta(i,j)$.`,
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
        title: 'Invariante del bucle exterior',
        body: [
          t`Si al comenzar la iteración $k$ del bucle de la línea 2 la matriz $d$ es igual a $D^{(k)}$, al terminar esa iteración $d$ es igual a $D^{(k+1)}$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Paso 1: la fila $k$ y la columna $k$ no cambian durante la iteración $k$. Como $d=D^{(k)}$ al empezar, $d[k][k]=0$ (el único camino de $k$ a $k$ es el vacío, pues un camino no repite vértices). Al actualizar $d[i][k]$ se compara $d[i][k]+d[k][k]=d[i][k]$ con $d[i][k]$, que no es una mejora; análogamente con $d[k][j]$. Por tanto, aunque el algoritmo actualice $d$ sobre la propia matriz, en todas las comparaciones de la iteración $k$ los valores $d[i][k]$ y $d[k][j]$ son los de $D^{(k)}$.`,
          t`Paso 2: por lo anterior, al terminar la iteración, $$d[i][j]=\min\big(D^{(k)}[i][j],\;D^{(k)}[i][k]+D^{(k)}[k][j]\big),$$ donde el segundo término se omite si alguno de los dos sumandos es $\infty$ (línea 5). Falta ver que esto es $D^{(k+1)}[i][j]$.`,
          t`($\ge$) Sea $p$ un camino de $i$ a $j$ con intermedios en $\{0,\dots,k\}$. Si $k$ no es intermedio de $p$, sus intermedios están en $\{0,\dots,k-1\}$ y $w(p)\ge D^{(k)}[i][j]$. Si $k$ es intermedio, al separar $p$ por $k$ quedan un camino de $i$ a $k$ y uno de $k$ a $j$, ambos con intermedios en $\{0,\dots,k-1\}$, luego $w(p)\ge D^{(k)}[i][k]+D^{(k)}[k][j]$. En ambos casos $w(p)$ es al menos el mínimo de arriba.`,
          t`($\le$) El valor $D^{(k)}[i][j]$ es el peso de un camino con intermedios en $\{0,\dots,k-1\}\subseteq\{0,\dots,k\}$, así que $D^{(k+1)}[i][j]\le D^{(k)}[i][j]$. Por otro lado, concatenar un camino mínimo de $i$ a $k$ con uno de $k$ a $j$ (ambos con intermedios en $\{0,\dots,k-1\}$) da un recorrido de $i$ a $j$ de peso $D^{(k)}[i][k]+D^{(k)}[k][j]$ que puede repetir vértices. Quitándole los ciclos, todos de peso $\ge0$ porque no hay ciclos negativos, queda un camino de $i$ a $j$ con intermedios en $\{0,\dots,k\}$ y peso no mayor. Luego $D^{(k+1)}[i][j]$ también es menor o igual que esa suma.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Correctitud',
        body: [
          t`Al terminar, $d[i][j]=\delta(i,j)$ para todo par $(i,j)$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Antes de la primera iteración $d=D^{(0)}$ por la inicialización. Aplicando el invariante $n$ veces, después de la iteración $n-1$ se cumple $d=D^{(n)}$, que es $\delta$.`,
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
        title: 'Tiempo y memoria',
        body: [
          t`Floyd–Warshall se ejecuta en tiempo $\Theta(n^3)$ y usa espacio $\Theta(n^2)$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Los tres bucles anidados ejecutan exactamente $n$ iteraciones cada uno, y el cuerpo cuesta $O(1)$. En total hay $n^3$ iteraciones del cuerpo, independientemente del grafo. La matriz $d$ ocupa $n^2$ celdas y no se necesita más memoria, porque la actualización se hace sobre la propia matriz (paso 1 del invariante).`,
        ],
      },
      {
        kind: 'remark',
        title: 'Hipótesis',
        body: [
          t`La demostración usa que no hay ciclos de peso negativo. Si los hubiera, el invariante deja de cumplirse y los valores de $d$ pueden carecer de significado; el código mostrado no los detecta.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Frente a otras opciones',
        body: [
          t`Para grafos dispersos con pesos no negativos suele convenir ejecutar Dijkstra desde cada vértice. Floyd–Warshall destaca por su sencillez, porque admite pesos negativos y porque devuelve las distancias entre todos los pares con tres bucles.`,
        ],
      },
    ],
  },
];
