import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
export function CirculationShape({ element }: { element: Element }): ReactElement {
  const w = element.width * 50,
    d = element.depth * 50;
  return (
    <g>
      <rect width={w} height={d} />
      {element.kind === 'stair' ? (
        Array.from({ length: 12 }, (_, n): ReactElement => (
          <path key={n} d={`M0 ${String((n * d) / 12)}H${String(w)}`} />
        ))
      ) : (
        <path d={`M${String(w / 2)} ${String(d - 5)}V5 m-8 12 8 -12 8 12`} />
      )}
    </g>
  );
}
