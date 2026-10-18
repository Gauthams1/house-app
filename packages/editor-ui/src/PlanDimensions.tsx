import { useLevelName } from '@house/editor-react';
import type { ReactElement } from 'react';
import type { PlanBounds } from './plan-bounds';
import { usePreferences } from '@house/editor-react';
import { lengthLabel, areaLabel } from '@house/editor-react';
export function PlanDimensions({ bounds }: { bounds: PlanBounds }): ReactElement {
  const p = usePreferences();
  const width = String(bounds.width * 50);
  const depth = String(bounds.depth * 50);
  return (
    <g transform={`translate(${String(bounds.minX * 50)} ${String(bounds.minY * 50)})`}>
      <path
        className="dimension"
        d={`M0 -30h${width} M0 -36v12 M${width} -36v12 M-35 0v${depth} M-41 0h12 M-41 ${depth}h12`}
      />
      <text className="dimension-label" x={bounds.width * 25} y={-40} textAnchor="middle">
        {lengthLabel(bounds.width, p)}
      </text>
      <text
        className="dimension-label"
        x={bounds.width * 25}
        y={bounds.depth * 50 + 40}
        textAnchor="middle"
      >
        {useLevelName()} · {areaLabel(bounds.width * bounds.depth, p)} envelope
      </text>
    </g>
  );
}
