import { memo } from 'react';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { ElementShape } from './shapes/ElementShape';
import type { ShapeProps } from './shapes/ElementShape';
import { layerOf } from './shapes/plan-layer';
import { isPlant } from './symbols/symbol-kind';
interface Props extends ShapeProps {
  selected?: boolean;
  /** Name for people who hear the drawing. Drawings to look at only leave it out. */
  label?: string | undefined;
}
/** One element in its own place. The drawing handles pointer and keyboard events for all. */
export const PlanElement = memo(function PlanElement({
  selected = false,
  label,
  ...shape
}: Props): ReactElement {
  const e = shape.element;
  // The arrow keys move the focus from element to element, not the Tab key.
  const button = label && {
    role: 'button',
    tabIndex: -1,
    'aria-label': label,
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
