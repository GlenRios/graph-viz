interface CodePanelProps {
  code: string;
  /** Línea activa (1-indexada). */
  activeLine?: number;
}

export function CodePanel({ code, activeLine }: CodePanelProps) {
  const lines = code.split('\n');

  return (
    <pre className="code-panel">
      <code>
        {lines.map((text, i) => (
          <span key={i} className={`code-line${activeLine === i + 1 ? ' active' : ''}`}>
            <span className="code-num">{i + 1}</span>
            {text}
          </span>
        ))}
      </code>
    </pre>
  );
}
