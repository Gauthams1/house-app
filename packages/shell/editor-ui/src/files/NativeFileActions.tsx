import type { ReactElement } from 'react';
import { Icon, Button, Input } from '@house/ui';
import { useWorkspace } from '@house/editor-react';
import { useNativeFiles } from './useNativeFiles';
import { fileMenuItems } from './file-menu-items';
export function NativeFileActions(): ReactElement {
  const files = useNativeFiles();
  const readOnly = useWorkspace().readOnly;
  return (
    <div className="native-file-actions">
      <label>
        Current project file
        <Input
          readOnly
          value={files.info?.path ?? 'Not saved to file'}
          onFocus={(event): void => {
            event.currentTarget.select();
          }}
        />
      </label>
      <div className="native-file-buttons">
        {fileMenuItems.map((item) => (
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
        Save keeps this destination. Save as chooses another folder. Import makes a
        separate project; Export copy keeps this destination.
      </small>
      {readOnly && <small>Read-only project: use Save as or Export copy.</small>}
    </div>
  );
}
