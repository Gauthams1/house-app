import { Button, Textarea } from '@house/ui';
import type { ReactElement, MouseEvent } from 'react';
import { useClipboardCopy } from './useClipboardCopy';
interface Props {
  label: string;
  text: string;
  copyText?: string;
  credential?: boolean;
  copyLabel?: string;
}
export function CopyBlock({
  label,
  text,
  copyText,
  credential,
  copyLabel,
}: Props): ReactElement {
  const payload = copyText ?? text;
  const clipboard = useClipboardCopy(payload);
  function manual(event: MouseEvent<HTMLButtonElement>): void {
    clipboard.showManual();
    select(
      event.currentTarget.closest('.connection-code')?.querySelector('textarea') ?? null,
    );
  }
  return (
    <div className="connection-code">
      <div className="connection-codebar">
        <strong>{label}</strong>
        <Button
          type="button"
          onClick={(): void => {
            void clipboard.copy();
          }}
        >
          {copyLabel ?? (credential ? 'Copy configuration with token' : 'Copy')}
        </Button>
        <Button type="button" onClick={manual}>
          Select / copy manually
        </Button>
      </div>
      <pre>{text}</pre>
      {clipboard.message && <p role="status">{clipboard.message}</p>}
      {clipboard.manual && (
        <Textarea
          ref={select}
          aria-label={`Manual copy: ${label}`}
          readOnly
          value={payload}
          onFocus={(e): void => {
            e.target.select();
          }}
        />
      )}
    </div>
  );
}
function select(node: HTMLTextAreaElement | null): void {
  if (node) {
    node.focus();
    node.select();
  }
}
