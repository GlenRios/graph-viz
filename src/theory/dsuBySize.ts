import type { Theory } from './types';

const t = String.raw;

export const dsuBySizeTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'La unión por tamaño decide quién cuelga de quién: siempre se cuelga la raíz del árbol más pequeño de la del más grande. Así, los elementos que bajan un nivel pertenecen a un árbol que, al unirse, al menos duplica su tamaño, y eso no puede ocurrir más de log n veces.',
        ],
      },
      {
        kind: 'definition',
        title: 'Tamaño de un árbol',
        body: [
          t`Se añade el arreglo $\mathrm{sz}$. El invariante nuevo es: (I3) para toda raíz $r$, $\mathrm{sz}[r]$ es el número de elementos de su árbol. Escribimos $\mathrm{depth}(v)$ para el número de aristas entre $v$ y su raíz.`,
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
        title: 'Se conservan los invariantes',
        body: [
          t`Las operaciones conservan (I1), (I2) e (I3), y $\mathrm{find}$, $\mathrm{unite}$ y $\mathrm{same}$ tienen el mismo significado que en el DSU ingenuo.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Es la prueba del ingenuo, con una diferencia: el intercambio solo cambia cuál de las dos raíces $r_a,r_b$ queda de padre, y cualquiera de las dos sirve como raíz del conjunto unido, así que (I1) e (I2) valen igual. Para (I3): tras $\mathrm{parent}[b]=a$ el árbol de $a$ tiene $\mathrm{sz}[a]+\mathrm{sz}[b]$ elementos, y la última línea actualiza $\mathrm{sz}[a]$ a ese valor. Los demás árboles no cambian.`,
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
        title: 'Profundidad y tamaño',
        body: [
          t`En todo momento, si $v$ está en un árbol $T$, entonces $|T|\ge 2^{\mathrm{depth}(v)}$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Por inducción sobre el número de uniones. Al empezar, $\mathrm{depth}(v)=0$ y $|T|=1$. En $\mathrm{unite}$ se cuelga la raíz $b$ de $a$ con $|T_a|\ge|T_b|$. Los elementos del árbol de $a$ conservan su profundidad y su árbol crece: la desigualdad sigue valiendo. Un elemento $v$ del árbol de $b$ aumenta su profundidad en 1, y el nuevo árbol tiene $|T_a|+|T_b|\ge 2|T_b|\ge 2\cdot 2^{\mathrm{depth}_{\text{antes}}(v)}=2^{\mathrm{depth}_{\text{después}}(v)}$ elementos.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Altura logarítmica',
        body: [
          t`Todo árbol tiene altura como mucho $\lfloor\log_2 n\rfloor$. Por tanto $\mathrm{find}$ y $\mathrm{unite}$ cuestan $O(\log n)$, y $m$ operaciones sobre $n$ elementos cuestan $O(n+m\log n)$.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Del lema, $2^{\mathrm{depth}(v)}\le|T|\le n$ para todo $v$, luego $\mathrm{depth}(v)\le\log_2 n$. Cada $\mathrm{find}$ cuesta a lo sumo la altura más 1, $\mathrm{unite}$ hace dos $\mathrm{find}$ y trabajo constante, y los $n$ $\mathrm{make\_set}$ cuestan $O(n)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'La cota es justa',
        body: [
          t`Unir siempre árboles del mismo tamaño la alcanza: con $n=2^k$, $\mathrm{unite}$ por parejas, luego por parejas de parejas, etcétera, produce un árbol binomial de altura exactamente $k=\log_2 n$ (es el segundo ejemplo de esta página). El empate $\mathrm{sz}[a]=\mathrm{sz}[b]$ puede resolverse de cualquier manera sin que se pierda la cota.`,
        ],
      },
    ],
  },
];
