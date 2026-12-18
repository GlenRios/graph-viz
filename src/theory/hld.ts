import type { Theory } from './types';

const t = String.raw;

export const hldTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          t`Cada vértice de un árbol enraizado tiene un valor, y se piden el máximo de los valores de un camino entre dos vértices y cambios del valor de un vértice. Un árbol de segmentos responde estas preguntas en $O(\log n)$ sobre un arreglo, pero un camino de un árbol no es un tramo de arreglo.`,
          t`La descomposición heavy-light numera los vértices de modo que el camino de cualquier vértice a la raíz se parte en $O(\log n)$ tramos de posiciones consecutivas, y cada tramo se consulta en el árbol de segmentos.`,
        ],
      },
      {
        kind: 'definition',
        title: 'Hijo pesado, cadena y cabeza',
        body: [
          t`$\mathrm{sz}[v]$ es el tamaño del subárbol de $v$. El hijo pesado de $v$ es su hijo de mayor $\mathrm{sz}$ (el primero en caso de empate); los demás hijos son ligeros. Una arista del padre a un hijo es pesada o ligera según lo sea el hijo.`,
          t`Una cadena es un camino máximo de aristas pesadas. Su vértice más alto es la cabeza, y $\mathrm{head}[v]$ es la cabeza de la cadena de $v$. Las cabezas son la raíz y los hijos ligeros. Cada vértice está en exactamente una cadena.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'Las aristas ligeras',
        body: [
          t`Si $u$ es un hijo ligero de $w$, entonces $\mathrm{sz}[w]\ge 2\,\mathrm{sz}[u]+1$. En consecuencia, el camino de cualquier vértice a la raíz tiene a lo sumo $\log_2 n$ aristas ligeras.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Sea $h$ el hijo pesado de $w$: $\mathrm{sz}[h]\ge\mathrm{sz}[u]$. Como los subárboles de $u$ y $h$ y el vértice $w$ son disjuntos, $\mathrm{sz}[w]\ge\mathrm{sz}[u]+\mathrm{sz}[h]+1\ge2\,\mathrm{sz}[u]+1$. Al subir por una arista ligera el tamaño al menos se duplica, al subir por una pesada no disminuye, y el tamaño va de $1$ como mínimo a $n$ como máximo.`,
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
        title: 'Las cadenas son tramos del arreglo',
        body: [
          t`Cada cadena ocupa posiciones consecutivas, ordenadas por profundidad: si $x$ está en la cadena de cabeza $h$, entonces $\mathrm{pos}[x]-\mathrm{pos}[h]=\mathrm{dep}[x]-\mathrm{dep}[h]$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`En $\mathrm{dfs2}(v,h)$ se asigna $\mathrm{pos}[v]$ y, antes de cualquier otra cosa, se llama a $\mathrm{dfs2}(\mathrm{heavy}[v],h)$, que asigna la siguiente posición libre: $\mathrm{pos}[\mathrm{heavy}[v]]=\mathrm{pos}[v]+1$. Como una cadena es la sucesión $h,\mathrm{heavy}[h],\mathrm{heavy}[\mathrm{heavy}[h]],\dots$, sus posiciones son consecutivas y crecen con la profundidad.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Corrección de la consulta',
        body: [
          t`$\mathrm{query}(u,v)$ devuelve el máximo de los valores de los vértices del camino de $u$ a $v$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Invariante: el camino original es la unión del camino actual entre $u$ y $v$ y los tramos ya consultados, y $\mathrm{res}$ es el máximo de estos últimos.`,
          t`Mientras $\mathrm{head}[u]\ne\mathrm{head}[v]$, tras el intercambio se cumple $\mathrm{dep}[\mathrm{head}[u]]\ge\mathrm{dep}[\mathrm{head}[v]]$. Sea $h=\mathrm{head}[u]$ y $\ell$ el antecesor común más bajo de $u$ y $v$. Se afirma que $\ell$ es un antecesor propio de $h$. Si no lo fuera, $\ell$ estaría en la cadena de $h$ entre $h$ y $u$, y $v$ estaría en el subárbol de $\ell$, luego $h$ sería antecesor de $v$. La cabeza $g=\mathrm{head}[v]$ también lo es y $\mathrm{dep}[g]\le\mathrm{dep}[h]$, así que $g$ es antecesor de $h$ o igual a él, y no puede ser igual, porque las cabezas difieren. La cadena de $g$ contiene todo el camino de $g$ hasta $v$, y por tanto a $h$, de modo que $\mathrm{head}[h]=g\ne h$, absurdo.`,
          t`Por tanto $h\ne\ell$ y $h$ no es la raíz, de modo que $\mathrm{par}[h]$ existe y todos los vértices de $h$ a $u$ están en el camino de $u$ a $v$. Por el lema de las cadenas, ocupan las posiciones $\mathrm{pos}[h],\dots,\mathrm{pos}[u]$, que es el tramo consultado. Reemplazar $u$ por $\mathrm{par}[h]$ conserva el invariante.`,
          t`Cada vuelta sube $u$ estrictamente, así que el bucle termina. Al salir, $u$ y $v$ están en la misma cadena y el camino entre ellos son las posiciones entre $\mathrm{pos}[u]$ y $\mathrm{pos}[v]$, que tras el intercambio por profundidad es el tramo consultado en la última línea.`,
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
          t`El preprocesamiento (los dos recorridos y la construcción del árbol de segmentos) cuesta $O(n)$. Cada $\mathrm{update}$ cuesta $O(\log n)$ y cada $\mathrm{query}$, $O(\log^2 n)$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Cada recorrido visita cada vértice y cada arista una vez. Un $\mathrm{update}$ es una actualización de punto. En $\mathrm{query}$, cada vuelta del bucle sube de $\mathrm{head}[u]$ a $\mathrm{par}[\mathrm{head}[u]]$, es decir, cruza una arista ligera del camino de $u$ o de $v$ a la raíz. Por el lema de las aristas ligeras, a lo sumo $2\log_2 n$ vueltas, cada una con una consulta de $O(\log n)$ en el árbol de segmentos, más una consulta final: $O(\log^2 n)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Variantes',
        body: [
          t`Como $\mathrm{dfs2}$ recorre cada subárbol de forma contigua, el subárbol de $v$ es el intervalo $[\mathrm{pos}[v],\mathrm{pos}[v]+\mathrm{sz}[v])$, por el mismo argumento de inducción del recorrido de Euler, y la misma estructura responde consultas de subárbol en $O(\log n)$. Si los valores están en las aristas, se guarda cada valor en el hijo y la última consulta se hace sobre $[\mathrm{pos}[u]+1,\mathrm{pos}[v]]$, para no contar el valor del antecesor común.`,
        ],
      },
    ],
  },
];
