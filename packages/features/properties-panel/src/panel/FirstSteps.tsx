import type { ReactElement } from 'react';
import {
  putAway,
  useHand,
  useLevelName,
  usePreferences,
  useWorkspace,
} from '@house/editor-react';
import { Button } from '@house/ui';
import { Facts, Section } from '../fields/Section';
import { sizeText } from './floor-facts';
import type { Ways } from './FloorFacts';
/** An empty project: what to do first, and the plot it stands on. */
export function FirstSteps({ ways }: { ways: Ways }): ReactElement {
  const { building, readOnly } = useWorkspace();
  const preferences = usePreferences();
  return (
    <>
      <h3 className="sel-name">{preferences.projectName}</h3>
      <p className="sel-sub">{useLevelName()} · nothing drawn yet</p>
      {!readOnly && <Steps draw={ways.addRoom} />}
      {building && (
        <Section title="Plot">
          <Facts
            facts={[
              ['Size', sizeText(building.plot, preferences)],
              ['House', sizeText(building.footprint, preferences)],
            ]}
          />
          {!readOnly && (
            <div className="sel-actions">
              <Button variant="outline" onClick={ways.openBuild}>
                Change plot
              </Button>
            </div>
          )}
        </Section>
      )}
    </>
  );
}
function Steps({ draw }: { draw: () => void }): ReactElement {
  const drawing = useHand()?.tool === 'room';
  return (
    <Section title="What to do next">
      <ol className="sel-steps">
        <li>
          <b>Draw the first room.</b> Click the plot to set it down, or drag to draw its
          size.
        </li>
        <li>Add doors and windows. They snap to the walls of a room.</li>
        <li>Add floors, then stairs between them.</li>
        <li>Place furniture from the library.</li>
      </ol>
      <div className="sel-actions" data-keeps-hand>
        <Button
          variant={drawing ? 'outline' : 'default'}
          onClick={drawing ? putAway : draw}
        >
          {drawing ? 'Cancel' : 'Draw the first room'}
        </Button>
      </div>
    </Section>
  );
}
