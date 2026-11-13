import { Input, Button, StatusMessage } from '@house/ui';
import { ConnectionViews } from './ConnectionViews';
import { useSyncExternalStore } from 'react';
import { activeProjectName, useSettingsServices } from '../../services/SettingsServices';
import type { ReactElement } from 'react';
import { useWorkspace } from '@house/editor-react';
import { ModelWriteAccess } from './ModelWriteAccess';
import { useConnection } from './useConnection';
import { SetupStep } from './SetupStep';
import { ClientSetup } from './ClientSetup';
import { ConnectionDiagnostics } from './ConnectionDiagnostics';
import { ConnectionPrompts } from './ConnectionPrompts';
import { ConnectionHelp } from './ConnectionHelp';
const nativeNoticeId = 'connection-native-required';
export function ConnectionsPanel(): ReactElement {
  const connection = useConnection();
  return (
    <div className="settings-control connection-setup">
      <p>
        Control Home through one local MCP server: navigate pages, manage projects and
        read or edit models using saved permissions. Model editing has a separate grant.
      </p>
      {!window.houseDesktop && (
        <p className="connection-notice" id={nativeNoticeId}>
          Native app required. Open Home for macOS to run the MCP server. This browser can
          show setup instructions, but cannot start the service.
        </p>
      )}
      <ConnectionViews refresh={connection.refresh}>
        <ProjectStep />
        <ServerStep connection={connection} />
        <SetupStep number="03" title="Configure your client">
          <ClientSetup
            key={connection.status.token}
            status={connection.status}
            port={connection.port}
          />
        </SetupStep>
        <SetupStep number="04" title="Verify the server and client">
          <ConnectionDiagnostics
            key={connection.status.token}
            status={connection.status}
            refresh={connection.refresh}
          />
        </SetupStep>
        <SetupStep number="05" title="Choose model editing scope">
          <ModelWriteAccess
            key={String(connection.status.running)}
            running={connection.status.running}
            enabled={connection.status.writeEnabled === true}
            scope={connection.status.grantScope ?? 'project'}
            refresh={connection.refresh}
          />
        </SetupStep>
        <SetupStep number="06" title="Ask your client to work">
          <ConnectionPrompts />
        </SetupStep>
        <ConnectionHelp />
      </ConnectionViews>
    </div>
  );
}
function ServerStep({
  connection: c,
}: {
  connection: ReturnType<typeof useConnection>;
}): ReactElement {
  return (
    <SetupStep number="02" title="Start the app-wide local server">
      <p>
        Loopback HTTP MCP ·{' '}
        {c.status.running
          ? `${c.status.endpoint} · ${String(c.status.requests)} requests`
          : 'Stopped'}
      </p>
      <label>
        Local port
        <Input
          type="number"
          min={1024}
          max={65535}
          value={c.status.running ? new URL(c.status.endpoint).port : c.port}
          disabled={c.status.running}
          onChange={(e): void => {
            c.setPort(Number(e.target.value));
          }}
        />
      </label>
      <ServerButtons c={c} />
      {c.message && <StatusMessage error>{c.message}</StatusMessage>}
      <ServerNotice />
    </SetupStep>
  );
}

function ServerButtons({ c }: { c: ReturnType<typeof useConnection> }): ReactElement {
  const describedBy = window.houseDesktop ? undefined : nativeNoticeId;
  return (
    <>
      <Button
        type="button"
        disabled={!window.houseDesktop || c.busy}
        aria-describedby={describedBy}
        onClick={(): void => {
          void c.toggle();
        }}
      >
        {c.status.running ? 'Stop and revoke MCP access' : 'Start local MCP'}
      </Button>
      <Button
        type="button"
        disabled={!window.houseDesktop || c.busy}
        aria-describedby={describedBy}
        onClick={(): void => {
          void c.refresh();
        }}
      >
        Refresh connection status
      </Button>
    </>
  );
}

function ProjectStep(): ReactElement {
  const services = useSettingsServices();
  const { revision, building } = useWorkspace();
  const name = useSyncExternalStore(services.subscribeProjects, () =>
    activeProjectName(services),
  );
  const projectId = useSyncExternalStore(services.subscribeProjects, services.projectId);
  return (
    <SetupStep number="01" title="Application and project context">
      <p>
        <strong>{name ?? 'Open a project from Home'}</strong> · revision {revision} ·{' '}
        {building?.levels.length ?? 0} levels
        {projectId && (
          <>
            <br />
            <code>Project ID: {projectId}</code>
          </>
        )}
      </p>
      <small>
        Use house_get_app_state and house_list_projects to navigate and open a project.
        App/library actions use their saved Read/Write permissions. Project-scoped model
        grants clear on switch; explicit local-session grants remain. Re-read document
        identity and revision before model edits.
      </small>
    </SetupStep>
  );
}

function ServerNotice(): ReactElement {
  return (
    <small>
      Stop revokes the token. Enable again to rotate it. Update all clients with the new
      token. This service is reachable only from this Mac.
    </small>
  );
}
