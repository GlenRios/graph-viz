import { mstBasics } from './mstCommon';
import type { Theory } from './types';

const t = String.raw;

export const kruskalTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'Kruskal ordena las aristas por peso y las examina de menor a mayor. Acepta una arista si une dos componentes distintos del bosque construido hasta ahora, y la descarta si cerraría un ciclo. Una estructura unión-búsqueda (DSU) responde rápido si dos vértices están en el mismo componente.',
        ],
      },
      {
        kind: 'definition',
        title: 'Notación',
        body: [
          t`Sea $A$ el conjunto de aristas aceptadas en cada momento. Los conjuntos del DSU son siempre las componentes conexas de $(V,A)$: al principio cada vértice es un conjunto, y aceptar la arista $xy$ (cuyos extremos están en conjuntos distintos) fusiona exactamente las dos componentes que $xy$ conecta. Por eso $\mathrm{find}(x)=\mathrm{find}(y)$ equivale a que $x$ e $y$ estén conectados por aristas de $A$.`,
          t`La línea 7 rechaza una arista cuando sus extremos ya están conectados; en otro caso la línea 9 las fusiona (el conjunto menor se cuelga del mayor, línea 8) y la arista se acepta.`,
        ],
      },
    ],
  },
  mstBasics,
  {
    id: 'correctitud',
    title: 'Correctitud',
    items: [
      {
        kind: 'lemma',
        title: 'Invariante',
        body: [
          t`Tras examinar cada arista, $A$ no tiene ciclos y está contenido en algún MST. Esto vale para cualquier desempate entre aristas de igual peso.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por inducción sobre las aristas examinadas. Al principio $A=\emptyset$, contenido en cualquier MST. Sea $e=xy$ la arista que se examina.`,
          t`Si se rechaza, $A$ no cambia y el invariante se mantiene.`,
          t`Si se acepta, $x$ e $y$ están en componentes distintos de $(V,A)$; sea $S$ la componente de $x$. Entonces $A\cup\{e\}$ no tiene ciclos (la arista une dos componentes distintas). Veamos que se puede aplicar la propiedad del corte con $(S,V\setminus S)$. El corte respeta $A$, porque una arista de $A$ con un extremo en la componente $S$ tiene el otro extremo en $S$. Además $e$ lo cruza.`,
          t`Falta ver que $e$ tiene peso mínimo entre las aristas que cruzan el corte. Sea $f$ una arista que cruza el corte, distinta de $e$. Si $f$ se examina después de $e$, el orden da $w(f)\ge w(e)$. Si se examinó antes, no pudo ser aceptada (entonces estaría en $A$, y $A$ respeta el corte), así que se rechazó: en ese momento sus extremos ya estaban conectados por aristas de $A$. Como $A$ solo crece, las componentes solo se fusionan, y esos extremos siguen en la misma componente, es decir, ambos en $S$ o ambos fuera. Eso contradice que $f$ cruce el corte. Luego todas las aristas que cruzan el corte pesan al menos $w(e)$, y la propiedad del corte da que $A\cup\{e\}$ está contenido en algún MST.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Correctitud de Kruskal',
        body: [
          t`Si $G$ es conexo, al terminar $A$ es un árbol de expansión mínima, y el valor devuelto es su peso.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Sea $T^*$ un MST con $A\subseteq T^*$ (existe por el invariante). Veamos que $A$ es un árbol de expansión, es decir, que $(V,A)$ es conexo, pues no tiene ciclos.`,
          t`Si el algoritmo salió por el break de la línea 22, entonces $|A|=n-1$ y $A$ no tiene ciclos, luego es un árbol. Si no, examinó todas las aristas. Supongamos que $(V,A)$ no es conexo: como $G$ es conexo, hay una arista $g=xy$ de $G$ con $x$ e $y$ en componentes distintas de $(V,A)$ al final. Como las componentes solo se fusionan, también estaban en componentes distintas cuando se examinó $g$, y entonces se habría aceptado, con lo que $x$ e $y$ estarían conectados. Contradicción.`,
          t`En ambos casos $A$ es un árbol de expansión, así que $|A|=n-1=|T^*|$. Como $A\subseteq T^*$, resulta $A=T^*$. El valor de total es la suma de los pesos de las aristas aceptadas, es decir, $w(A)$.`,
        ],
      },
    ],
  },
  {
    id: 'complejidad',
    title: 'Cota de complejidad',
    items: [
      {
        kind: 'lemma',
        title: 'Altura del DSU',
        body: [
          t`Con unión por tamaño, la profundidad de cualquier vértice es siempre a lo sumo $\log_2$ del número de vértices de su árbol. En particular, cada $\mathrm{find}$ cuesta $O(\log|V|)$, con o sin compresión de caminos.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por inducción sobre las operaciones; además, $\mathrm{sz}[r]$ es el número de vértices del árbol de raíz $r$. Al inicio todos son árboles de un vértice, con profundidad $0=\log_2 1$.`,
          t`Unión: se cuelga el árbol $B$ (con $b$ vértices) de la raíz del árbol $A$ (con $a\ge b$ vértices). Los vértices de $A$ conservan su profundidad y su árbol crece, así que la cota se mantiene. Los de $B$ aumentan su profundidad en 1: $\text{prof}\le\log_2 b+1=\log_2(2b)\le\log_2(a+b)$, y $a+b$ es el tamaño del árbol resultante.`,
          t`Compresión de caminos: solo reduce profundidades y no cambia los tamaños. Como $\mathrm{find}$ recorre un camino de longitud igual a la profundidad, cuesta $O(\log|V|)$.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Tiempo',
        body: [
          t`Kruskal se ejecuta en tiempo $O(|E|\log|V|)$ (en un grafo simple y conexo).`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Ordenar las aristas cuesta $O(|E|\log|E|)$. En un grafo simple $|E|\le|V|^2$, luego $\log|E|\le 2\log|V|$ y la ordenación es $O(|E|\log|V|)$.`,
          t`El bucle examina como mucho $|E|$ aristas. Cada una hace dos $\mathrm{find}$, de coste $O(\log|V|)$ por el lema, y a lo sumo $|V|-1$ de ellas hacen además una fusión de coste $O(1)$. Eso suma $O(|E|\log|V|)$. La inicialización cuesta $O(|V|)$, que es $O(|E|)$ porque $G$ es conexo ($|E|\ge|V|-1$). En total, $O(|E|\log|V|)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Con compresión de caminos',
        body: [
          t`Combinando unión por tamaño y compresión de caminos, un resultado clásico de Tarjan da un coste amortizado de $O(\alpha(|V|))$ por operación del DSU, donde $\alpha$ es la inversa de la función de Ackermann (no se demuestra aquí). Aun así el total sigue siendo $O(|E|\log|V|)$, porque lo domina la ordenación; si las aristas ya vienen ordenadas, el resto es casi lineal.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Memoria',
        body: [
          t`El espacio adicional es $O(|V|+|E|)$: los arreglos $p$ y $\mathrm{sz}$ y la lista ordenada de aristas.`,
        ],
      },
    ],
  },
];
