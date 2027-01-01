import type { Theory } from './types';

const t = String.raw;

export const bellmanFordTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'Bellman–Ford relaja todas las aristas |V|−1 veces. Tras la pasada i, las distancias de los vértices cuyo camino mínimo tiene a lo sumo i aristas ya son correctas. Admite pesos negativos y detecta los ciclos negativos alcanzables desde el origen.',
        ],
      },
      {
        kind: 'definition',
        title: 'Notación',
        body: [
          t`Sea $G=(V,E)$ un grafo dirigido con pesos reales $w(u,v)$, posiblemente negativos, y origen $s$. Un recorrido es una sucesión de aristas consecutivas (puede repetir vértices) y su peso es la suma de los pesos de sus aristas. Definimos $\delta(s,v)$ como el ínfimo de los pesos de los recorridos de $s$ a $v$: vale $\infty$ si $v$ no es alcanzable y $-\infty$ si algún recorrido de $s$ a $v$ pasa por un ciclo de peso negativo.`,
          t`Relajar la arista $uv$ es hacer $\mathrm{dist}[v]\leftarrow\mathrm{dist}[u]+w(u,v)$ si $\mathrm{dist}[u]<\infty$ y ese valor es menor que $\mathrm{dist}[v]$ (líneas 6–8). Una pasada es una iteración del for de la línea 4: relaja todas las aristas, una vez cada una.`,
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
        title: 'Cota superior',
        body: [
          t`En todo momento, $\mathrm{dist}[v]=\infty$ o $\mathrm{dist}[v]$ es el peso de algún recorrido de $s$ a $v$; en particular $\mathrm{dist}[v]\ge\delta(s,v)$. Además, $\mathrm{dist}[v]$ nunca aumenta y $\mathrm{dist}[s]\le 0$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Al principio $\mathrm{dist}[s]=0$ (el recorrido vacío) y el resto vale $\infty$. Cada cambio de $\mathrm{dist}[v]$ es una disminución a $\mathrm{dist}[u]+w(u,v)$ con $\mathrm{dist}[u]$ finito, que es el peso de un recorrido hasta $u$ seguido de la arista $uv$. Como $\delta(s,v)$ es el ínfimo de los pesos de los recorridos, $\mathrm{dist}[v]\ge\delta(s,v)$.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'Propiedad del camino relajado',
        body: [
          t`Sea $P=(s=v_0,v_1,\dots,v_k)$ un camino y supongamos que las aristas $v_0v_1,\,v_1v_2,\dots,v_{k-1}v_k$ se relajan en ese orden, en instantes $t_1<t_2<\dots<t_k$ (pueden intercalarse otras relajaciones). Entonces, a partir de $t_k$, $$\mathrm{dist}[v_k]\le w(P)=\sum_{i=1}^{k}w(v_{i-1},v_i).$$`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Probamos por inducción que, tras $t_i$, $\mathrm{dist}[v_i]\le\sum_{j=1}^{i}w(v_{j-1},v_j)$, y que este valor es finito. Para $i=1$: $\mathrm{dist}[v_0]\le0$ siempre, así que tras relajar $v_0v_1$ queda $\mathrm{dist}[v_1]\le\mathrm{dist}[v_0]+w(v_0,v_1)\le w(v_0,v_1)$.`,
          t`Para $i>1$: tras $t_{i-1}$ se cumple $\mathrm{dist}[v_{i-1}]\le\sum_{j=1}^{i-1}w(v_{j-1},v_j)$, y como $\mathrm{dist}$ no aumenta, sigue valiendo en $t_i$. Al relajar $v_{i-1}v_i$ en $t_i$ queda $\mathrm{dist}[v_i]\le\mathrm{dist}[v_{i-1}]+w(v_{i-1},v_i)$, que es lo que queríamos. Como $\mathrm{dist}$ no aumenta, la desigualdad se mantiene desde entonces.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Sin ciclos negativos',
        body: [
          t`Si ningún ciclo de peso negativo es alcanzable desde $s$, tras las $|V|-1$ pasadas se cumple $\mathrm{dist}[v]=\delta(s,v)$ para todo $v$, y la comprobación final (líneas 12–16) no encuentra ninguna arista relajable, de modo que el algoritmo devuelve true.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Sea $v$ alcanzable. Cualquier recorrido de $s$ a $v$ puede reducirse a un camino sin vértices repetidos quitándole sus ciclos, todos de peso $\ge0$ (son alcanzables desde $s$). Por tanto $\delta(s,v)$ es el peso de un camino $P=(s=v_0,\dots,v_k=v)$ sin vértices repetidos, con $k\le|V|-1$ aristas.`,
          t`En la pasada $j$ se relaja la arista $v_{j-1}v_j$, así que las relajaciones de $v_0v_1,\dots,v_{k-1}v_k$ ocurren en ese orden (cada una en una pasada distinta y posterior). Por la propiedad del camino relajado, tras la pasada $k$ se cumple $\mathrm{dist}[v]\le w(P)=\delta(s,v)$; con la cota superior, $\mathrm{dist}[v]=\delta(s,v)$, y no cambia más. Esto ocurre antes o en la pasada $|V|-1$.`,
          t`Si $v$ no es alcanzable, por la cota superior $\mathrm{dist}[v]=\infty=\delta(s,v)$ siempre.`,
          t`Comprobación final. Sea $uv$ una arista con $\mathrm{dist}[u]<\infty$. Entonces $u$ es alcanzable y $\mathrm{dist}[u]=\delta(s,u)$. Un recorrido mínimo hasta $u$ seguido de la arista $uv$ es un recorrido hasta $v$, luego $\delta(s,v)\le\delta(s,u)+w(u,v)$, es decir, $\mathrm{dist}[v]\le\mathrm{dist}[u]+w(u,v)$. Ninguna arista es relajable.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Ciclos negativos',
        body: [
          t`Si desde $s$ es alcanzable un ciclo de peso negativo, la comprobación final encuentra alguna arista relajable y el algoritmo devuelve false.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Supongamos que devuelve true. Entonces ninguna arista $uv$ con $\mathrm{dist}[u]<\infty$ es relajable, es decir, $$\mathrm{dist}[v]\le\mathrm{dist}[u]+w(u,v).\qquad(*)$$`,
          t`Sea $C=(c_0,c_1,\dots,c_m=c_0)$ un ciclo simple de peso negativo alcanzable desde $s$ (si hay un ciclo negativo, hay uno simple). Cada $c_i$ es alcanzable, y existe un camino de $s$ a $c_i$ con a lo sumo $|V|-1$ aristas; por la propiedad del camino relajado (que no necesita ninguna hipótesis sobre ciclos) tras las $|V|-1$ pasadas $\mathrm{dist}[c_i]$ es finito.`,
          t`Aplicando $(*)$ a las aristas del ciclo, $\mathrm{dist}[c_i]\le\mathrm{dist}[c_{i-1}]+w(c_{i-1},c_i)$ para $i=1,\dots,m$. Sumando, $$\sum_{i=1}^{m}\mathrm{dist}[c_i]\le\sum_{i=1}^{m}\mathrm{dist}[c_{i-1}]+w(C).$$ Como $c_m=c_0$, ambas sumas recorren los mismos vértices del ciclo, son iguales y finitas, luego se cancelan y queda $0\le w(C)$. Contradicción con $w(C)<0$.`,
        ],
      },
      {
        kind: 'corollary',
        title: 'Criterio de decisión',
        body: [
          t`El algoritmo devuelve false si y solo si existe un ciclo de peso negativo alcanzable desde $s$. Cuando devuelve true, $\mathrm{dist}[v]=\delta(s,v)$ para todo $v$.`,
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
        body: [t`Con una lista de aristas, Bellman–Ford se ejecuta en tiempo $O(|V|\cdot|E|)$.`],
      },
      {
        kind: 'proof',
        body: [
          t`Hay $|V|-1$ pasadas, cada una examina las $|E|$ aristas con coste $O(1)$ por arista, y la comprobación final examina otras $|E|$. En total, como máximo $|V|\cdot|E|$ exámenes de aristas, más $O(|V|)$ para la inicialización: $O(|V|\cdot|E|)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Parada anticipada',
        body: [
          t`Si en una pasada completa no cambia ninguna distancia, las pasadas siguientes tampoco cambiarán nada (el estado es idéntico), y se puede parar. Esto no mejora el peor caso, que ocurre cuando las aristas están en un orden desfavorable, como en el ejemplo mostrado.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Memoria',
        body: [t`El espacio adicional es $O(|V|)$ (los arreglos $\mathrm{dist}$ y $\mathrm{par}$).`],
      },
    ],
  },
];
