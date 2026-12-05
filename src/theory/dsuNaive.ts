import type { Theory } from './types';

const t = String.raw;

export const dsuNaiveTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'Un DSU (conjuntos disjuntos, union-find) mantiene una partición de los elementos 0 … n − 1 y responde dos preguntas: ¿están a y b en el mismo conjunto? y unir el conjunto de a con el de b. Cada conjunto es un árbol cuyas aristas apuntan al padre; la raíz es el representante del conjunto, y dos elementos están juntos si y solo si tienen la misma raíz.',
        ],
      },
      {
        kind: 'definition',
        title: 'Bosque de conjuntos',
        body: [
          t`El estado es un arreglo $\mathrm{parent}[0..n-1]$. Un elemento $r$ con $\mathrm{parent}[r]=r$ es una raíz. El invariante es:`,
          t`(I1) Siguiendo $\mathrm{parent}$ desde cualquier elemento se llega a una raíz (no hay ciclos), de modo que el grafo es un bosque.`,
          t`(I2) Los árboles del bosque son exactamente los conjuntos de la partición que se quiere representar.`,
        ],
      },
    ],
  },
  {
    id: 'correctitud',
    title: 'Correctitud',
    items: [
      {
        kind: 'theorem',
        title: 'Las operaciones respetan el invariante',
        body: [
          t`Tras $\mathrm{make\_set}$ sobre todos los elementos, (I1) e (I2) valen para la partición en singletones. $\mathrm{find}(x)$ devuelve la raíz del árbol de $x$ y no cambia el bosque. Si $\mathrm{find}(a)\ne\mathrm{find}(b)$, $\mathrm{unite}(a,b)$ deja en el bosque la partición en la que los conjuntos de $a$ y $b$ se han fundido; si son iguales, no hace nada.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Con todos los $\mathrm{parent}[v]=v$, cada elemento es un árbol de un solo nodo, y es la partición en singletones. Por (I1), el bucle de $\mathrm{find}$ termina, y cuando para, $\mathrm{parent}[x]=x$: $x$ es la raíz de su árbol (en cada paso se sube dentro del mismo árbol).`,
          t`En $\mathrm{unite}$, sean $r_a=\mathrm{find}(a)$ y $r_b=\mathrm{find}(b)$. Si $r_a=r_b$, $a$ y $b$ ya están en el mismo árbol. Si no, $\mathrm{parent}[r_a]=r_b$ cuelga el árbol completo de $r_a$ bajo $r_b$: el resultado sigue siendo un bosque (no se crea un ciclo, porque $r_b$ no es descendiente de $r_a$ al estar en otro árbol), y los dos árboles se han convertido en uno cuya raíz es $r_b$. Los demás árboles no cambian, así que se cumple (I2).`,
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
        title: 'Coste y peor caso',
        body: [
          t`$\mathrm{find}$ y $\mathrm{unite}$ cuestan $O(h)$, con $h$ la altura del árbol, y $h$ puede llegar a $n-1$. Una secuencia de $m$ operaciones puede costar $\Theta(mn)$ en el peor caso.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`$\mathrm{find}$ hace tantos pasos como aristas hay hasta la raíz, y una altura de $n-1$ es posible: con $\mathrm{unite}(0,1),\mathrm{unite}(1,2),\dots,\mathrm{unite}(n-2,n-1)$, cada unión cuelga la raíz $i$ bajo $i+1$, con lo que $\mathrm{parent}[i]=i+1$ y el árbol es un camino. Entonces $\mathrm{find}(0)$ recorre $n-1$ aristas, y repetirlo $m-n+1$ veces cuesta $\Theta(mn)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'El mismo conjunto, otro coste',
        body: [
          t`El segundo ejemplo de esta página forma el mismo conjunto uniendo siempre contra 0 y obtiene altura 1. La altura depende del orden de las uniones, y no hay forma de controlarla sin decidir quién cuelga de quién; eso es lo que hacen las dos páginas siguientes.`,
        ],
      },
    ],
  },
];
