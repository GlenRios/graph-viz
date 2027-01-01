import { useEffect } from 'react';
import { usePlayerStore } from '../../store/playerStore';

const SPEEDS = [
  { label: 'Lenta', delay: 1200 },
  { label: 'Normal', delay: 700 },
  { label: 'Rápida', delay: 300 },
  { label: 'Muy rápida', delay: 120 },
];

export function Controls() {
  const steps = usePlayerStore((s) => s.steps);
  const index = usePlayerStore((s) => s.index);
  const playing = usePlayerStore((s) => s.playing);
  const delay = usePlayerStore((s) => s.delay);
  const { next, prev, goTo, toggle, pause, reset, setDelay } = usePlayerStore.getState();

  // Avanza automáticamente mientras esté reproduciendo.
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => usePlayerStore.getState().next(), delay);
    return () => clearInterval(id);
  }, [playing, delay]);

  const empty = steps.length === 0;
  const last = Math.max(0, steps.length - 1);

  return (
    <div className="controls">
      <div className="controls-buttons">
        <button onClick={reset} disabled={empty || index === 0}>
          ⏮ Inicio
        </button>
        <button onClick={prev} disabled={empty || index === 0}>
          ◀ Anterior
        </button>
        <button onClick={toggle} disabled={empty}>
          {playing ? '⏸ Pausa' : '▶ Reproducir'}
        </button>
        <button
          onClick={() => {
            pause();
            next();
          }}
          disabled={empty || index >= last}
        >
          Siguiente ▶
        </button>
      </div>

      <input
        type="range"
        min={0}
        max={last}
        value={index}
        disabled={empty}
        onChange={(e) => goTo(Number(e.target.value))}
        aria-label="Paso actual"
      />

      <div className="controls-row">
        <span>
          Paso {empty ? 0 : index + 1} / {steps.length}
        </span>
        <label>
          Velocidad{' '}
          <select value={delay} onChange={(e) => setDelay(Number(e.target.value))}>
            {SPEEDS.map((s) => (
              <option key={s.delay} value={s.delay}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
