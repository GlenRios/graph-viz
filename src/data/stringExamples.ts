import type { Example } from '../algorithms/registry';
import type { Graph, WordOp } from '../engine/types';

const wordsGraph = (wordOps: WordOp[]): Graph => ({ directed: false, nodes: [], edges: [], wordOps });
const textGraph = (text: string): Graph => ({ directed: false, nodes: [], edges: [], text });

const ins = (word: string): WordOp => ({ kind: 'insert', word });
const sea = (word: string): WordOp => ({ kind: 'search', word });
const pre = (word: string): WordOp => ({ kind: 'prefix', word });
const del = (word: string): WordOp => ({ kind: 'delete', word });

export const trieExamples: Example[] = [
  {
    label: 'Altas, búsquedas y bajas',
    graph: wordsGraph([
      ins('car'), ins('cart'), ins('cat'), ins('do'), ins('dog'),
      sea('car'), sea('ca'), pre('ca'), sea('cab'),
      del('cart'), del('do'), del('dog'),
    ]),
    start: 0,
    caption:
      'Se guardan car, cart, cat, do y dog. «ca» es prefijo pero no palabra (search da false y prefix da true). Al borrar cart solo desaparece la hoja «t»; al borrar do solo se quita su marca, porque dog lo necesita; al borrar dog se poda toda la rama d–o–g.',
  },
  {
    label: 'Prefijos compartidos',
    graph: wordsGraph([ins('tea'), ins('ted'), ins('ten'), ins('to'), ins('inn'), ins('in'), pre('te'), sea('te'), sea('in'), del('in')]),
    start: 0,
    caption: 'Tres palabras comparten el prefijo «te»; «in» es prefijo de «inn», así que borrarla no poda nada.',
  },
];

export const suffixTreeExamples: Example[] = [
  {
    label: 'banana',
    graph: textGraph('banana'),
    start: 0,
    caption: 'El texto banana$ tiene 7 sufijos, y por tanto 7 hojas (el número sobre cada hoja es donde empieza su sufijo). Aparecen enlaces de sufijo entre nodos internos.',
  },
  {
    label: 'abcabxabcd',
    graph: textGraph('abcabxabcd'),
    start: 0,
    caption: 'tras abcab quedan 2 sufijos pendientes; al llegar la x se dividen dos aristas seguidas y se enlazan los nodos nuevos.',
  },
  {
    label: 'aaaa',
    graph: textGraph('aaaa'),
    start: 0,
    caption: 'Todas las letras iguales: casi todas las fases terminan por la regla 3 (el sufijo ya está) y los sufijos pendientes se acumulan hasta que llega el terminador $.',
  },
  {
    label: 'mississippi',
    graph: textGraph('mississippi'),
    start: 0,
    caption: 'Un texto más largo con muchos sufijos repetidos (issi, ssi, i, p...). 12 hojas con el $.',
  },
];
