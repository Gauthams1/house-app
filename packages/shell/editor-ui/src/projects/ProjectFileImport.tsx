import { useRef } from 'react';
import type { ReactElement } from 'react';
import { Button } from '@house/ui';
/** Opens a file from the Mac as a new project. */
export function ProjectFileImport({
  open,
}: {
  open: (file: File | undefined) => Promise<void>;
}): ReactElement {
  const chooser = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button type="button" onClick={(): void => chooser.current?.click()}>
        Import project…
      </Button>
      <input
        ref={chooser}
        hidden
        type="file"
        aria-label="Project file (.house or .json)"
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
