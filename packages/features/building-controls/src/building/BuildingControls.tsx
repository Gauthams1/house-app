import { Button } from '@house/ui';
import type { ReactElement } from 'react';
import { useState } from 'react';
import { useWorkspace } from '@house/editor-react';
import { useBuildingCommand } from '@house/editor-react';
import { PlotSection } from '../plot/PlotSection';
import { LevelControls } from '../levels/LevelControls';
import { NewHouseDialog } from './NewHouseDialog';
export function BuildingControls(): ReactElement {
  const state = useWorkspace();
  const command = useBuildingCommand();
  const [creating, setCreating] = useState(false);
  return (
    <section className="building-controls" aria-label="Building model">
      <h3>House & plot</h3>
      <Button
        type="button"
        disabled={state.readOnly}
        onClick={(): void => {
          setCreating(true);
        }}
      >
        New house
      </Button>
      {state.building ? (
        <>
          <PlotSection />
          <LevelControls />
        </>
      ) : (
        <>
          <p>Convert this plan to a building with a plot and floors.</p>
          <Button
            type="button"
            disabled={state.readOnly}
            onClick={(): void => {
              command({ type: 'initialize' });
            }}
          >
            Set up building
          </Button>
        </>
      )}
      {state.commandError && (
        <p role="alert" className="danger">
          {state.commandError}
        </p>
      )}
      {creating && (
        <NewHouseDialog
          close={(): void => {
            setCreating(false);
          }}
        />
      )}
    </section>
  );
}
