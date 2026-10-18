import { Button } from '@house/ui';
import type { ReactElement } from 'react';
import type { McpPolicyEditor } from './useMcpPolicy';
export function PolicyActions({ editor }: { editor: McpPolicyEditor }): ReactElement {
  return (
    <div className="mcp-policy-actions">
      <div>
        <strong>
          {editor.dirty
            ? 'Unapplied permission changes'
            : 'Saved policy · no pending changes'}
        </strong>
        <p role="status">{editor.message}</p>
      </div>
      <div>
        <Button
          type="button"
          disabled={editor.busy || !editor.dirty}
          onClick={editor.discard}
        >
          Discard changes
        </Button>
        <Button
          type="button"
          disabled={editor.busy || !editor.loaded || !editor.dirty}
          onClick={(): void => {
            void editor.apply();
          }}
        >
          {editor.busy
            ? 'Saving permissions…'
            : window.houseDesktop
              ? 'Apply native policy'
              : 'Apply browser draft'}
        </Button>
      </div>
    </div>
  );
}
