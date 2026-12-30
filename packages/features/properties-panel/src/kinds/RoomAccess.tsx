import { useState } from 'react';
import type { ReactElement } from 'react';
import { elementLabel } from '@house/editor-state';
import type { EditorStore, Element } from '@house/editor-state';
import { changeAppSession, useEditorStore } from '@house/editor-react';
import { hasOutsideRoute } from '@house/project-model';
import { Button, Problem } from '@house/ui';
import { capital } from '../edit/words';
import { useSelected } from '../edit/SelectedElement';
import { ElementLink } from '../fields/LinkRow';
import { Section } from '../fields/Section';
import { addDoor, addWindow } from '../openings/add-opening';
import { focusHeading } from '../panel/focus-heading';
/** The doors and windows of a room, doors from other rooms, and ways to add more. */
export function RoomAccess(): ReactElement {
  const { element: room, elements, building, readOnly } = useSelected();
  const nameOf = (id: string): string | undefined =>
    elements.find((e): boolean => e.id === id)?.name;
  const own = elements.filter((e): boolean => e.opening?.roomId === room.id);
  const into = elements.filter((e): boolean => e.opening?.destinationId === room.id);
  return (
    <Section title="Access">
      <p>
        {hasOutsideRoute(room.id, elements)
          ? 'Has a route outside by doors or stairs.'
          : 'No route outside by doors or stairs yet.'}
      </p>
      <div>
        {own.map((e) => (
          <ElementLink
            key={e.id}
            element={e}
            text={elementLabel(e, nameOf)}
            note={mark(e)}
          />
        ))}
        {into.map((e) => (
          <ElementLink
            key={e.id}
            element={e}
            text={`Door from ${nameOf(e.opening?.roomId ?? '') ?? 'outside'}`}
            note={mark(e)}
          />
        ))}
      </div>
      {!readOnly && <AddOpenings room={room} windows={Boolean(building)} />}
      <p className="sel-note">
        {!readOnly && 'Select a door to set its wall and where it leads. '}
        Not a building regulations check.
      </p>
    </Section>
  );
}
/** Windows of a room often share a name, so they show their wall. */
function mark(e: Element): string {
  if (e.kind === 'window' && e.opening) return capital(e.opening.wall);
  return e.id.length < 8 ? e.id : '';
}
interface AddProps {
  room: Element;
  /** Windows need a building; older files have none. */
  windows: boolean;
}
function AddOpenings({ room, windows }: AddProps): ReactElement {
  const store = useEditorStore();
  const [full, setFull] = useState<Element>();
  const add = (put: (store: EditorStore, room: Element) => string | undefined): void => {
    const id = put(store, room);
    setFull(id ? undefined : room);
    if (!id) return;
    changeAppSession({ selected: id });
    focusHeading();
  };
  return (
    <>
      <div className="sel-actions">
        <Button
          variant="outline"
          onClick={(): void => {
            add(addDoor);
          }}
        >
          Add door
        </Button>
        {windows && (
          <Button
            variant="outline"
            onClick={(): void => {
              add(addWindow);
            }}
          >
            Add window
          </Button>
        )}
      </div>
      <Problem
        text={full === room ? 'No wall of this room has enough free space.' : ''}
      />
    </>
  );
}
