import type { ReactElement } from 'react';
import type { Box } from '@house/project-model';
import type { Element } from '@house/editor-state';
import { usePreferences } from '@house/editor-react';
import { overlaps } from '../geometry/clear-floor';
import type { PlanBounds } from '../plan-bounds';
import type { PlanView } from '../plan-camera';
import { dimensionLines } from './dimension-lines';
import type { DimensionText } from './dimension-lines';
interface Props {
  elements: Element[];
  view: PlanView;
  /** Boxes in pixels that cover the drawing; a text that would show only in part is left out. */
  avoid?: Box[] | undefined;
  /** What the first room can stand on, measured as long as there is none. */
  ground?: PlanBounds | undefined;
}
/** The size of the house and of the rooms along two of its faces. */
export function PlanDimensions({
  elements,
  view,
  avoid = [],
  ground,
}: Props): ReactElement {
  const lines = dimensionLines(elements, view, usePreferences(), ground);
  const isClear = ({ box }: DimensionText): boolean =>
    !avoid.some((a) => overlaps(a, box));
  return (
    <g className="plan-dimensions">
      {lines.map(({ id, path, texts, overall }) => (
        <g key={id}>
          <path className="halo" d={path} />
          <path className="string" d={path} />
          {texts.filter(isClear).map(({ text, transform }) => (
            <text
              key={transform}
              className={overall ? 'overall' : ''}
              transform={transform}
            >
              {text}
            </text>
          ))}
        </g>
      ))}
    </g>
  );
}
