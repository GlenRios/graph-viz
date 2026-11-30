import type { Theory } from './types';

const t = String.raw;

export const galeShapleyTheory: Theory = [
  {
    id: 'idea',
    title: 'Idea y notación',
    items: [
      {
        kind: 'text',
        body: [
          'En el emparejamiento estable no hay costos sino preferencias: cada uno de $n$ proponentes ordena a los $n$ receptores, y cada receptor ordena a los proponentes. Gale–Shapley hace que los proponentes, por turnos, se declaren al mejor receptor de su lista al que aún no se han declarado. Cada receptor se queda con la mejor propuesta que ha recibido hasta el momento y rechaza las demás. Un rechazado vuelve a la cola y prueba con su siguiente opción.',
        ],
      },
      {
        kind: 'definition',
        title: 'Emparejamiento estable',
        body: [
          t`Un emparejamiento perfecto $M$ entre proponentes y receptores es estable si no tiene pares bloqueantes: un par $(p,r)$ con $M(p)\ne r$ tal que $p$ prefiere $r$ a $M(p)$ y $r$ prefiere $p$ a $M(r)$. Las listas son completas y sin empates. Un receptor $r$ es pareja válida de $p$ si algún emparejamiento estable los une.`,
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
        title: 'Comportamiento de las parejas',
        body: [
          t`(a) La pareja de un receptor, una vez que tiene una, solo cambia por otra que ella prefiere. (b) Cada proponente se declara a los receptores en el orden de su lista, y su pareja actual es siempre el último al que se declaró; así, la pareja de un proponente solo empeora según su lista. (c) Cada proponente está en la cola o comprometido.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`(a) Un receptor comprometido solo acepta (línea 11) si la nueva propuesta tiene mejor posición en su lista. (b) nextP[p] avanza una posición por propuesta y solo se propone estando libre; si la propuesta se acepta, $p$ queda con ese receptor, y si se rechaza (o lo dejan después), $p$ vuelve a la cola. (c) Se saca de la cola a $p$ y al terminar la iteración queda comprometido o vuelve a la cola; quien resulta desplazado (línea 13) también vuelve a la cola.`,
        ],
      },
      {
        kind: 'lemma',
        title: 'Nadie se queda sin opciones',
        body: [
          t`Cuando se saca a un proponente $p$ de la cola, nextP[p]$<n$; es decir, siempre hay una propuesta que hacer. El algoritmo termina tras a lo sumo $n^2$ propuestas con un emparejamiento perfecto.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Supongamos que $p$ ya se ha declarado a los $n$ receptores y está libre. Un receptor que ha recibido alguna propuesta está comprometido desde ese momento (acepta o ya lo estaba, y por (a) nunca queda libre). Así, los $n$ receptores están comprometidos con $n$ proponentes distintos, es decir, con todos, incluido $p$: contradicción con que $p$ está libre. Por tanto nextP[p]$<n$ siempre que se saca a $p$.`,
          t`Cada iteración consume una posición de alguna lista y hay $n\cdot n$ en total, de modo que hay a lo sumo $n^2$ iteraciones. Al terminar, la cola está vacía; por (c), los $n$ proponentes están comprometidos, y el emparejamiento es perfecto.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Estabilidad',
        body: [t`El emparejamiento que devuelve el algoritmo es estable.`],
      },
      {
        kind: 'proof',
        body: [
          t`Supongamos que $(p,r)$ es bloqueante: $p$ prefiere $r$ a su pareja final $M(p)$, y $r$ prefiere $p$ a $M(r)$. Por (b), $p$ se declaró a $r$ antes que a $M(p)$, y en ese momento $r$ lo rechazó, ya fuera en el acto (porque tenía una pareja mejor) o más tarde (cuando lo dejó por otra mejor). En ambos casos, $r$ tenía en ese momento una pareja que prefiere a $p$. Por (a), la pareja final de $r$ es esa o una que ella prefiere aún más, así que $r$ prefiere $M(r)$ a $p$ (no es $p$, pues $p$ terminó con $M(p)\ne r$): contradicción.`,
        ],
      },
      {
        kind: 'theorem',
        title: 'Optimalidad para quien propone',
        body: [
          t`Todo proponente obtiene a su mejor pareja válida: el receptor mejor situado en su lista entre todos los que están unidos a él en algún emparejamiento estable. En particular, el resultado no depende del orden en que se saque de la cola a los proponentes.`,
        ],
      },
      {
        kind: 'proof',
        body: [
          t`Afirmación: ningún proponente es rechazado por una pareja válida (rechazado incluye ser dejado). Si no, tomemos el primer instante en que un receptor $r$ rechaza a un proponente $p$ y $r$ es pareja válida de $p$; sea $S$ un emparejamiento estable con $S(p)=r$. En ese momento $r$ rechaza a $p$ por otro proponente $q$ que prefiere a $p$ (o porque ya tenía a $q$ y es mejor): $q$ está o queda comprometido con $r$, y $q$ se ha declarado a $r$. Sea $r'=S(q)\ne r$, pareja válida de $q$. Como $q$ se declara en orden de su lista, si $r'$ estuviera antes que $r$ en la lista de $q$, $q$ ya se habría declarado a $r'$ y habría sido rechazado por una pareja válida antes que este instante, contra la elección. Así $q$ prefiere $r$ a $r'$. Además $r$ prefiere $q$ a $p=S(r)$. Entonces $(q,r)$ es un par bloqueante de $S$, contra su estabilidad.`,
          t`Sea ahora $r^*$ la mejor pareja válida de $p$. Para pasar de $r^*$ a un receptor posterior de su lista, $p$ tendría que ser rechazado por $r^*$, y eso no ocurre. Así, su pareja final está en su lista en $r^*$ o antes. Pero la pareja final es una pareja válida (el resultado es estable, por el teorema anterior) y $r^*$ es la mejor de las válidas, luego es $r^*$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Existencia y receptores',
        body: [
          t`El algoritmo demuestra que siempre existe un emparejamiento estable. Además, el resultado $M$ es el peor posible para los receptores: si existiera un emparejamiento estable $S$ con $r$ prefiriendo $M(r)=p$ a $S(r)$, entonces $S(p)\ne r$, y como $r=M(p)$ es la mejor pareja válida de $p$, $p$ prefiere $r$ a $S(p)$. Entonces $(p,r)$ bloquearía $S$, contra su estabilidad. Intercambiando los papeles se obtiene el emparejamiento óptimo para los receptores.`,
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
        title: 'Tiempo y espacio',
        body: [t`El algoritmo se ejecuta en tiempo $O(n^2)$ y usa espacio $O(n^2)$.`],
      },
      {
        kind: 'proof',
        body: [
          t`Precalcular rank[r][p] a partir de las listas de los receptores cuesta $O(n^2)$ (una pasada por cada lista). Después, cada iteración del bucle de la línea 6 hace $O(1)$ operaciones (una propuesta, una comparación de rangos y a lo sumo una inserción en la cola), y hay a lo sumo $n^2$ iteraciones. Las listas y rank ocupan $O(n^2)$.`,
        ],
      },
      {
        kind: 'remark',
        title: 'Lo que no es código',
        body: [
          t`El último paso de la animación comprueba que no hay pares bloqueantes; es una verificación, no parte del algoritmo. El dibujo solo contiene las propuestas ya hechas, con el compromiso actual de cada proponente.`,
        ],
      },
    ],
  },
];
