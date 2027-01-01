import type { TheorySection } from './types';

const t = String.raw;

/** Redes, flujos, grafo residual y teorema flujo máximo–corte mínimo; compartido por los tres algoritmos. */
export const flowBasics: TheorySection = {
  id: 'flujo',
  title: 'Redes de flujo y corte mínimo',
  items: [
    {
      kind: 'definition',
      title: 'Red y flujo',
      body: [
        t`Una red es un grafo dirigido $G=(V,E)$ con una capacidad $c(u,v)>0$ en cada arista, un vértice origen $s$ y un sumidero $t\ne s$. Se pone $c(u,v)=0$ si $(u,v)\notin E$, y se supone que $G$ no tiene aristas antiparalelas (si no, el dibujo las superpondría).`,
        t`Un flujo es una función $f:V\times V\to\mathbb{R}$ con tres propiedades: (1) $f(u,v)\le c(u,v)$ (capacidad); (2) $f(u,v)=-f(v,u)$ (antisimetría); (3) $\sum_{v}f(u,v)=0$ para todo $u\notin\{s,t\}$ (conservación). Su valor es $|f|=\sum_{v}f(s,v)$. En el código, e.flow guarda $f(u,v)$ y, por la antisimetría, la arista inversa guarda $-f(u,v)$.`,
      ],
    },
    {
      kind: 'definition',
      title: 'Grafo residual y corte',
      body: [
        t`La capacidad residual es $c_f(u,v)=c(u,v)-f(u,v)$ (en el código, e.cap − e.flow). El grafo residual $G_f$ tiene las aristas con $c_f(u,v)>0$. Si $(u,v)\in E$, entonces $c_f(v,u)=0-f(v,u)=f(u,v)$: la arista inversa permite deshacer flujo ya enviado. Un camino de aumento es un camino simple de $s$ a $t$ en $G_f$.`,
        t`Un corte es una partición $V=S\cup T$ con $s\in S$ y $t\in T$. Su capacidad es $c(S,T)=\sum_{u\in S,\,v\in T}c(u,v)$, y el flujo que lo atraviesa es $f(S,T)=\sum_{u\in S,\,v\in T}f(u,v)$.`,
      ],
    },
    {
      kind: 'lemma',
      title: 'El flujo se mide en cualquier corte',
      body: [t`Para todo flujo $f$ y todo corte $(S,T)$ se cumple $|f|=f(S,T)\le c(S,T)$.`],
    },
    {
      kind: 'proof',
      body: [
        t`Para $u\in S\setminus\{s\}$ se tiene $u\ne t$, luego $\sum_{v\in V}f(u,v)=0$ por conservación. Por tanto $$|f|=\sum_{v\in V}f(s,v)=\sum_{u\in S}\sum_{v\in V}f(u,v)=\sum_{u\in S}\sum_{v\in S}f(u,v)+f(S,T).$$ La primera suma doble es 0: por antisimetría, $f(u,v)$ y $f(v,u)$ aparecen juntos y se cancelan (y $f(u,u)=0$). Así $|f|=f(S,T)$, y como $f(u,v)\le c(u,v)$ en cada término, $f(S,T)\le c(S,T)$.`,
      ],
    },
    {
      kind: 'lemma',
      title: 'Aumentar a lo largo de un camino',
      body: [
        t`Sea $P$ un camino de aumento y $\delta=\min_{(u,v)\in P}c_f(u,v)>0$. Si se define $f'(u,v)=f(u,v)+\delta$ y $f'(v,u)=f(v,u)-\delta$ para cada $(u,v)\in P$, y $f'=f$ en el resto, entonces $f'$ es un flujo con $|f'|=|f|+\delta$.`,
      ],
    },
    {
      kind: 'proof',
      body: [
        t`Capacidad: $f'(u,v)=f(u,v)+\delta\le f(u,v)+c_f(u,v)=c(u,v)$, y $f'(v,u)=f(v,u)-\delta\le f(v,u)\le c(v,u)$. Antisimetría: se cambian ambos valores de cada par en sentidos opuestos. Como $P$ es simple, ningún par aparece dos veces.`,
        t`Conservación: un vértice $x\notin\{s,t\}$ de $P$ tiene una arista de $P$ que sale, $(x,w)$, y una que llega, $(y,x)$. La suma $\sum_v f'(x,v)$ cambia en $+\delta$ por $(x,w)$ y en $-\delta$ por $f'(x,y)=f(x,y)-\delta$, es decir, no cambia. Vértices fuera de $P$ no cambian. En $s$ solo sale una arista de $P$, así que $|f'|=|f|+\delta$.`,
      ],
    },
    {
      kind: 'theorem',
      title: 'Flujo máximo y corte mínimo',
      body: [
        t`Para un flujo $f$ son equivalentes: (a) $f$ es un flujo máximo; (b) $G_f$ no tiene ningún camino de $s$ a $t$; (c) $|f|=c(S,T)$ para algún corte $(S,T)$. En particular, el valor del flujo máximo es igual a la capacidad del corte mínimo.`,
      ],
    },
    {
      kind: 'proof',
      body: [
        t`(a)$\Rightarrow$(b): si hubiera un camino de aumento, el lema anterior daría un flujo de valor $|f|+\delta>|f|$, y $f$ no sería máximo.`,
        t`(b)$\Rightarrow$(c): sea $S$ el conjunto de vértices alcanzables desde $s$ en $G_f$, y $T=V\setminus S$. Por (b), $t\in T$. Para $u\in S$ y $v\in T$ se tiene $c_f(u,v)=0$ (si no, $v$ sería alcanzable), es decir, $f(u,v)=c(u,v)$. Por el lema del corte, $|f|=f(S,T)=c(S,T)$.`,
        t`(c)$\Rightarrow$(a): para cualquier flujo $f'$, el lema del corte da $|f'|\le c(S,T)=|f|$.`,
      ],
    },
    {
      kind: 'remark',
      title: 'El último paso de la animación',
      body: [
        t`La demostración de (b)$\Rightarrow$(c) es exactamente lo que muestra el último paso: los vértices alcanzables desde $s$ en el grafo residual forman $S$, y las aristas de $S$ a $T$ (en verde) están saturadas. Su capacidad total es el valor del flujo. Con capacidades enteras, además, existe un flujo máximo entero, porque cada aumento es un entero.`,
      ],
    },
  ],
};
