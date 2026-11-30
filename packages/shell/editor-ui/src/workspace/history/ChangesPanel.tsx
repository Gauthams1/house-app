import type { ReactElement } from 'react';
import { useWorkspace } from '@house/editor-react';
export function ChangesPanel(): ReactElement {
  const state = useWorkspace();
  return (
    <section aria-label="Document changes">
      <p>
        Revision {state.revision} · {state.past.length} undo steps · {state.future.length}{' '}
        redo steps
      </p>
      <p>
        {state.past.length
          ? 'Document commands are recorded in the current project history.'
          : 'No undo steps in this project session.'}
      </p>
      {state.commandError && <p role="alert">{state.commandError}</p>}
      <small>
        Panel layout changes do not create document history entries. Detailed command
        receipts remain in the MCP workflow.
      </small>
    </section>
  );
}
