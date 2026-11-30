import type { TheorySection } from './types';

const t = String.raw;

/** Emparejamientos, caminos de aumento (Berge), cobertura de König y Hall; compartido por Kuhn y Hopcroft–Karp. */
export const matchingBasics: TheorySection = {
  id: 'emparejamientos',
  title: 'Emparejamientos, caminos de aumento, König y Hall',
  items: [
    {
      kind: 'definition',
      title: 'Emparejamiento y camino de aumento',
      body: [
        t`Sea $G=(L\cup R,E)$ un grafo bipartito (toda arista une un vértice de $L$ con uno de $R$). Un emparejamiento es un conjunto $M\subseteq E$ en el que ningún vértice es extremo de dos aristas. Un vértice es libre si ninguna arista de $M$ lo toca. $M$ es máximo si ningún emparejamiento tiene más aristas; su tamaño es $\nu(G)$.`,
        t`Un camino $M$-alternante es un camino simple cuyas aristas están alternadamente fuera y dentro de $M$. Un camino de aumento es un camino alternante que empieza y termina en vértices libres. Tiene la forma $x_0\,v_0\,x_1\,v_1\cdots x_k\,v_k$ con $x_i\in L$, $v_i\in R$, aristas $x_iv_i\notin M$ y $v_ix_{i+1}\in M$; tiene $2k+1$ aristas (una más fuera de $M$ que dentro) y, por ser $G$ bipartito, un extremo en $L$ y otro en $R$.`,
      ],
    },
    {
      kind: 'lemma',
      title: 'Aumentar a lo largo de un camino',
      body: [t`Si $P$ es un camino de aumento respecto a $M$, entonces $M\oplus P$ (diferencia simétrica) es un emparejamiento con $|M|+1$ aristas.`],
    },
    {
      kind: 'proof',
      body: [
        t`$P$ tiene $k$ aristas de $M$ y $k+1$ fuera de $M$; al intercambiarlas, el tamaño pasa a $|M|-k+(k+1)=|M|+1$. Un vértice interior de $P$ estaba cubierto por una arista de $M$ de $P$ y ahora lo está por una arista nueva de $P$ (y solo una, porque $P$ es simple). Los dos extremos eran libres y ahora están cubiertos por una arista. Un vértice $y$ fuera de $P$ conserva sus aristas de $M$, y su pareja $z$ tampoco está en $P$: si $z$ fuese interior a $P$, su arista de $M$ en $P$ sería $zy$, y $y$ estaría en $P$; si fuese un extremo, sería libre y no tendría pareja. Así que ningún vértice queda cubierto dos veces.`,
      ],
    },
    {
      kind: 'theorem',
      title: 'Berge',
      body: [t`Un emparejamiento $M$ es máximo si y solo si no existe un camino de aumento respecto a $M$.`],
    },
    {
      kind: 'proof',
      body: [
        t`($\Rightarrow$) Un camino de aumento daría, por el lema, un emparejamiento mayor.`,
        t`($\Leftarrow$) Supongamos que existe un emparejamiento $M'$ con $|M'|>|M|$. En $M\oplus M'$ cada vértice tiene a lo sumo una arista de $M$ y una de $M'$, así que grado $\le 2$: sus componentes son caminos y ciclos, con aristas alternadas entre $M\setminus M'$ y $M'\setminus M$. Los ciclos tienen tantas aristas de cada tipo; como $|M'|>|M|$, algún camino $Q$ tiene una arista más de $M'$ que de $M$, es decir, empieza y termina con aristas de $M'$. Sea $x$ un extremo de $Q$ y $e\in M'\setminus M$ su arista en $Q$. Si $x$ estuviera cubierto por una arista $f\in M$, entonces $f\ne e$, y $f\notin M'$ (si no, $x$ tendría dos aristas de $M'$); luego $f\in M\oplus M'$ y $x$ tendría grado 2 en $Q$, contra ser extremo. Así $x$ es libre respecto a $M$, y $Q$ es un camino de aumento.`,
      ],
    },
    {
      kind: 'definition',
      title: 'Cobertura por vértices',
      body: [t`Una cobertura es un conjunto $K\subseteq L\cup R$ que contiene al menos un extremo de cada arista. Para todo emparejamiento $M$ y toda cobertura $K$ se cumple $|M|\le|K|$: cada arista de $M$ necesita un vértice distinto de $K$.`],
    },
    {
      kind: 'theorem',
      title: 'König',
      body: [t`En un grafo bipartito, el tamaño de un emparejamiento máximo es igual al de una cobertura mínima. Más concretamente, si $M$ es máximo y $Z$ es el conjunto de vértices alcanzables desde los vértices libres de $L$ por caminos alternantes (se sale de $L$ por aristas fuera de $M$ y de $R$ por aristas de $M$), entonces $K=(L\setminus Z)\cup(R\cap Z)$ es una cobertura con $|K|=|M|$.`],
    },
    {
      kind: 'proof',
      body: [
        t`(a) Ningún vértice libre de $R$ está en $Z$: un camino alternante desde un vértice libre de $L$ hasta uno libre de $R$ sería de aumento, y por Berge $M$ no sería máximo. (b) Si $v\in R\cap Z$, su pareja $u$ está en $Z$: a $v$ se llega por una arista fuera de $M$ y se continúa por su arista de $M$, que lleva a $u$. Dicho de otro modo, ninguna arista de $M$ tiene su extremo de $R$ en $Z$ y el de $L$ fuera de $Z$.`,
        t`$K$ es una cobertura. Sea $uv\in E$ con $u\in L$, $v\in R$. Si $u\notin Z$, entonces $u\in K$. Si $u\in Z$ y $uv\notin M$, entonces $v\in Z$ (se sale de $u$ por una arista fuera de $M$), luego $v\in K$. Si $u\in Z$ y $uv\in M$, $u$ no es libre, así que se llegó a $u$ desde su pareja $v$, y $v\in Z\cap R\subseteq K$.`,
        t`$|K|=|M|$. Todo vértice de $K$ está emparejado: los de $L\setminus Z$ no son libres (los libres de $L$ están en $Z$), y los de $R\cap Z$ tampoco, por (a). Ninguna arista de $M$ tiene sus dos extremos en $K$: si $v\in R\cap Z$, su pareja está en $Z$ por (b), luego no está en $L\setminus Z$. Entonces cada vértice de $K$ determina su arista de $M$, y vértices distintos de $K$ determinan aristas distintas, así que $|K|\le|M|$. Junto con $|M|\le|K|$ queda $|K|=|M|$.`,
      ],
    },
    {
      kind: 'theorem',
      title: 'Hall y el violador que muestra la animación',
      body: [
        t`Existe un emparejamiento que cubre todo $L$ si y solo si $|N(S)|\ge|S|$ para todo $S\subseteq L$, con $N(S)$ el conjunto de vecinos de $S$. Además, si $M$ es máximo y $|M|<|L|$, el conjunto $S=Z\cap L$ cumple $N(S)=Z\cap R$ y $|N(S)|=|S|-(|L|-|M|)<|S|$.`,
      ],
    },
    {
      kind: 'proof',
      body: [
        t`($\Rightarrow$) Un emparejamiento que cubre $L$ da una inyección $S\to N(S)$ (cada vértice a su pareja), así que $|S|\le|N(S)|$.`,
        t`($\Leftarrow$, y la afirmación sobre $Z$) Sea $M$ máximo con $|M|<|L|$, de modo que hay vértices libres en $L$, todos en $Z$. Sea $S=Z\cap L$. Si $u\in S$ y $uv\in E$: si $uv\notin M$, $v\in Z$; si $uv\in M$, se llegó a $u$ desde $v$, luego $v\in Z$. Entonces $N(S)\subseteq Z\cap R$. Recíprocamente, todo vértice de $Z\cap R$ se alcanza desde algún vértice de $Z\cap L$ por una arista, así que $N(S)=Z\cap R$.`,
        t`Contemos $Z\cap L$: sus vértices son los $|L|-|M|$ libres de $L$ más los emparejados. Cada emparejado de $Z\cap L$ se alcanzó desde su pareja, que está en $Z\cap R$; y la pareja de cada vértice de $Z\cap R$ está en $Z\cap L$ por (b) de la demostración de König. Así, $M$ da una biyección entre los emparejados de $Z\cap L$ y $Z\cap R$, y $|S|=(|L|-|M|)+|Z\cap R|=(|L|-|M|)+|N(S)|>|N(S)|$. Es decir, si $|M|<|L|$, la condición de Hall falla para $S$; por contrarrecíproco, si Hall se cumple, todo emparejamiento máximo cubre $L$.`,
      ],
    },
  ],
};
