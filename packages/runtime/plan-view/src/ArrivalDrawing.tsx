import { memo } from 'react';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import type { Building } from '@house/project-model';
import { CirculationShape } from './shapes/CirculationShape';
interface Props {
  elements: Element[];
  level: string;
  building: Building | undefined;
}
/** Stairs and ramps from the next floor, where they arrive, with their landing. */
export const ArrivalDrawing = memo(function ArrivalDrawing({
  elements,
  level,
  building,
}: Props): ReactElement {
  const arrivals = elements.filter((e): boolean => e.circulation?.to === level);
  return (
    <g className="plan-arrivals">
      {arrivals.map((e) => (
        <g
          key={e.id}
          transform={`translate(${String(e.x * 50)} ${String(e.y * 50)}) rotate(${String(e.rotation)})`}
        >
          <CirculationShape element={e} building={building} />
          <rect
            className="landing"
            y={e.depth * 50}
            width={e.width * 50}
            height={(e.circulation?.landing ?? 0) * 50}
          />
        </g>
      ))}
    </g>
  );
});
