import type { Theory } from './types';

const t = String.raw;

export const sackTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          t`El problema es el mismo que en la página anterior: para cada vértice $v$ de un árbol enraizado con un color por vértice, la suma de los colores más frecuentes de su subárbol. Ahora no hay un mapa por vértice. Hay una sola «bolsa», un arreglo global $\mathrm{cnt}$ indexado por color, que durante la ejecución contiene el multiconjunto de colores de un subárbol.`,
          t`La idea es que, al calcular $v$, la bolsa conserve el trabajo hecho para su hijo de subárbol mayor (el pesado), y solo se sumen a mano los vértices de los demás subárboles (los ligeros). Los ligeros se resuelven antes y se vacían, para que no estorben.`,
        ],
      },
      {
        kind: 'definition',
        title: 'Hijo pesado, recorrido de Euler y respuesta',
        body: [
          t`$T_v$ es el subárbol de $v$ y $\mathrm{sz}[v]=|T_v|$. El hijo pesado de $v$ es el hijo $h$ con $\mathrm{sz}[h]$ máximo (el primero, si hay empate); los demás hijos son ligeros. El preprocesamiento recorre el árbol en profundidad y numera los vértices: $\mathrm{tin}[v]$ es el valor del contador al entrar en $v$, $\mathrm{tout}[v]$ el valor al salir, y $\mathrm{ver}[i]$ el vértice con $\mathrm{tin}=i$.`,
          t`$f_v(x)$ es el número de vértices de $T_v$ de color $x$, $\mathrm{best}(v)=\max_x f_v(x)$ y $S(v)=\sum_{x:\,f_v(x)=\mathrm{best}(v)}x$. La bolsa es consistente con un multiconjunto $A$ si $\mathrm{cnt}[x]$ es la multiplicidad de $x$ en $A$, $\mathrm{best}$ es la mayor multiplicidad y $\mathrm{sum}$ es la suma de los colores que la alcanzan. La bolsa vacía ($\mathrm{cnt}$ a cero, $\mathrm{best}=\mathrm{sum}=0$) es consistente con el vacío.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'Un subárbol es un intervalo de ver',
        body: [
          t`$T_v=\{\mathrm{ver}[i]:\mathrm{tin}[v]\le i<\mathrm{tout}[v]\}$, y por tanto $\mathrm{tout}[v]-\mathrm{tin}[v]=\mathrm{sz}[v]$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por inducción sobre la altura. $\mathrm{prep}(v)$ asigna a $v$ la posición $\mathrm{tin}[v]$ y después llama a $\mathrm{prep}$ sobre cada hijo en secuencia; por hipótesis, cada hijo $u$ ocupa un bloque contiguo de $\mathrm{sz}[u]$ posiciones y el siguiente hijo empieza donde acaba el anterior. Nada más asigna posiciones hasta que se fija $\mathrm{tout}[v]$, de modo que $[\mathrm{tin}[v],\mathrm{tout}[v])$ es exactamente $v$ seguido de los bloques de sus hijos.`,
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
        title: 'add conserva la consistencia',
        body: [
          t`Si la bolsa es consistente con $A$, tras $\mathrm{add}(c)$ es consistente con $A\uplus\{c\}$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Sea $f$ la frecuencia de $c$ tras incrementarla: antes era $f-1<f$. Si $f>\mathrm{best}$, $c$ es el único color con frecuencia máxima $f$ y se hace $\mathrm{best}=f$, $\mathrm{sum}=c$. Si $f=\mathrm{best}$, $c$ no estaba entre los que alcanzaban el máximo y ahora sí, y se hace $\mathrm{sum}=\mathrm{sum}+c$. Si $f<\mathrm{best}$, el máximo y quienes lo alcanzan no cambian y no se toca nada.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Contrato de dfs',
        body: [
          t`Si la bolsa está vacía al llamar a $\mathrm{dfs}(v,p,\mathrm{keep})$, entonces al terminar: (a) $\mathrm{res}[x]=S(x)$ para todo $x\in T_v$; (b) si $\mathrm{keep}$ es verdadero, la bolsa es consistente con el multiconjunto de colores de $T_v$; (c) si $\mathrm{keep}$ es falso, la bolsa está vacía.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por inducción sobre $\mathrm{sz}[v]$. El bucle de hijos ligeros llama a $\mathrm{dfs}(u,v,0)$ con la bolsa vacía; por (a) y (c) de la hipótesis, cada llamada deja bien los $\mathrm{res}$ de $T_u$ y la bolsa vacía, de modo que la siguiente llamada también empieza con la bolsa vacía. La llamada al hijo pesado $h$ empieza, por tanto, con la bolsa vacía, y por (a) y (b) deja bien $\mathrm{res}$ en $T_h$ y la bolsa consistente con $T_h$.`,
          t`Ahora los subárboles ligeros $T_u$ son disjuntos entre sí y de $T_h$, y por el lema del intervalo, el bucle $\mathrm{tin}[u]\ldots\mathrm{tout}[u]-1$ suma a la bolsa exactamente los vértices de $T_u$, uno a uno. Por el lema de $\mathrm{add}$, la bolsa pasa a ser consistente con $T_h\uplus\biguplus_u T_u$, y la última suma, $\mathrm{add}(\mathrm{col}[v])$, la deja consistente con $T_v$. Entonces $\mathrm{sum}=S(v)$ y $\mathrm{res}[v]=S(v)$, lo que prueba (a) y, si $\mathrm{keep}$, también (b).`,
          t`Si $\mathrm{keep}$ es falso, la bolsa es consistente con $T_v$, así que contiene exactamente un incremento por cada vértice de $T_v$. El bucle de borrado recorre $\mathrm{ver}[\mathrm{tin}[v]\ldots\mathrm{tout}[v]-1]=T_v$ y resta uno por vértice, lo que deja todos los contadores en cero, y se ponen $\mathrm{best}=\mathrm{sum}=0$: la bolsa queda vacía, que es (c).`,
        ],
      },
      {
        kind: 'remark',
        title: 'Por qué el orden importa',
        body: [
          t`Los ligeros van primero y el pesado último porque el contrato exige que la bolsa esté vacía al entrar. Si el pesado fuera primero, sus datos estarían en la bolsa durante los ligeros, y el borrado de cada ligero (que asume que lo único que hay en la bolsa es su subárbol) dejaría la bolsa mal.`,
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
        title: 'Las aristas ligeras',
        body: [
          t`Si $u$ es un hijo ligero de $w$, entonces $\mathrm{sz}[w]\ge 2\,\mathrm{sz}[u]+1$. En consecuencia, en el camino de cualquier vértice a la raíz hay como mucho $\log_2 n$ aristas ligeras.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Sea $h$ el hijo pesado de $w$. Como $h$ se eligió de tamaño máximo, $\mathrm{sz}[h]\ge\mathrm{sz}[u]$, y como $T_u$, $T_h$ y $w$ son disjuntos, $\mathrm{sz}[w]\ge\mathrm{sz}[u]+\mathrm{sz}[h]+1\ge 2\,\mathrm{sz}[u]+1$. Al subir por una arista ligera el tamaño del subárbol al menos se duplica; subiendo por las demás aristas no disminuye. Parte de al menos 1 y no supera $n$, así que hay como mucho $\log_2 n$ aristas ligeras.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Coste total',
        body: [
          t`Sea $L(x)$ el número de aristas ligeras en el camino de $x$ a la raíz. El algoritmo hace exactamente $n+\sum_x L(x)$ llamadas a $\mathrm{add}$ y $\sum_x L(x)$ borrados, cada una en $O(1)$, así que cuesta $O(n\log n)$ en total.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Un vértice $x$ se suma una vez como color propio. Además se suma en el escaneo de $w$ exactamente cuando $x\in T_u$ para algún hijo ligero $u$ de $w$, es decir, una vez por cada arista ligera $(u,w)$ del camino de $x$ a la raíz (incluida la que sale del propio $x$ si es ligero): $L(x)$ veces. Por otro lado, $x$ se borra cuando se ejecuta el borrado de $\mathrm{dfs}(u,v,0)$ con $x\in T_u$, que ocurre una vez por cada hijo ligero $u$, de modo que $L(x)$ veces; las llamadas con $\mathrm{keep}=1$ (la raíz y los hijos pesados) no borran. Como $L(x)\le\log_2 n$ por el lema, hay a lo sumo $n(1+\log_2 n)$ sumas y $n\log_2 n$ borrados.`,
          t`El preprocesamiento es $O(n)$, y los recorridos de la lista de adyacencia de cada vértice, que son un número constante, suman $O(n)$ en total. Cada suma y cada borrado son $O(1)$ porque la bolsa es un arreglo indexado por color. En total, $O(n\log n)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'La cota es justa y cuándo no cuesta nada',
        body: [
          t`En un árbol binario completo de altura $h$ el hijo izquierdo es el pesado (gana por ser el primero), y una arista es ligera si es de la rama derecha. Solo las $2^h$ hojas ya aportan $h\,2^{h-1}$ a la suma, y $n=2^{h+1}-1$, así que $\sum_x L(x)=\Theta(n\log n)$. En cambio, en un camino no hay aristas ligeras: se hacen exactamente $n$ sumas y ningún borrado.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Frente a la fusión de mapas',
        body: [
          t`Esta versión mueve vértices en lugar de entradas de mapas y paga $O(1)$ por movimiento en lugar de $O(\log n)$. Hace falta que los colores estén en un rango acotado por $O(n)$, lo que siempre se consigue renumerándolos, y la bolsa necesita poder deshacer una suma, algo que la fusión de mapas no necesita.`,
        ],
      },
    ],
  },
];
