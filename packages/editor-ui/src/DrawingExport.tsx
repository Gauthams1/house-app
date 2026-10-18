import type { ReactElement } from 'react';
import { ExportPanel } from './ExportPanel';
export function DrawingExport(): ReactElement {
  return <ExportPanel format="svg" />;
}
