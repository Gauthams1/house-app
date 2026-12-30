import { useSyncExternalStore } from 'react';
import type { ReactElement } from 'react';
import { useWorkspace } from '@house/editor-react';
import { Button } from '@house/ui';
import { TextField } from '../fields/TextField';
import { Hint } from '../layout/Section';
import { activeProjectName, useSettingsServices } from '../services/SettingsServices';
import type { Access } from './useAccess';
/** The step that starts the server, for everything that waits for it. */
export const START_FIRST = 'Start the server in step 02 first.';
export function useActiveProject(): { name: string | undefined; id: string } {
  const services = useSettingsServices();
  const readName = (): string | undefined => activeProjectName(services);
  const { subscribeProjects, projectId } = services;
  return {
    name: useSyncExternalStore(subscribeProjects, readName, readName),
    id: useSyncExternalStore(subscribeProjects, projectId, projectId),
  };
}
export function ProjectStep(): ReactElement {
  const { name, id } = useActiveProject();
  const floors = useWorkspace().building?.levels.length ?? 1;
  return (
    <>
      <p>
        {name ?? 'Open a project from Projects.'}
        {name && ` · ${String(floors)} ${floors === 1 ? 'floor' : 'floors'}`}
      </p>
      {id && <Hint>Project ID: {id}</Hint>}
      <Hint>
        Use house_get_app_state and house_list_projects to find and open a project. App
        and library actions follow your saved Read and Write permissions. Permission for
        one project ends when you switch; permission for all projects stays.
      </Hint>
    </>
  );
}
const isPort = (text: string): boolean =>
  /^\d+$/.test(text) && Number(text) >= 1024 && Number(text) <= 65535;
export function ServerStep({ access }: { access: Access }): ReactElement {
  const { status, port, setPort, message, busy, toggle, refresh } = access;
  const { running } = status;
  const desktop = Boolean(window.houseDesktop);
  const why = desktop ? undefined : 'connection-needs-desktop';
  return (
    <>
      {desktop ? (
        <p>This Mac only · {running ? 'Running' : 'Stopped'}</p>
      ) : (
        <p className="settings-warning" id={why}>
          The server needs Home for macOS. This browser can only show setup steps.
        </p>
      )}
      <TextField
        label="Port"
        value={running ? new URL(status.endpoint).port : String(port)}
        disabled={running}
        commit={(text): string => {
          if (!isPort(text)) return 'Enter a whole number from 1024 to 65535.';
          setPort(Number(text));
          return '';
        }}
      />
      <div className="settings-line">
        <Button
          type="button"
          variant={running ? 'outline' : 'default'}
          disabled={!desktop || busy}
          aria-describedby={why}
          onClick={(): void => void toggle()}
        >
          {running ? 'Stop server' : 'Start server'}
        </Button>
        <Button
          type="button"
          disabled={!desktop || busy}
          aria-describedby={why}
          onClick={(): void => void refresh()}
        >
          Check status
        </Button>
      </div>
      <Problem text={message} />
      <Hint>
        Stopping cancels the token, so give every assistant the new one after restarting.
      </Hint>
    </>
  );
}
export function TestStep({ access }: { access: Access }): ReactElement {
  const { status, tested, test } = access;
  return (
    <>
      <Button
        type="button"
        variant="default"
        disabled={!status.running || test.busy}
        aria-describedby={status.running ? undefined : 'connection-test-why'}
        onClick={(): void => void test.run()}
      >
        {test.busy ? 'Testing…' : 'Test connection'}
      </Button>
      {!status.running && <small id="connection-test-why">{START_FIRST}</small>}
      <p role="status">{tested ? testText(tested) : 'Not tested.'}</p>
      <Problem text={test.error} />
      <h3>Assistants seen</h3>
      <AssistantsSeen access={access} />
      {!status.clients?.length && (
        <Hint>
          No assistant has connected yet. Set one up, start the server, then check status.
        </Hint>
      )}
      <Hint>
        Assistants name themselves; a past connection doesn't mean one is connected now or
        may edit.
      </Hint>
    </>
  );
}
function testText({ tools, protocolVersion }: NonNullable<Access['tested']>): string {
  return `Tested · ${String(tools.length)} tools · MCP ${protocolVersion}. This is Home's own test, not a connection from your assistant.`;
}
const clock = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
});
export function AssistantsSeen({ access }: { access: Access }): ReactElement | null {
  const { clients } = access.status;
  if (!clients?.length) return null;
  return (
    <ul>
      {clients.map(({ name, version, lastSeenAt }) => (
        <li key={name}>
          {name} {version} · {clock.format(lastSeenAt)}
        </li>
      ))}
    </ul>
  );
}
/** What went wrong, read out at once. */
export function Problem({ text }: { text: string }): ReactElement | null {
  if (!text) return null;
  return (
    <p className="settings-error" role="alert">
      {text}
    </p>
  );
}
