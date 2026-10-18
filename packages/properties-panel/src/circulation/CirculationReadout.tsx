import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { circulationMetrics } from '@house/project-model';
import { useWorkspace } from '@house/editor-react';
export function CirculationReadout({ element }: { element: Element }): ReactElement {
  const m = circulationMetrics(element, useWorkspace());
  return (
    <>
      <p>
        Rise {m.rise.toFixed(2)} m ·{' '}
        {element.kind === 'stair'
          ? `${String(m.risers)} risers × ${(m.riser * 1000).toFixed(0)} mm · ${(m.tread * 1000).toFixed(0)} mm treads`
          : `${(m.slope * 100).toFixed(1)}% slope`}
      </p>
      <p>
        Schematic geometry. Check headroom, landings, structure, guards and local
        regulations before construction.
      </p>
    </>
  );
}
