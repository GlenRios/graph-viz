import type { Problem } from './types';
import { traversalProblems } from './traversal';
import { shortestPathProblems } from './shortestPaths';
import { spanningTreeProblems } from './spanningTrees';
import { connectivityProblems } from './connectivity';
import { sccProblems } from './scc';
import { dagProblems } from './dag';

/** Problemas resueltos, indexados por el slug del algoritmo. */
export const problems: Record<string, Problem[]> = {
  ...traversalProblems,
  ...shortestPathProblems,
  ...spanningTreeProblems,
  ...connectivityProblems,
  ...sccProblems,
  ...dagProblems,
};
