import { Button } from '@house/ui';
import type { ReactElement } from 'react';
import { useStore } from 'react-redux';
import type { RootState } from '@house/editor-state';
import { wallQuantities } from '@house/project-model';
import { currentProject, downloadFile } from '../projects/project-transfer';
export function WallQuantitiesPanel(): ReactElement {
  const store = useStore<RootState>();
  function exportWalls(): void {
    const quantities = wallQuantities(currentProject(store));
    downloadFile(
      'house-wall-quantities.json',
      JSON.stringify(
        {
          units: 'metres; area in square metres',
          status: 'schematic; orthogonal shared walls only',
          walls: quantities,
        },
        null,
        2,
      ),
      'application/json',
    );
  }
  return (
    <div className="settings-control">
      <Button type="button" onClick={exportWalls}>
        Export wall quantities
      </Button>
      <small>
        Orthogonal shared walls count once. Net areas subtract hosted openings. This
        schedule is a schematic estimate.
      </small>
    </div>
  );
}
