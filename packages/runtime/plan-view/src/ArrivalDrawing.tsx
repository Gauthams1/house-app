import type { ReactElement } from 'react';
import { useWorkspace } from '@house/editor-react';
export function ArrivalDrawing(): ReactElement {
  const { elements, activeLevel } = useWorkspace();
  const arrivals = elements.filter((e): boolean => e.circulation?.to === activeLevel);
  return (
    <g
      className="arrival-drawing"
      role="group"
      pointerEvents="none"
      aria-label="Circulation arrivals on active floor"
    >
      {arrivals.map((e): ReactElement => (
        <g
          key={e.id}
          transform={`translate(${String(e.x * 50)} ${String(e.y * 50)}) rotate(${String(e.rotation)})`}
        >
          <rect
            y={e.depth * 50}
            width={e.width * 50}
            height={(e.circulation?.landing ?? 0) * 50}
          />
          <text y={e.depth * 50 - 8}>{e.id} arrival</text>
        </g>
      ))}
    </g>
  );
}
