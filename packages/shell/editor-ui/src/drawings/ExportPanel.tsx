import { Button } from '@house/ui';
import { WallQuantitiesPanel } from './WallQuantitiesPanel';
import { useWorkspace } from '@house/editor-react';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { useStore } from 'react-redux';
import type { RootState } from '@house/editor-state';
import { currentProject, downloadFile } from '../projects/project-transfer';
import { drawingSvg, scheduleCsv } from './export-project';
import { usePreferences } from '@house/editor-react';
export function ExportPanel({
  format,
}: { format?: 'json' | 'svg' | 'csv' } = {}): ReactElement {
  const store = useStore<RootState>();
  const { activeLevel } = useWorkspace();
  const p = usePreferences();
  const selected = format ?? p.exportFormat;
  const [message, setMessage] = useState('');
  async function exportFile(): Promise<void> {
    const file = currentProject(store);
    const content = {
      json: (): string => JSON.stringify(file, null, 2),
      svg: (): Promise<string> => drawingSvg(file, p, activeLevel),
      csv: (): string => scheduleCsv(file),
    }[selected];
    downloadFile(
      `house-project.${selected}`,
      await content(),
      { json: 'application/json', svg: 'image/svg+xml', csv: 'text/csv' }[selected],
    );
    setMessage(`${selected.toUpperCase()} export downloaded`);
  }
  const failed = (): void => {
    setMessage('The file could not be made. Try again.');
  };
  return (
    <div className="settings-control">
      <Button type="button" onClick={(): void => void exportFile().catch(failed)}>
        Export current project
      </Button>
      <p role="status">{message}</p>
      <WallQuantitiesPanel />
      <small>
        SVG exports the active floor. JSON is a round-trip Home project. SVG is a scaled
        schematic sheet; CSV is an SI-units element schedule. IFC/DWG/BCF are not
        supported.
      </small>
    </div>
  );
}
