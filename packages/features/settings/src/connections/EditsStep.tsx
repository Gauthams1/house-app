import { useId } from 'react';
import type { ReactElement } from 'react';
import { useWorkspace } from '@house/editor-react';
import { Button } from '@house/ui';
import { Hint } from '../layout/Section';
import { Problem, START_FIRST } from './ServerSteps';
import type { Access, EditScope } from './useAccess';
const scopes: [scope: EditScope, label: string][] = [
  ['project', 'Allow edits in this project'],
  ['session', 'Allow edits in all projects'],
];
/** Permission to change the model, on top of the saved tool permissions. */
export function EditsStep({ access }: { access: Access }): ReactElement {
  const { status, edits, allow, permission } = access;
  const { readOnly } = useWorkspace();
  const why = blockedReason(status.running, readOnly);
  const whyId = useId();
  return (
    <>
      <Hint>
        Navigation and library changes follow your category permissions; model edits also
        need permission here.
      </Hint>
      <div role="group" aria-label="Allow model edits" className="connection-scopes">
        {scopes.map(([scope, label]) => (
          <Button
            type="button"
            key={scope}
            variant={scope === 'project' && !edits ? 'default' : 'outline'}
            disabled={permission.busy || Boolean(why)}
            aria-describedby={why ? whyId : undefined}
            aria-pressed={edits === scope}
            onClick={(): void => void allow(edits === scope ? undefined : scope)}
          >
            {label}
          </Button>
        ))}
      </div>
      {why && <small id={whyId}>{why}</small>}
      <EditsNow access={access} stop />
      <Problem text={permission.error} />
      <Hint>
        Permission ends when the server stops or restarts, or you apply new permissions;
        for one project it also ends when you switch. Denied tools stay denied, edits must
        use the latest model, and you can undo them.
      </Hint>
    </>
  );
}
function blockedReason(running: boolean, readOnly: boolean): string {
  if (!running) return START_FIRST;
  return readOnly ? "Reviewers can't allow edits." : '';
}
/** What assistants may edit at this moment, with the way to end it. */
export function EditsNow({
  access: { edits, allow, permission },
  stop,
}: {
  access: Access;
  stop: boolean;
}): ReactElement {
  return (
    <div className="connection-line">
      <p role="status">{editsText(edits)}</p>
      {edits && stop && (
        <Button
          type="button"
          disabled={permission.busy}
          onClick={(): void => void allow(undefined)}
        >
          Stop allowing edits
        </Button>
      )}
    </div>
  );
}
function editsText(edits: EditScope | undefined): string {
  if (!edits) return 'Model edits are off.';
  return edits === 'project'
    ? 'Model edits are on in this project.'
    : 'Model edits are on in all projects.';
}
