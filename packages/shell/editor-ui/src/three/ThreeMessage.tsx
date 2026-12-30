import type { ReactElement } from 'react';
import { Button } from '@house/ui';
import { changeAppSession } from '@house/editor-react';
export type Fault = 'webgl' | 'memory' | 'other';
const reasons: Record<Fault, string> = {
  webgl: "WebGL 2 isn't available in this window.",
  memory: 'This view needs more graphics memory than this Mac has free.',
  other: "The house couldn't be drawn. Your project is safe.",
};
function ShowPlan(): ReactElement {
  return (
    <Button
      variant="default"
      onClick={(): void => {
        changeAppSession({ view: 'plan' });
      }}
    >
      Show plan
    </Button>
  );
}
/** Why there is no picture, and what to do about it. */
export function ThreeFault({
  fault,
  retry,
  simplify,
}: {
  fault: Fault;
  retry: () => void;
  /** Lowers the quality, then tries again. */
  simplify: () => void;
}): ReactElement {
  return (
    <div className="three-message" role="alert">
      <h3>3D view couldn&apos;t start.</h3>
      <p>{reasons[fault]}</p>
      <div>
        <ShowPlan />
        <Button onClick={retry}>Try again</Button>
        {fault === 'memory' && <Button onClick={simplify}>Use Fast quality</Button>}
      </div>
    </div>
  );
}
export function ThreeEmpty({ part }: { part: 'house' | 'floor' }): ReactElement {
  const house = part === 'house';
  return (
    <div className="three-message">
      <h3>{house ? 'Nothing to show in 3D yet' : 'No rooms to show here yet'}</h3>
      <p>
        {house ? 'Draw the first room in Plan.' : 'Draw a room on this floor in Plan.'}
      </p>
      <div>
        <ShowPlan />
      </div>
    </div>
  );
}
