import { create } from 'zustand';
import type { Step } from '../engine/types';

interface PlayerState {
  steps: Step[];
  index: number;
  playing: boolean;
  /** Milisegundos entre pasos durante la reproducción. */
  delay: number;

  load: (steps: Step[]) => void;
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
  toggle: () => void;
  pause: () => void;
  reset: () => void;
  setDelay: (delay: number) => void;
}

export const usePlayerStore = create<PlayerState>((set) => ({
  steps: [],
  index: 0,
  playing: false,
  delay: 700,

  load: (steps) => set({ steps, index: 0, playing: false }),

  next: () =>
    set(({ index, steps, playing }) => {
      const last = steps.length - 1;
      if (index >= last) return { playing: false };
      const nextIndex = index + 1;
      return { index: nextIndex, playing: playing && nextIndex < last };
    }),

  prev: () => set(({ index }) => ({ index: Math.max(0, index - 1), playing: false })),

  goTo: (index) =>
    set(({ steps }) => ({
      index: Math.min(Math.max(0, index), Math.max(0, steps.length - 1)),
      playing: false,
    })),

  toggle: () =>
    set(({ playing, index, steps }) => {
      if (playing) return { playing: false };
      if (steps.length === 0) return {};
      // Si estamos en el último paso, volvemos a empezar.
      return index >= steps.length - 1 ? { index: 0, playing: true } : { playing: true };
    }),

  pause: () => set({ playing: false }),

  reset: () => set({ index: 0, playing: false }),

  setDelay: (delay) => set({ delay }),
}));