import { Button, ConfirmAction } from '@house/ui';
import type { ReactElement } from 'react';
import type { Ticket } from './schema';
import type { Verification } from './verification';
import { useSettingsServices } from '../../services/SettingsServices';
interface Props {
  ticket: Ticket;
  record: Verification;
  blocked: boolean;
  original: string;
  reset: () => void;
}
export function VerificationActions({
  ticket,
  record,
  blocked,
  original,
  reset,
}: Props): ReactElement {
  const { download } = useSettingsServices();
  return (
    <div className="developer-actions">
      {blocked && original && (
        <Button
          onClick={(): void => {
            download(`${ticket.id}-saved-notes.json`, original, 'application/json');
          }}
        >
          Export saved notes
        </Button>
      )}
      <Button
        type="button"
        onClick={(): void => {
          download(
            `${ticket.id}-verification.json`,
            JSON.stringify({ schemaVersion: 1, ticket, verification: record }, null, 2),
            'application/json',
          );
        }}
      >
        Export ticket & results
      </Button>
      <ConfirmAction
        label="Clear local checks"
        message={`Clear only your manual results for ${ticket.id}? The source ticket stays unchanged.`}
        accept={reset}
      />
    </div>
  );
}
