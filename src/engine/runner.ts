import type { Algorithm, Graph, Step } from './types';

const MAX_STEPS = 5000;

/** Ejecuta un algoritmo completo y devuelve todos sus pasos. */
export function runAlgorithm(algorithm: Algorithm, graph: Graph, start: number): Step[] {
  const steps: Step[] = [];
  for (const step of algorithm(graph, start)) {
    steps.push(step);
    if (steps.length >= MAX_STEPS) {
      throw new Error(`El algoritmo superó el límite de ${MAX_STEPS} pasos.`);
    }
  }
  return steps;
}