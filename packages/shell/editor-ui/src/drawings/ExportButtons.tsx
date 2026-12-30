import type { ReactElement } from 'react';
import { usePreferences, useEditorStore } from '@house/editor-react';
import type { EditorStore, Preferences } from '@house/editor-state';
import { wallQuantities } from '@house/project-model';
import { notice } from '@house/settings';
import { Button } from '@house/ui';
import { currentProject, downloadFile } from '../projects/project-transfer';
import { drawingSvg, scheduleCsv } from './export-project';
type Format = Preferences['exportFormat'];
interface FileKind {
  type: string;
  /** What the file is, on the button and in the message. */
  name: string;
  content: (store: EditorStore) => string | Promise<string>;
}
const kinds: Record<Format, FileKind> = {
  json: {
    type: 'application/json',
    name: 'Project file',
    content: (store) => JSON.stringify(currentProject(store), null, 2),
  },
  svg: { type: 'image/svg+xml', name: 'Drawing', content: openFloorSvg },
  csv: {
    type: 'text/csv',
    name: 'Element schedule',
    content: (store) => scheduleCsv(currentProject(store)),
  },
};
/** Makes a file of the open project: in the format given, or the one chosen in Export. */
export function ExportFile({ format }: { format?: Format } = {}): ReactElement {
  const store = useEditorStore();
  const { exportFormat } = usePreferences();
  const chosen = format ?? exportFormat;
  return (
    <Button
      type="button"
      variant="default"
      onClick={(): void => void exportFile(store, chosen)}
    >
      Export {kinds[chosen].name.toLowerCase()}
    </Button>
  );
}
async function exportFile(store: EditorStore, format: Format): Promise<void> {
  const { type, name, content } = kinds[format];
  try {
    downloadFile(`house-project.${format}`, await content(store), type);
    notice.say(`${name} exported`);
  } catch {
    notice.say('The file could not be made. Try again.', true);
  }
}
function openFloorSvg(store: EditorStore): Promise<string> {
  const { workspace, preferences } = store.getState();
  return drawingSvg(currentProject(store), preferences, workspace.activeLevel);
}
export function ExportWalls(): ReactElement {
  const store = useEditorStore();
  return (
    <Button
      type="button"
      onClick={(): void => {
        const quantities = {
          units: 'metres; area in square metres',
          status: 'schematic; orthogonal shared walls only',
          walls: wallQuantities(currentProject(store)),
        };
        downloadFile(
          'house-wall-quantities.json',
          JSON.stringify(quantities, null, 2),
          'application/json',
        );
        notice.say('Wall quantities exported');
      }}
    >
      Export wall quantities
    </Button>
  );
}
