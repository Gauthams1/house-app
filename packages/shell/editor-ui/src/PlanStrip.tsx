import type { ReactElement } from 'react';
import { useHandHint } from '@house/editor-react';
import { panelShown, usePanelController } from '@house/panel-system';
import { planHint } from '@house/plan-view';
import type { PlanCamera, PlanEditor } from '@house/plan-view';
import { DrawingStrip } from '@house/workspace-shell';
import { PlanControls } from './PlanControls';
interface Props {
  camera: PlanCamera;
  situation: PlanEditor['situation'];
}
/** What the controls take of the strip, in pixels, and Fit plot alone. */
const WITH_WORDS = { all: 530, plot: 70 };
const WITH_ICONS = { all: 355, plot: 34 };
/** The strip under the plan: what you can do now, and how the plan is shown. */
export function PlanStrip({ camera, situation }: Props): ReactElement {
  const { width } = camera.size;
  const { all, plot } = isWide(width) ? WITH_WORDS : WITH_ICONS;
  const room = width - all + (camera.hasPlot ? 0 : plot);
  const isNamed = useSelectionShown();
  const now = { ...situation, hand: undefined, isNamed, ...useHandHint() };
  // A narrow strip has no room for both. The piece in hand and what is wrong come first.
  const matters = !!now.hand || !!now.problem;
  const isAlone = matters && planHint(now, room) === '';
  return (
    <DrawingStrip hint={planHint(now, isAlone ? width - 90 : room)}>
      {!isAlone && <PlanControls camera={camera} />}
    </DrawingStrip>
  );
}
/** Wide enough for words on the buttons. */
function isWide(width: number): boolean {
  return width > 760;
}
/** The Selection panel is in front, so the strip does not repeat the name. */
function useSelectionShown(): boolean {
  const { layout, focused, narrow } = usePanelController();
  return !focused && panelShown(layout, 'properties', narrow);
}
