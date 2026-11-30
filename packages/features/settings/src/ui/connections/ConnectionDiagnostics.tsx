import { Button } from '@house/ui';
import { useId, useState } from 'react';
import type { ReactElement } from 'react';
import type { ConnectionCheck, ConnectionStatus } from '@house/desktop-bridge';
export function ConnectionDiagnostics({
  status,
  refresh,
}: {
  status: ConnectionStatus;
  refresh: () => Promise<void>;
}): ReactElement {
  const [result, setResult] = useState<ConnectionCheck>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function check(): Promise<void> {
    setBusy(true);
    try {
      const value = await window.houseDesktop?.checkConnection();
      setResult(value);
      setError('');
      await refresh();
    } catch (e) {
      setResult(undefined);
      setError(e instanceof Error ? e.message : 'Server check failed.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <CheckButton
        running={status.running}
        busy={busy}
        check={(): void => {
          void check();
        }}
      />
      <p role="status">
        {result
          ? `Server check passed · MCP ${result.protocolVersion} · ${String(result.tools.length)} tools. This is Home’s own check, not an external client connection.`
          : 'Server not checked.'}
      </p>
      {error && <p role="alert">{error}</p>}
      <ClientHandshakes status={status} />
    </>
  );
}

function CheckButton({
  running,
  busy,
  check,
}: {
  running: boolean;
  busy: boolean;
  check: () => void;
}): ReactElement {
  const reasonId = useId();
  return (
    <>
      <Button
        type="button"
        disabled={!running || busy}
        aria-describedby={running ? undefined : reasonId}
        onClick={check}
      >
        {busy ? 'Checking server…' : 'Check server and list tools'}
      </Button>
      {!running && (
        <small id={reasonId}>Start the server in step 02 to run this check.</small>
      )}
    </>
  );
}

function ClientHandshakes({ status }: { status: ConnectionStatus }): ReactElement {
  return (
    <>
      <h4>External client handshakes</h4>
      {!status.clients?.length ? (
        <p>
          No external client handshake observed. Configure your client, start a local
          session, then refresh status.
        </p>
      ) : (
        <ul>
          {status.clients.map((c): ReactElement => (
            <li key={c.name}>
              {c.name} {c.version} · last initialized{' '}
              {new Date(c.lastSeenAt).toLocaleString()}
            </li>
          ))}
        </ul>
      )}
      <small>
        Client names are self-reported. An observed initialization is historical evidence,
        not a live connection or permission to edit.
      </small>
    </>
  );
}
