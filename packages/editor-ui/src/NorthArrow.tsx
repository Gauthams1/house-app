import type { ReactElement } from 'react';
import { useWorkspace } from '@house/editor-react';
export function NorthArrow(): ReactElement {
  const north = useWorkspace().building?.plot.north ?? 0;
  return (
    <g transform={`rotate(${String(north)} 760 38)`}>
      <text className="dimension-label" x="760" y="38">
        ↑ N
      </text>
    </g>
  );
}
