import type { ReactElement } from 'react';
import { Icon, Button } from '@house/ui';
import { useLevelName } from '@house/editor-react';
export type WorkspaceView = 'plan' | '3d';
export function ViewPanel({
  view,
  setView,
}: {
  view: WorkspaceView;
  setView: (view: WorkspaceView) => void;
}): ReactElement {
  return (
    <section className="house-view-panel">
      <h3>{useLevelName()}</h3>
      <p>Navigate the same building model.</p>
      <Button
        type="button"
        aria-pressed={view === 'plan'}
        onClick={(): void => {
          setView('plan');
        }}
      >
        <Icon name="model" />
        2D Plan
      </Button>
      <Button
        type="button"
        aria-pressed={view === '3d'}
        onClick={(): void => {
          setView('3d');
        }}
      >
        <Icon name="three" />
        3D Model
      </Button>
      <p>
        Use the 3D building-view control for stacked floors, interior, exterior or
        cutaway.
      </p>
      <small>Section drawing generation is not available yet.</small>
    </section>
  );
}
