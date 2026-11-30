import { ConfirmationDialog, Input, Button } from '@house/ui';
import type { ReactElement } from 'react';
import { useState } from 'react';
import { useBuildingCommand } from '@house/editor-react';
export function NewHouseDialog({ close }: { close: () => void }): ReactElement {
  const [upper, setUpper] = useState(1);
  const [basements, setBasements] = useState(1);
  const command = useBuildingCommand();
  return (
    <ConfirmationDialog title="Create house" close={close}>
      <p>
        Creates a 24 × 20 m illustrative plot and an empty ground floor. The current
        project can be restored with Undo. Save it first to keep a separate copy.
      </p>
      <label>
        Upper floors
        <Input
          type="number"
          min="0"
          max="20"
          value={upper}
          onChange={(e): void => {
            setUpper(e.target.valueAsNumber);
          }}
        />
      </label>
      <label>
        Basements
        <Input
          type="number"
          min="0"
          max="20"
          value={basements}
          onChange={(e): void => {
            setBasements(e.target.valueAsNumber);
          }}
        />
      </label>
      <Button type="button" onClick={close}>
        Cancel
      </Button>
      <Button
        type="button"
        disabled={!validFloorCount(upper) || !validFloorCount(basements)}
        onClick={(): void => {
          command({ type: 'new', upper, basements });
          close();
        }}
      >
        Create house
      </Button>
    </ConfirmationDialog>
  );
}

function validFloorCount(value: number): boolean {
  return Number.isInteger(value) && value >= 0 && value <= 20;
}
