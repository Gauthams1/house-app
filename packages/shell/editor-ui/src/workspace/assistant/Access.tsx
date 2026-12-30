import { useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { changeAppSession } from '@house/editor-react';
import { useConnection } from '@house/settings';
import { Button, Problem } from '@house/ui';
import { accessText, assistantRows } from './assistants';
import type { AssistantRow } from './assistants';
import { useWhenShown } from './useWhenShown';
const openConnections = (): void => {
  changeAppSession({ page: 'settings', tab: 'connections' });
};
/** Whether assistants may connect, which of them have, and the way to change that. */
export function Access(): ReactElement {
  const { status, refresh, message } = useConnection();
  const [checked, setChecked] = useState('');
  const root = useRef<HTMLDivElement>(null);
  const { running, clients = [] } = status;
  const rows = assistantRows(clients);
  useWhenShown(root, () => {
    setChecked('');
    void refresh();
  });
  async function check(): Promise<void> {
    setChecked('Checking…');
    await refresh();
    setChecked('Checked just now.');
  }
  return (
    <div ref={root}>
      <p role="status">{accessText(running, rows)}</p>
      {running && <Assistants rows={rows} />}
      <div className="assist-actions">
        {running && (
          <Button variant="outline" onClick={(): void => void check()}>
            Check status
          </Button>
        )}
        <Button variant="outline" onClick={openConnections}>
          Open Connections
        </Button>
      </div>
      <p className="assist-note" role="status">
        {!message && checked}
      </p>
      <Problem text={message && 'The status could not be checked. Try again.'} />
    </div>
  );
}
function Assistants({ rows }: { rows: AssistantRow[] }): ReactElement {
  const some = rows.some((row) => row.connected);
  return (
    <>
      <dl>
        {rows.map(({ name, connected }) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{connected ? 'Has connected' : 'Not yet'}</dd>
          </div>
        ))}
      </dl>
      <p className="assist-note">
        {some
          ? 'Assistants name themselves. A past connection doesn’t mean one is connected now or may edit.'
          : 'They run outside Home and connect to it on this Mac. Set one up, then check status.'}
      </p>
    </>
  );
}
