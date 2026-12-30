import type { Theory, TheoryItem, TheoryItemKind } from '../../theory/types';
import { MathText } from './MathText';

const LABELS: Record<TheoryItemKind, string | null> = {
  text: null,
  definition: 'Definición',
  lemma: 'Lema',
  theorem: 'Teorema',
  corollary: 'Corolario',
  remark: 'Observación',
  proof: 'Demostración',
};

function Paragraphs({ body }: { body: string[] }) {
  return (
    <>
      {body.map((paragraph, i) => (
        <p key={i}>
          <MathText text={paragraph} />
        </p>
      ))}
    </>
  );
}

export function Item({ item }: { item: TheoryItem }) {
  if (item.kind === 'proof') {
    return (
      <details className="theory-item theory-proof">
        <summary>Demostración</summary>
        <div className="theory-body">
          <Paragraphs body={item.body} />
          <p className="qed">∎</p>
        </div>
      </details>
    );
  }

  const label = LABELS[item.kind];
  return (
    <div className={`theory-item theory-${item.kind}`}>
      {label && (
        <p className="theory-label">{item.title ? `${label} (${item.title})` : label}</p>
      )}
      <Paragraphs body={item.body} />
    </div>
  );
}

interface TheoryPanelProps {
  theory: Theory;
}

export function TheoryPanel({ theory }: TheoryPanelProps) {
  return (
    <div className="theory">
      <h2 className="theory-title">Fundamento teórico</h2>
      {theory.map((section) => (
        <section key={section.id} className="theory-section">
          <h3>{section.title}</h3>
          {section.items.map((item, i) => (
            <Item key={i} item={item} />
          ))}
        </section>
      ))}
    </div>
  );
}
