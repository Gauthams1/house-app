import type { ReactElement } from 'react';
import { ScrollArea } from '@house/ui';
import { usePreferences } from '@house/editor-react';
import { useWorkspace } from '@house/editor-react';
import { scheduleCsv } from './export-project';
import { DrawingPreview } from './DrawingPreview';
export function ExchangePreview(): ReactElement {
  const p = usePreferences();
  const state = useWorkspace();
  const file = {
    version: 1 as const,
    name: p.projectName,
    elements: state.elements,
    building: state.building,
  };
  if (p.exportFormat === 'svg') return <DrawingPreview />;
  const text =
    p.exportFormat === 'csv' ? scheduleCsv(file) : JSON.stringify(file, null, 2);
  return (
    <div className="exchange-preview">
      <small>{p.exportFormat.toUpperCase()} preview · first 2000 characters</small>
      <ScrollArea className="exchange-text" aria-label="File preview" role="region">
        <pre>{text.slice(0, 2000)}</pre>
      </ScrollArea>
    </div>
  );
}
