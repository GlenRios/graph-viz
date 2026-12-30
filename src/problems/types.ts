import type { TheoryItem } from '../theory/types';

export interface ProblemSample {
  input: string;
  output: string;
  /** Resolución paso a paso del ejemplo; admite matemáticas con $...$. */
  explanation: string[];
}

export interface ProblemLink {
  label: string;
  url: string;
}

export interface Problem {
  id: string;
  title: string;
  /** Párrafos del enunciado; admiten $...$. */
  statement: string[];
  input: string[];
  output: string[];
  constraints: string[];
  samples: ProblemSample[];
  /** Idea de la solución (antes del código). */
  idea: TheoryItem[];
  /** Código C++ completo; es el mismo archivo que se compila en las pruebas. */
  code: string;
  /** Demostración de que el algoritmo resuelve el problema. */
  correctness: TheoryItem[];
  /** Cotas de tiempo y memoria. */
  bounds: TheoryItem[];
  /** Enlaces a problemas de jueces en línea (se irán añadiendo). */
  links?: ProblemLink[];
}
