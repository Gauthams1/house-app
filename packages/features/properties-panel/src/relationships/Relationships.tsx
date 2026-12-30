import { useRef } from 'react';
import type { ReactElement } from 'react';
import { attachmentSupported } from '@house/project-model';
import { Button } from '@house/ui';
import { useSelected } from '../edit/SelectedElement';
import { AttachmentForm } from './AttachmentForm';
import { Impact } from './Impact';
import { useCommandPreview } from './useCommandPreview';
/** Attaching to another element, and turning the walls of rooms into elements. */
export function Relationships(): ReactElement | null {
  const { element, building, readOnly } = useSelected();
  if (!building || readOnly) return null;
  if (attachmentSupported(element)) return <Attachment />;
  return element.kind === 'room' && !element.wallBindings ? <SeparateWalls /> : null;
}
function Attachment(): ReactElement {
  const { element } = useSelected();
  const part = useRef<HTMLDivElement>(null);
  const staged = useCommandPreview(part);
  return (
    <div
      ref={part}
      tabIndex={-1}
      role="group"
      aria-label="Attachment"
      className="sel-group"
    >
      <h5>Attachment</h5>
      <p className="sel-note">
        What is attached moves and turns with the element that carries it. This is not a
        check of fit or support.
      </p>
      <AttachmentForm
        key={JSON.stringify(element.attachment)}
        stage={staged.stage}
        edited={staged.drop}
      />
      <Impact staged={staged} />
    </div>
  );
}
function SeparateWalls(): ReactElement {
  const { elements } = useSelected();
  const part = useRef<HTMLDivElement>(null);
  const staged = useCommandPreview(part);
  const done = elements.some((e) => e.wallBindings);
  return (
    <div
      ref={part}
      tabIndex={-1}
      role="group"
      aria-label="Walls as elements"
      className="sel-group"
    >
      <h5>Walls as elements</h5>
      <p className="sel-note">
        Turns the walls of all rooms into elements that you can select and move. A wall
        between two rooms becomes one element. Doors and windows stay where they are.
      </p>
      <div className="sel-actions">
        <Button
          variant="outline"
          disabled={done}
          onClick={(): void => {
            staged.stage({ type: 'topology-migrate' });
          }}
        >
          Preview separate walls
        </Button>
      </div>
      <Impact
        staged={staged}
        refused="These walls can’t be separated: some rooms overlap, are turned or share only part of a wall."
      />
    </div>
  );
}
