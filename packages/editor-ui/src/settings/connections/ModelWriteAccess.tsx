import { Button } from '@house/ui';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { useWorkspace } from '@house/editor-react';
interface Props {
  running: boolean;
  enabled: boolean;
  scope: 'project' | 'session';
  refresh: () => Promise<void>;
}
export function ModelWriteAccess({
  running,
  enabled,
  scope,
  refresh,
}: Props): ReactElement {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { readOnly } = useWorkspace();
  async function update(next: 'project' | 'session' | false): Promise<void> {
    if (busy) return;
    setBusy(true);
    try {
      if (next === false) await window.houseDesktop?.setCommandAccess(false);
      else await window.houseDesktop?.setCommandGrant(next);
      await refresh();
      setError('');
    } catch {
      setError('Could not change model access. Refresh connection status.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section aria-label="Model editing grant">
      <p>
        App navigation and project-library writes use saved category permissions. Model
        edits require this additional grant.
      </p>
      <GrantButtons
        disabled={!running || readOnly || busy}
        enabled={enabled}
        scope={scope}
        update={update}
      />
      <p role="status">
        {enabled && running
          ? `Model edits allowed: ${scope === 'session' ? 'this local session across opened projects' : 'current project only'}.`
          : 'Model editing not granted.'}
      </p>
      <small>
        Project grant clears on project switch. Session grant survives switches. Stop,
        restart and policy Apply revoke either grant. Saved tool/category denials still
        apply; edits require current document revision and create Undo history.
      </small>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}

function GrantButtons({
  disabled,
  enabled,
  scope,
  update,
}: {
  disabled: boolean;
  enabled: boolean;
  scope: Props['scope'];
  update: (scope: Props['scope'] | false) => Promise<void>;
}): ReactElement {
  return (
    <div className="connection-tabs">
      {(['project', 'session'] as const).map((id) => (
        <Button
          type="button"
          key={id}
          disabled={disabled}
          aria-pressed={enabled && scope === id}
          onClick={(): void => {
            void update(enabled && scope === id ? false : id);
          }}
        >
          {id === 'project'
            ? enabled && scope === id
              ? 'Revoke current-project edits'
              : 'Allow current-project edits'
            : enabled && scope === id
              ? 'Revoke local-session edits'
              : 'Allow edits across projects this session'}
        </Button>
      ))}
    </div>
  );
}
