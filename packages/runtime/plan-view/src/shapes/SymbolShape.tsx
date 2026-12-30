import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { planSymbol } from '../symbols/symbol-kind';
/** Furniture is placed by its centre; everything else by its corner. */
export function SymbolShape({ element: e }: { element: Element }): ReactElement {
  const { body, detail } = planSymbol(e);
  const centred = e.kind === 'furniture';
  const shape = (
    <>
      {body && <path className="body" d={body} />}
      {detail && <path className="detail" d={detail} />}
    </>
  );
  if (centred) return shape;
  return (
    <g transform={`translate(${String(e.width * 25)} ${String(e.depth * 25)})`}>
      {shape}
    </g>
  );
}
