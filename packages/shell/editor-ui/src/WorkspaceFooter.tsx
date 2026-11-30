import { usePreferences } from '@house/editor-react';
import type { ReactElement } from 'react';
import { useWorkspace } from '@house/editor-react';
export function WorkspaceFooter(): ReactElement {
  const p = usePreferences();
  const state = useWorkspace();
  return (
    <footer>
      <span>
        {p.units} · {p.role} · Schematic model
      </span>
      <span>
        Draft export uses the current model · {state.past.length} undo snapshots
      </span>
      <span>Revision {state.revision}</span>
    </footer>
  );
}
