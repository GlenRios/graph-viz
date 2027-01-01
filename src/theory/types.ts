export type TheoryItemKind =
  | 'text'
  | 'definition'
  | 'lemma'
  | 'theorem'
  | 'corollary'
  | 'remark'
  | 'proof';

export interface TheoryItem {
  kind: TheoryItemKind;
  /** Nombre opcional, p. ej. "Alcanzabilidad". */
  title?: string;
  /** Párrafos; admiten matemáticas con $...$ (en línea) y $$...$$ (en bloque). */
  body: string[];
}

export interface TheorySection {
  id: string;
  title: string;
  items: TheoryItem[];
}

export type Theory = TheorySection[];
