import type { ReactElement } from 'react';
import { Icon, Button, Input } from '@house/ui';
import { useWorkspace } from '@house/editor-react';
import { useNativeFiles } from './useNativeFiles';
import type { IconName } from '@house/ui';
import type { FileAction } from './file-session';
const items: { action: FileAction; label: string; icon: IconName }[] = [
  { action: 'open', label: 'Open project…', icon: 'open' },
  { action: 'save', label: 'Save', icon: 'save' },
  { action: 'saveAs', label: 'Save as…', icon: 'save-as' },
  { action: 'import', label: 'Import project…', icon: 'import' },
  { action: 'export', label: 'Save a copy…', icon: 'export' },
];
export function NativeFileActions(): ReactElement {
  const files = useNativeFiles();
  const readOnly = useWorkspace().readOnly;
  return (
    <div className="native-file-actions">
      <label>
        Project file
        <Input
          readOnly
          value={files.info?.path ?? 'Not saved to a file'}
          onFocus={(event): void => {
            event.currentTarget.select();
          }}
        />
      </label>
      <div className="native-file-buttons">
        {items.map((item) => (
          <Button
            key={item.action}
            disabled={
              files.busy ||
              (item.action !== 'open' && item.action !== 'import' && !files.id) ||
              (item.action === 'save' && readOnly)
            }
            onClick={(): void => {
              void files.run(item.action);
            }}
          >
            <Icon name={item.icon} />
            {item.label}
          </Button>
        ))}
      </div>
      <p role="status">{files.message}</p>
      <small>
        Import adds a new project. A copy leaves this project with the file it has.
      </small>
      {readOnly && <small>Reviewers can save a copy, but not this file.</small>}
    </div>
  );
}
