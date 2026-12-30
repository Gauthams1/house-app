import { useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { useEditorSelection, useWorkspace } from '@house/editor-react';
import { ElementPanel } from './ElementPanel';
import { FirstSteps } from './FirstSteps';
import { FloorFacts } from './FloorFacts';
import type { Ways } from './FloorFacts';
interface Props {
  /** Number of issues with an element, and on the floor that is open. */
  issues: { of: (id: string) => number; onFloor: number };
  ways: Ways;
}
/** The selected element, or the open floor when nothing is selected. */
export function SelectionPanel({ issues, ways }: Props): ReactElement {
  const { element } = useEditorSelection();
  const empty = useWorkspace().elements.length === 0;
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  return (
    <div ref={panel} tabIndex={-1} className="sel-panel">
      {element && (
        <ElementPanel
          key={element.id}
          element={element}
          issues={issues.of(element.id)}
          openIssues={ways.openIssues}
          more={{
            open,
            toggle: (): void => {
              setOpen(!open);
            },
          }}
          deleted={(): void => {
            panel.current?.focus();
          }}
        />
      )}
      {!element && empty && <FirstSteps ways={ways} />}
      {!element && !empty && <FloorFacts issues={issues.onFloor} ways={ways} />}
    </div>
  );
}
