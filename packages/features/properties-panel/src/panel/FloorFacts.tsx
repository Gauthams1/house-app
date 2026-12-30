import type { ReactElement } from 'react';
import {
  isDrawn,
  putAway,
  useHand,
  useLevelName,
  usePreferences,
  useVisibleWorkspace,
} from '@house/editor-react';
import type { Hand } from '@house/editor-react';
import { Button } from '@house/ui';
import { counted } from '../edit/words';
import { LinkRow } from '../fields/LinkRow';
import { Facts, Section } from '../fields/Section';
import { floorFacts } from './floor-facts';
export interface Ways {
  addRoom: () => void;
  openLibrary: () => void;
  openIssues: () => void;
  /** Opens Build, where the size of the plot is set. */
  openBuild: () => void;
}
interface Props {
  /** Number of issues on this floor. */
  issues: number;
  ways: Ways;
}
/** Nothing is selected: facts about the floor and what to do next. */
export function FloorFacts({ issues, ways }: Props): ReactElement {
  const { elements, building, activeLevel } = useVisibleWorkspace();
  const preferences = usePreferences();
  return (
    <>
      <h3 className="sel-name">{useLevelName()}</h3>
      <p className="sel-sub">Floor · nothing selected</p>
      <Section title="This floor">
        <Facts
          facts={floorFacts({ building, floor: activeLevel }, elements, preferences)}
        />
      </Section>
      {issues > 0 && (
        <div className="sel-part">
          <LinkRow
            icon="issues"
            text={`${counted(issues, 'issue')} on this floor`}
            open={ways.openIssues}
          />
        </div>
      )}
      <Next ways={ways} />
    </>
  );
}
/** What to do now. On an empty floor the drawing itself says how to start. */
function Next({ ways }: { ways: Ways }): ReactElement | null {
  const { elements, readOnly } = useVisibleWorkspace();
  const hand = useHand();
  if (!hand && !elements.length) return null;
  return (
    <Section title="Next">
      <p>{nextStep(hand, readOnly)}</p>
      {!readOnly && (
        <div className="sel-actions" data-keeps-hand>
          <Button variant="outline" onClick={hand ? putAway : ways.addRoom}>
            {hand ? 'Cancel' : 'Add room'}
          </Button>
          {!hand && (
            <Button variant="outline" onClick={ways.openLibrary}>
              Open library
            </Button>
          )}
        </div>
      )}
    </Section>
  );
}
/** The strip under the drawing says where the piece in hand is, and what is wrong there. */
function nextStep(hand: Hand | null, readOnly: boolean): string {
  if (hand && isDrawn(hand))
    return 'Click the drawing to set it down, or drag to draw its size.';
  if (hand) return 'Click the drawing to set it down.';
  return readOnly
    ? 'Click a room, door or object to see its details.'
    : 'Click a room, door or object to change it. Or add to this floor:';
}
