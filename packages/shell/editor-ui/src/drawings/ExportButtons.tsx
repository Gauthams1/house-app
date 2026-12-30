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
  file: string;
  type: string;
  /** What the file is, on the button and in the message. */
  name: string;
  content: (store: EditorStore) => string | Promise<string>;
}
const kinds: Record<Format, FileKind> = {
  json: {
    file: 'house-project.json',
    type: 'application/json',
    name: 'Project file',
    content: (store) => JSON.stringify(currentProject(store), null, 2),
  },
  svg: {
    file: 'house-project.svg',
    type: 'image/svg+xml',
    name: 'Drawing',
    content: openFloorSvg,
  },
  csv: {
    file: 'house-project.csv',
    type: 'text/csv',
    name: 'Element schedule',
    content: (store) => scheduleCsv(currentProject(store)),
  },
};
const walls: FileKind = {
  file: 'house-wall-quantities.json',
  type: 'application/json',
  name: 'Wall quantities',
  content: (store) => {
    const quantities = {
      units: 'metres; area in square metres',
      status: 'schematic; orthogonal shared walls only',
      walls: wallQuantities(currentProject(store)),
    };
    return JSON.stringify(quantities, null, 2);
  },
};
/** Makes a file of the open project: in the format given, or the one chosen in Export. */
export function ExportFile({ format }: { format?: Format } = {}): ReactElement {
  const store = useEditorStore();
  const { exportFormat } = usePreferences();
  const kind = kinds[format ?? exportFormat];
  return (
    <Button
      type="button"
      variant="default"
      onClick={(): void => void exportFile(store, kind)}
    >
      Export {kind.name.toLowerCase()}
    </Button>
  );
}
/** Says that the file is exported when it is on the disk, and nothing after Cancel. */
async function exportFile(
  store: EditorStore,
  { file, type, name, content }: FileKind,
): Promise<void> {
  try {
    if (await downloadFile(file, await content(store), type))
      notice.say(`${name} exported`);
  } catch {
    notice.say("The file couldn't be saved. Try again, or choose another folder.", true);
  }
}
function openFloorSvg(store: EditorStore): Promise<string> {
  const { workspace, preferences } = store.getState();
  return drawingSvg(currentProject(store), preferences, workspace.activeLevel);
}
export function ExportWalls(): ReactElement {
  const store = useEditorStore();
  return (
    <Button type="button" onClick={(): void => void exportFile(store, walls)}>
      Export wall quantities
    </Button>
  );
}
