import type { ComponentProps, ReactElement } from 'react';
import { usePreferences, useEditorStore } from '@house/editor-react';
import type { Preferences, RootState } from '@house/editor-state';
import { notice } from '@house/settings';
import { Button } from '@house/ui';
import { downloadFile } from '../projects/project-transfer';
import { exportKinds, exportName } from './export-project';
import type { ExportKind } from './export-project';
/** Makes a file of the open project: in the format given, or the one chosen in Export. */
export function ExportFile({
  format,
}: { format?: Preferences['exportFormat'] } = {}): ReactElement {
  const { exportFormat } = usePreferences();
  return <ExportButton kind={exportKinds[format ?? exportFormat]} variant="default" />;
}
export function ExportWalls(): ReactElement {
  return <ExportButton kind={exportKinds.walls} />;
}
function ExportButton({
  kind,
  ...look
}: { kind: ExportKind } & Pick<ComponentProps<typeof Button>, 'variant'>): ReactElement {
  const store = useEditorStore();
  return (
    <Button
      type="button"
      {...look}
      onClick={(): void => void exportFile(store.getState(), kind)}
    >
      Export {kind.title.toLowerCase()}
    </Button>
  );
}
/** Says that the file is exported when it is on the disk, and nothing after Cancel. */
async function exportFile(state: RootState, kind: ExportKind): Promise<void> {
  try {
    const content = await kind.content(state);
    if (await downloadFile(exportName(kind, state), content, kind.type))
      notice.say(`${kind.title} exported`);
  } catch {
    notice.say("The file couldn't be saved. Try again, or choose another folder.", true);
  }
}
