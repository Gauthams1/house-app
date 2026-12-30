import type { ReactElement } from 'react';
import { FloorNavigation } from './FloorNavigation';
import { usePanelController } from '@house/panel-system';
import { Icon, Button } from '@house/ui';
interface Props {
  view: 'plan' | '3d';
  setView: (view: 'plan' | '3d') => void;
}
export function DesignViewBar({ view, setView }: Props): ReactElement {
  const { dispatch } = usePanelController();
  return (
    <div className="viewbar">
      <div className="view-mode" role="group" aria-label="Drawing view">
        <Button
          type="button"
          aria-pressed={view === 'plan'}
          onClick={(): void => {
            setView('plan');
          }}
        >
          <Icon name="plan" />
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
          Whole house 3D
        </Button>
      </div>
      <FloorNavigation
        showPlan={(): void => {
          setView('plan');
        }}
      />
      <Button
        type="button"
        aria-controls="house-panel-assets"
        onClick={(): void => {
          dispatch({ type: 'open', id: 'assets' });
        }}
      >
        <Icon name="library" />
        Add assets
      </Button>
    </div>
  );
}
