import { useLevelName } from '@house/editor-react';
import type { ReactElement } from 'react';
import type { PlanBounds } from './plan-bounds';
import { usePreferences } from '@house/editor-react';
import { lengthLabel, areaLabel } from '@house/editor-react';
interface Props {
  bounds: PlanBounds;
  scale: number;
}
/** Text, ticks and offsets divide by the plan scale so they stay legible on large plots. */
export function PlanDimensions({ bounds, scale }: Props): ReactElement {
  const p = usePreferences();
  const unit = 1 / Math.max(0.1, scale);
  const width = bounds.width * 50;
  const depth = bounds.depth * 50;
  const text = { fontSize: 12 * unit };
  return (
    <g transform={`translate(${String(bounds.minX * 50)} ${String(bounds.minY * 50)})`}>
      <path className="dimension" d={dimensionPath(width, depth, unit)} />
      <text
        className="dimension-label"
        x={width / 2}
        y={-40 * unit}
        textAnchor="middle"
        style={text}
      >
        {lengthLabel(bounds.width, p)}
      </text>
      <text
        className="dimension-label"
        transform={`translate(${String(-45 * unit)} ${String(depth / 2)}) rotate(-90)`}
        textAnchor="middle"
        style={text}
      >
        {lengthLabel(bounds.depth, p)}
      </text>
      <text
        className="dimension-label"
        x={width / 2}
        y={depth + 40 * unit}
        textAnchor="middle"
        style={text}
      >
        {useLevelName()} · {areaLabel(bounds.width * bounds.depth, p)} envelope
      </text>
    </g>
  );
}
function dimensionPath(width: number, depth: number, unit: number): string {
  const [w, d, tick] = [width, depth, 12 * unit].map(String) as [string, string, string];
  const [near, far] = [String(-30 * unit), String(-36 * unit)];
  const [left, outer] = [String(-35 * unit), String(-41 * unit)];
  return `M0 ${near}h${w} M0 ${far}v${tick} M${w} ${far}v${tick} M${left} 0v${d} M${outer} 0h${tick} M${outer} ${d}h${tick}`;
}
