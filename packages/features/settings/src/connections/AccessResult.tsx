import { useState } from 'react';
import type { ReactElement } from 'react';
import { Button } from '@house/ui';
import { Plate, PlateSection, Result } from '../layout/Result';
import { Hint } from '../layout/Section';
import { EditsNow } from './EditsStep';
import { AssistantsSeen, useActiveProject } from './ServerSteps';
import type { Access } from './useAccess';
/** Who can reach this project now. The open step has its own buttons for the same. */
export function AccessResult({
  access,
  step,
}: {
  access: Access;
  step: number;
}): ReactElement {
  const { status, edits } = access;
  return (
    <Result title="Assistant access" note="This Mac only" left={useActiveProject().name}>
      <Plate>
        <ServerNow access={access} stop={step !== 2} />
        <PlateSection title="Assistants seen">
          {status.clients?.length ? <AssistantsSeen access={access} /> : <p>None</p>}
          <Hint>A past connection does not mean an assistant is connected now.</Hint>
        </PlateSection>
        <PlateSection title="Edit permission">
          <EditsNow access={access} stop={step !== 5} />
          <Hint>
            {status.running
              ? 'Saved tool permissions apply.'
              : 'No access while the server is stopped.'}
          </Hint>
          {edits && (
            <Hint>
              Ends when the server stops or permissions change.
              {edits === 'project' && ' Switching projects also ends access.'}
            </Hint>
          )}
        </PlateSection>
      </Plate>
    </Result>
  );
}
function ServerNow({ access, stop }: { access: Access; stop: boolean }): ReactElement {
  const { status, port, busy, toggle, tested } = access;
  const { running } = status;
  return (
    <PlateSection title="Server">
      <div className="connection-line">
        <p role="status">{running ? 'Running' : 'Stopped'}</p>
        {running && stop && (
          <Button type="button" disabled={busy} onClick={(): void => void toggle()}>
            Stop server
          </Button>
        )}
      </div>
      <code>{running ? status.endpoint : `http://127.0.0.1:${String(port)}/mcp`}</code>
      {running && <CopyToken key={status.token} token={status.token} />}
      <Hint>
        {tested ? 'Tested' : 'Not tested'}
        {running &&
          ` · ${String(status.requests)} ${status.requests === 1 ? 'request' : 'requests'}`}
      </Hint>
    </PlateSection>
  );
}
/** For an assistant that knows the address already and needs the token of this start. */
function CopyToken({ token }: { token: string }): ReactElement {
  const [message, setMessage] = useState('');
  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(token);
      setMessage('Token copied. Keep it out of shared logs.');
    } catch {
      setMessage('The clipboard is not available. Show the token in step 03 instead.');
    }
  }
  return (
    <div className="connection-line">
      <Button type="button" onClick={(): void => void copy()}>
        Copy token
      </Button>
      <p className="settings-hint" role="status">
        {message}
      </p>
    </div>
  );
}
