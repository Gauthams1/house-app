import { useRef } from 'react';
import type { ReactElement } from 'react';
import { Button, Icon } from '@house/ui';
import { useNativeFiles } from '../files/useNativeFiles';
/** Opens a project file straight away: with the Mac's own dialog, or the browser's. */
export function OpenFile({
  open,
}: {
  open: (file: File | undefined) => Promise<void>;
}): ReactElement {
  return window.houseDesktop?.files ? <FromMac /> : <FromBrowser open={open} />;
}
function FromMac(): ReactElement {
  const { busy, run } = useNativeFiles();
  return (
    <Choose
      disabled={busy}
      choose={(): void => {
        void run('open');
      }}
    />
  );
}
function FromBrowser({
  open,
}: {
  open: (file: File | undefined) => Promise<void>;
}): ReactElement {
  const picker = useRef<HTMLInputElement>(null);
  return (
    <>
      <Choose
        choose={(): void => {
          picker.current?.click();
        }}
      />
      <input
        ref={picker}
        type="file"
        hidden
        aria-label="Project file"
        accept=".house,.json,application/json"
        onChange={(event): void => {
          const file = event.target.files?.[0];
          event.target.value = '';
          void open(file);
        }}
      />
    </>
  );
}
function Choose({
  choose,
  disabled = false,
}: {
  choose: () => void;
  disabled?: boolean;
}): ReactElement {
  return (
    <Button variant="outline" disabled={disabled} onClick={choose}>
      <Icon name="open" />
      Open file…
    </Button>
  );
}
