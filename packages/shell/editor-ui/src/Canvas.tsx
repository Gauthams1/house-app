import { useRef } from 'react';
import type { ReactElement } from 'react';
import { useLevelName, useVisibleWorkspace } from '@house/editor-react';
import {
  PlacingOverlay,
  PlanDrawing,
  PlanFigures,
  PlanMarks,
  usePlanCamera,
  usePlanEditor,
  useReveal,
} from '@house/plan-view';
import { CanvasFrame } from './CanvasFrame';
import { PlanStrip } from './PlanStrip';
import { SuggestionGhost } from './workspace/assistant/SuggestionGhost';
import { usePanelLinks } from './workspace/composition/usePanelLinks';
interface Props {
  selected: string;
  select: (id: string) => void;
}
/** The drawing is one stop for the Tab key; the arrow keys go on from there. */
const drawing = {
  role: 'application',
  tabIndex: 0,
  'aria-label':
    'Drawing. Arrow keys go through the elements, Enter selects, Shift+F10 opens the menu.',
};
export function Canvas({ selected, select }: Props): ReactElement {
  const surface = useRef<HTMLDivElement>(null);
  const camera = usePlanCamera(surface, useVisibleWorkspace());
  useReveal(camera);
  const { addRoom } = usePanelLinks();
  const editor = usePlanEditor({ surface, camera, selected, select });
  const { elements, figures, marked, held } = editor;
  const shown = { elements, selected: editor.selected?.id ?? '', view: camera };
  return (
    <>
      <CanvasFrame
        title={`${useLevelName()} canvas`}
        element={editor.selected}
        turn={editor.turn}
      >
        <div className="plan-surface" ref={surface} {...drawing} {...editor.events}>
          <PlanDrawing {...shown} figures={figures.boxes} avoid={editor.avoid} />
          <SuggestionGhost camera={camera} />
          <PlanMarks view={camera} {...{ marked, held }} selected={editor.selected} />
          <PlacingOverlay {...{ camera, select, addRoom }} />
          <PlanFigures
            figures={figures}
            leave={(): void => {
              surface.current?.focus({ preventScroll: true });
            }}
          />
        </div>
      </CanvasFrame>
      <PlanStrip camera={camera} situation={editor.situation} />
    </>
  );
}
