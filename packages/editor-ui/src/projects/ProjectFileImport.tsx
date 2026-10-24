import type { ReactElement } from 'react';
export function ProjectFileImport({
  open,
}: {
  open: (file: File | undefined) => Promise<void>;
}): ReactElement {
  return (
    <label>
      Import House project (.house / JSON)
      <input
        type="file"
        accept=".house,.json,application/json"
        onChange={(event): void => {
          const file = event.target.files?.[0];
          event.target.value = '';
          void open(file);
        }}
      />
    </label>
  );
}
