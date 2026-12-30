import { memo } from 'react';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { ElementShape } from './shapes/ElementShape';
import type { ShapeProps } from './shapes/ElementShape';
import { layerOf } from './shapes/plan-layer';
import { isPlant } from './symbols/symbol-kind';
interface Props extends ShapeProps {
  selected?: boolean;
  /** Read-only drawings, such as project previews, leave out the button role. */
  interactive?: boolean;
}
/** One element in its own place. The drawing handles pointer and keyboard events for all. */
export const PlanElement = memo(function PlanElement({
  selected = false,
  interactive = false,
  ...shape
}: Props): ReactElement {
  const e = shape.element;
  const button = interactive && {
    role: 'button',
    tabIndex: 0,
    'aria-label': `Select ${e.id} ${e.name}`,
    'aria-pressed': selected,
  };
  return (
    <g
      {...button}
      data-id={e.id}
      className={classes(e, selected)}
      transform={`translate(${String(e.x * 50)} ${String(e.y * 50)}) rotate(${String(e.rotation)})`}
    >
      <ElementShape {...shape} />
    </g>
  );
});
function classes(e: Element, selected: boolean): string {
  return [
    `plan-element ${e.kind} layer-${layerOf(e)}`,
    e.architecture && `type-${e.architecture.type}`,
    isPlant(e) && 'plant',
    selected && 'selected',
  ]
    .filter(Boolean)
    .join(' ');
}
