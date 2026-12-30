import { useEffect, useEffectEvent, useRef } from 'react';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { elementCentre } from '@house/project-model';
import { useWorkspace } from '@house/editor-react';
import { viewTransform } from './plan-camera';
import { drawingScale } from './PlanDrawing';
import { PlanElement } from './PlanElement';
import type { PlanCamera } from './usePlanCamera';
interface Props {
  element: Element;
  camera: PlanCamera;
}
/** An element in blue foam where it would stand, over the plan and out of the way of the pointer. */
export function PlanGhost({ element, camera }: Props): ReactElement {
  const { building } = useWorkspace();
  const { width, height } = camera.size;
  const revealed = useRef<Element>(undefined);
  const reveal = useEffectEvent(() => {
    // Once for each place: the view moves by a distance, not to a position.
    if (revealed.current === element) return;
    revealed.current = element;
    camera.reveal(elementCentre(element));
  });
  useEffect(() => {
    reveal();
  }, [element]);
  return (
    <svg
      className="plan plan-ghost"
      viewBox={`0 0 ${String(width)} ${String(height)}`}
      aria-hidden="true"
      {...drawingScale(camera)}
    >
      <g transform={viewTransform(camera)}>
        <PlanElement element={element} building={building} selected />
      </g>
    </svg>
  );
}
