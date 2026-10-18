import type { ReactElement } from 'react';
import {
  Icon,
  Button,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@house/ui';
import { useWorkspace } from '@house/editor-react';
import { useNativeFiles } from './useNativeFiles';
import { fileMenuItems } from './file-menu-items';
export function ProjectFileMenu(): ReactElement {
  const files = useNativeFiles();
  const readOnly = useWorkspace().readOnly;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button className="project-files-trigger">
            <Icon name="files" />
            Project files
          </Button>
        }
      />
      <DropdownMenuContent className="project-files-menu">
        <p>{files.info?.path ?? 'Not saved to file'}</p>
        <DropdownMenuSeparator />
        {fileMenuItems.map((item) => (
          <DropdownMenuItem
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
            <span>{item.label}</span>
            <kbd>{item.shortcut}</kbd>
          </DropdownMenuItem>
        ))}
        {readOnly && <p>Read-only project: Save as and Export copy remain available.</p>}
        <p>House projects: .house or JSON. Save as chooses a folder.</p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
