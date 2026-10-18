import { Button } from '@house/ui';
import type { ReactElement } from 'react';
import type { ModelElement, BuildingCommand } from '@house/project-model';
export function TopologyMigration({
  element,
  elements,
  readOnly,
  stage,
}: {
  element: ModelElement;
  elements: ModelElement[];
  readOnly: boolean;
  stage: (command: BuildingCommand) => void;
}): ReactElement {
  if (element.kind !== 'room' || element.wallBindings) return <></>;
  return (
    <section>
      <h3>Independent shared walls</h3>
      <p>
        Create stable walls from this project’s rectangular rooms. Exact coincident
        boundaries merge into one wall; doors and windows retain their locations. Review
        the impact before Apply.
      </p>
      <p>
        Export a project copy first if you want a separate legacy file. Migration is one
        Undo entry. Overlapping, angled or partially shared boundaries require resolution
        before migration.
      </p>
      <Button
        type="button"
        disabled={readOnly || elements.some((e) => !!e.wallBindings)}
        onClick={(): void => {
          stage({ type: 'topology-migrate' });
        }}
      >
        Preview explicit walls
      </Button>
    </section>
  );
}
