import { Button } from '@house/ui';
import { useId, useState } from 'react';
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
        busy={busy}
        reason={grantBlockedReason(running, readOnly)}
        enabled={enabled && running}
        scope={scope}
        update={update}
      />
      <p role="status">
        {enabled && running
          ? `Model edits allowed: ${scope === 'session' ? 'this local session across opened projects' : 'current project only'}. Select the pressed option again to revoke.`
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

export function grantBlockedReason(
  running: boolean,
  readOnly: boolean,
): string | undefined {
  if (!running) return 'Start the server in step 02 to grant model edits.';
  return readOnly ? 'Reviewer role blocks edits.' : undefined;
}

function GrantButtons({
  busy,
  reason,
  enabled,
  scope,
  update,
}: {
  busy: boolean;
  reason: string | undefined;
  enabled: boolean;
  scope: Props['scope'];
  update: (scope: Props['scope'] | false) => Promise<void>;
}): ReactElement {
  const reasonId = useId();
  return (
    <>
      <div role="group" aria-label="Model editing scope" className="flex flex-wrap gap-2">
        {(['project', 'session'] as const).map((id) => (
          <Button
            type="button"
            key={id}
            disabled={busy || reason !== undefined}
            aria-describedby={reason ? reasonId : undefined}
            aria-pressed={enabled && scope === id}
            onClick={(): void => {
              void update(enabled && scope === id ? false : id);
            }}
          >
            {id === 'project'
              ? 'Allow edits in the current project'
              : 'Allow edits across projects this session'}
          </Button>
        ))}
      </div>
      {reason && <small id={reasonId}>{reason}</small>}
    </>
  );
}
