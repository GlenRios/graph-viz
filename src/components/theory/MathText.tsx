import { Fragment } from 'react';
import katex from 'katex';

// Separa el texto en trozos: $$...$$ (bloque), $...$ (en línea) y texto normal.
const MATH_PATTERN = /(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/;

function renderTex(tex: string, displayMode: boolean): string {
  return katex.renderToString(tex, { displayMode, throwOnError: false });
}

interface MathTextProps {
  text: string;
}

export function MathText({ text }: MathTextProps) {
  const parts = text.split(MATH_PATTERN);

  return (
    <>
      {parts.map((part, i) => {
        if (part.length >= 4 && part.startsWith('$$') && part.endsWith('$$')) {
          return (
            <span
              key={i}
              dangerouslySetInnerHTML={{ __html: renderTex(part.slice(2, -2), true) }}
            />
          );
        }
        if (part.length >= 2 && part.startsWith('$') && part.endsWith('$')) {
          return (
            <span
              key={i}
              dangerouslySetInnerHTML={{ __html: renderTex(part.slice(1, -1), false) }}
            />
          );
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}
