import type { LegendConfig } from '../../engine/types';
import {
  EDGE_LEGEND_ORDER,
  NODE_LEGEND_ORDER,
  defaultLegend,
  edgeVisuals,
  nodeVisuals,
} from './visuals';

interface LegendProps {
  config?: LegendConfig;
}

export function Legend({ config = defaultLegend }: LegendProps) {
  return (
    <ul className="legend" aria-label="Leyenda">
      {NODE_LEGEND_ORDER.map((state) => {
        const label = config.nodes[state];
        if (!label) return null;
        const v = nodeVisuals[state];
        return (
          <li key={`node-${state}`}>
            <svg width={28} height={28} viewBox="0 0 28 28" aria-hidden="true">
              {v.ring && (
                <circle cx={14} cy={14} r={12} style={{ fill: 'none', stroke: v.ring, strokeWidth: 2 }} />
              )}
              <circle
                cx={14}
                cy={14}
                r={8}
                style={{
                  fill: v.fill,
                  stroke: v.stroke,
                  strokeWidth: v.strokeWidth,
                  strokeDasharray: v.dash,
                }}
              />
            </svg>
            {label}
          </li>
        );
      })}
      {EDGE_LEGEND_ORDER.map((state) => {
        const label = config.edges[state];
        if (!label) return null;
        const v = edgeVisuals[state];
        return (
          <li key={`edge-${state}`}>
            <svg width={28} height={28} viewBox="0 0 28 28" aria-hidden="true">
              <line
                x1={2}
                y1={14}
                x2={26}
                y2={14}
                style={{ stroke: v.stroke, strokeWidth: v.strokeWidth, strokeDasharray: v.dash }}
              />
            </svg>
            {label}
          </li>
        );
      })}
    </ul>
  );
}
