import type { ReactElement } from 'react';
import { Button } from '@house/ui';
import { useProjectFiles } from './useProjectFiles';
/** Saves the open project as a file of its own, apart from what Home keeps. */
export function SaveCopyButton(): ReactElement {
  const files = useProjectFiles();
  return (
    <>
      <Button type="button" onClick={files.backup}>
        Save a copy
      </Button>
      {files.message && <p role="status">{files.message}</p>}
    </>
  );
}
