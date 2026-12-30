import type { ReactElement } from 'react';
import { useLevelName, usePreferences, useVisibleWorkspace } from '@house/editor-react';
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
  const { elements, building, activeLevel, readOnly } = useVisibleWorkspace();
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
      <Section title="Next">
        <p>
          {readOnly
            ? 'Click a room, door or object to see its details.'
            : 'Click a room, door or object to change it. Or add to this floor:'}
        </p>
        {!readOnly && (
          <div className="sel-actions">
            <Button variant="outline" onClick={ways.addRoom}>
              Add room
            </Button>
            <Button variant="outline" onClick={ways.openLibrary}>
              Open library
            </Button>
          </div>
        )}
      </Section>
    </>
  );
}
