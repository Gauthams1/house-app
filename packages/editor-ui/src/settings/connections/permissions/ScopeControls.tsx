import { Checkbox } from '@house/ui';
import type { ReactElement } from 'react';
import type { mcpScopes } from '@house/desktop-bridge';
import type { McpPolicyEditor } from './useMcpPolicy';
export function ScopeControls({
  scope,
  editor,
}: {
  scope: (typeof mcpScopes)[number];
  editor: McpPolicyEditor;
}): ReactElement {
  return (
    <header className="mcp-category-head">
      <div>
        <h3>{scope.label}</h3>
        <small>{scope.description}</small>
      </div>
      <label>
        Read
        <Checkbox
          aria-label={`${scope.label} read`}
          checked={editor.draft.scopes[scope.id].read}
          disabled={editor.busy}
          onCheckedChange={(e): void => {
            editor.scope(scope.id, 'read', e);
          }}
        />
      </label>
      {scope.writable ? (
        <label>
          Write
          <Checkbox
            aria-label={`${scope.label} write`}
            checked={editor.draft.scopes[scope.id].write}
            disabled={editor.busy}
            onCheckedChange={(e): void => {
              editor.scope(scope.id, 'write', e);
            }}
          />
        </label>
      ) : (
        <small>No write API</small>
      )}
    </header>
  );
}
