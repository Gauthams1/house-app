import type { ReactElement } from 'react';
import { useProjectFiles } from './useProjectFiles';
export function ProjectBackupLink(): ReactElement {
  const files = useProjectFiles();
  return (
    <div>
      <button type="button" className="project-backup-link" onClick={files.backup}>
        Download project backup
      </button>
      <small role="status">{files.message}</small>
    </div>
  );
}
